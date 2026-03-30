export default function ResultCard({ aliasKey, error }) {
  if (!aliasKey && !error) return null;

  return (
    <div className="mt-4 space-y-2">
      {aliasKey && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700">
          <p className="font-semibold">Alias Key</p>
          <p className="break-all text-sm">{aliasKey}</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}