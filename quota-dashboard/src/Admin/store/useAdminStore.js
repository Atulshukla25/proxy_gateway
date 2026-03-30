import { create } from 'zustand';
import axios from 'axios';

const API_BASE = "http://15.235.85.18:8003";

export const useAdminStore = create((set, get) => ({
  allAliases: [],
  isLoading: false,
  adminKey: "admin123",
  total: null,

  fetchGlobalInventory: async (page = 1, limit = 10) => {
  set({ isLoading: true });
    console.log(page)
  try {
    const res = await axios.get(`${API_BASE}/admin/aliases`, {
      params: { page, limit }, // ✅ send to backend
      headers: { "x-api-key": get().adminKey }
    });

    set({
      allAliases: res.data.data,
      total: res.data.total,
      page: res.data.page,
      limit: res.data.limit,
      isLoading: false
    });

  } catch (err) {
    set({ isLoading: false });
  }
},

  // Action to toggle status
  toggleStatus: async (aliasKey, currentStatus) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    const endpoint = newStatus === "active" ? "/admin/alias/approve" : "/admin/alias/disable";

    try {
      // 1. Call API (passing alias_key as query param based on your FastAPI code)
      await axios.post(`${API_BASE}${endpoint}?alias_key=${aliasKey}`, {}, {
        headers: { "x-api-key": get().adminKey }
      });

      // 2. Update local state so UI changes immediately
      set((state) => ({
        allAliases: state.allAliases.map((a) =>
          a.alias_key === aliasKey ? { ...a, status: newStatus } : a
        ),
      }));
    } catch (err) {
      console.error("Status toggle failed", err);
      alert("Failed to update status. Please check admin permissions.");
    }
  }
}));