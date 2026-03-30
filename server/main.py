import uuid
from contextlib import asynccontextmanager
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from fastapi import Request, Header, HTTPException, BackgroundTasks, FastAPI

@asynccontextmanager
async def lifespan(app: FastAPI):
    global client, db

    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    # await db.alias_requests.create_index([
    #     ("alias_key", 1),
    #     ("status", 1),
    #     ("ip_address", 1)
    # ])

    print("✅ Connected to MongoDB")

    yield

    client.close()
    print("❌ MongoDB connection closed")


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

USER_API_KEY = "123"
ADMIN_API_KEY = "admin123"

MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "ip_db"

client = None
db = None


def verify_admin(api_key: str):
    if api_key != ADMIN_API_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized Admin")

@app.get("/admin/aliases")
async def admin_list_aliases(
        request: Request,
        x_api_key: str = Header(None),
        page: int = 1,
        limit: int = 10
):
    verify_admin(x_api_key)

    try:
        # ✅ Safety limits
        if limit > 100:
            limit = 100

        skip = (page - 1) * limit

        # ✅ Total count
        total = await db.alias_requests.count_documents({})

        # ✅ Paginated query
        cursor = db.alias_requests.find(
            {},
            {"_id": 0}
        ).sort("created_at", -1).skip(skip).limit(limit)

        data = []
        async for doc in cursor:
            requested = int(doc.get("requested_quota", 0))
            used = int(doc.get("used_quota", 0))

            data.append({
                "alias_key": doc["alias_key"],
                "ip_address": doc["ip_address"],
                "requested_quota": requested,
                "used_quota": used,
                "remaining_quota": requested - used,
                "domains": doc.get("domains", []),
                "purpose": doc.get("purpose"),
                "expected_concurrency": doc.get("expected_concurrency"),
                "status": doc.get("status"),
                "created_at": doc.get("created_at")
            })

        return {
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": (total + limit - 1) // limit,
            "data": data
        }

    except Exception as e:
        print("Mongo Error:", e)
        raise HTTPException(status_code=500, detail="Database error")


@app.post("/admin/alias/approve")
async def approve_alias(alias_key: str, x_api_key: str = Header(None)):
    verify_admin(x_api_key)

    result = await db.alias_requests.update_one(
        {"alias_key": alias_key},
        {"$set": {"status": "active"}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alias not found")

    return {"message": "Alias approved", "alias_key": alias_key}


# ============================================
# 🚀 1. CREATE ALIAS
# ============================================
@app.post("/alias/request")
async def create_alias(request: Request):
    try:
        data = await request.json()

        api_key = data.get("api-key")

        if api_key != USER_API_KEY:
            raise HTTPException(status_code=401, detail="Invalid API Key")

        requested_quota = data.get("requested_quota")
        domains = data.get("domains")
        purpose = data.get("purpose")
        expected_concurrency = data.get("expected_concurrency")

        if not all([requested_quota, domains, purpose, expected_concurrency]):
            raise HTTPException(status_code=400, detail="Missing required fields")

        client_ip = request.client.host
        client_port = request.client.port

        alias_key = f"req_{uuid.uuid4().hex[:8]}"

        try:
            await db.alias_requests.insert_one({
                "alias_key": alias_key,
                "requested_quota": requested_quota,
                "used_quota": 0,
                "domains": domains,
                "purpose": purpose,
                "expected_concurrency": expected_concurrency,
                "api_key": api_key,
                "ip_address": client_ip,
                "port": client_port,
                "status": "active",
                "created_at": datetime.utcnow()
            })

        except Exception as e:
            print("Mongo Error:", e)
            raise HTTPException(status_code=500, detail="Database error")

        return {
            "alias_key": alias_key,
            "approved_quota": requested_quota,
            "status": "active",
            "origin": f"{client_ip}:{client_port}"
        }

    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or empty JSON body")


# ============================================
# 🚀 2. PROXY (Quota + Validation)
# ============================================

proxy_semaphore = asyncio.Semaphore(1000)

async def log_request_to_db(db, client_ip, client_port, alias_key):
    """Background task to handle logging without blocking the response."""
    try:
        await db.request_logs.insert_one({
            "ip_address": client_ip,
            "port": client_port,
            "alias_key": alias_key,
            "timestamp": datetime.utcnow()
        })
    except Exception as e:
        print(f"Logging Error: {e}")

@app.post("/proxy")
async def proxy_handler(
    request: Request, 
    background_tasks: BackgroundTasks, 
    alias_key: str = Header(None)
):
    if not alias_key:
        raise HTTPException(status_code=401, detail="Missing alias key")

    async with proxy_semaphore:
        client_ip = request.client.host
        client_port = request.client.port

        try:
            # Optimized query utilizing the Compound Index
            record = await db.alias_requests.find_one_and_update(
                {
                    "alias_key": alias_key,
                    "status": "active",
                    "ip_address": client_ip,
                    "$expr": { "$lt": ["$used_quota", "$requested_quota"] }
                },
                { "$inc": {"used_quota": 1} },
                return_document=True
            )

            if not record:
                # Fallback check to diagnose the failure
                record = await db.alias_requests.find_one({"alias_key": alias_key})
                
                if not record:
                    raise HTTPException(status_code=403, detail="Invalid alias key")
                if record["ip_address"] != client_ip:
                    raise HTTPException(status_code=403, detail="IP mismatch")
                if record["used_quota"] >= record["requested_quota"]:
                    raise HTTPException(status_code=429, detail="Quota exceeded")
                
                raise HTTPException(status_code=403, detail="Request denied")

            remaining_quota = record["requested_quota"] - record["used_quota"]

            # ✅ Move logging to background so the response returns immediately
            background_tasks.add_task(log_request_to_db, db, client_ip, client_port, alias_key)

            return {
                "status": "allowed",
                "origin": f"{client_ip}:{client_port}",
                "remaining_quota": remaining_quota
            }

        except HTTPException:
            raise
        except Exception as e:
            print("Mongo Error:", e)
            raise HTTPException(status_code=500, detail="Database error")

def get_client_ip(request: Request):
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host


@app.get("/alias/list")
async def list_aliases(request: Request):
    try:
        client_ip = get_client_ip(request)

        cursor = db.alias_requests.find(
            {"ip_address": client_ip},
            {"_id": 0}  # hide Mongo _id
        ).sort("created_at", -1)

        aliases = []
        async for doc in cursor:
            aliases.append({
                "alias_key": doc["alias_key"],
                "requested_quota": doc["requested_quota"],
                "used_quota": doc.get("used_quota", 0),
                "remaining_quota": int(doc["requested_quota"]) - doc.get("used_quota", 0),
                "domains": doc["domains"],
                "purpose": doc["purpose"],
                "status": doc["status"],
                "created_at": doc["created_at"]
            })

        return {
            "total": len(aliases),
            "data": aliases
        }

    except Exception as e:
        print("Mongo Error:", e)
        raise HTTPException(status_code=500, detail="Database error")


# ============================================
# 🚀 RUN
# ============================================
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000)