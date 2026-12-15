import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "https://securecheck-api.onrender.com/api";

/**
 * Admin-only review of everyone who walked into the decoys.
 * Needs the admin key; without it the API answers 401.
 */
export default function Honeypot() {
  const [key, setKey] = useState("");
  const [hits, setHits] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/honeypot/hits?limit=300`, {
        headers: { "x-admin-key": key.trim() },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Unauthorized");
        setHits([]);
        setSummary(null);
      } else {
        setHits(data.hits || []);
        setSummary(data.summary || null);
      }
    } catch (err) {
      setError(err.message || "Request failed");
    }
    setLoading(false);
  };

  const downloadCsv = async () => {
    try {
      const res = await fetch(`${API_BASE}/honeypot/export`, { headers: { "x-admin-key": key.trim() } });
      if (!res.ok) { setError("Export unauthorized"); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `honeypot-hits-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Export failed");
    }
  };

  const tone = (k) => {
    if (k === "canary_used" || k === "canary_fetched") return "text-fuchsia-400";
    if (k === "decoy_admin_login") return "text-red-400";
    if (k === "decoy_user_dump" || k === "decoy_backup") return "text-amber-400";
    return "text-cyan-400";
  };

  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-10 text-gray-200">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-white">🪤 Honeypot log</h1>
        <p className="mt-1 text-sm text-gray-400">
          Everyone who poked the decoys: exposed backup, fake .env, legacy admin login, user dump and the canary keys.
          Export the CSV when you are ready to send a report to ScamWatch.
        </p>

        <form onSubmit={load} className="mt-6 flex flex-wrap items-center gap-3">
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Admin key"
            className="w-64 rounded-lg border border-cyan-900 bg-[#0f172a] px-3 py-2 text-sm outline-none focus:border-cyan-500"
          />
          <button disabled={loading} className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50">
            {loading ? "Loading…" : "Load hits"}
          </button>
          <button type="button" onClick={downloadCsv} disabled={!key} className="rounded-lg border border-cyan-800 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-950 disabled:opacity-40">
            Download CSV
          </button>
        </form>

        {error && <p className="mt-4 rounded-lg border border-red-900 bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}

        {summary && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-cyan-900 bg-[#0f172a] p-4">
              <p className="text-xs uppercase tracking-wider text-gray-500">Total hits</p>
              <p className="text-2xl font-bold text-white">{summary.total ?? 0}</p>
            </div>
            <div className="rounded-xl border border-cyan-900 bg-[#0f172a] p-4">
              <p className="text-xs uppercase tracking-wider text-gray-500">Unique IPs</p>
              <p className="text-2xl font-bold text-white">{summary.ips ?? 0}</p>
            </div>
            <div className="rounded-xl border border-cyan-900 bg-[#0f172a] p-4">
              <p className="text-xs uppercase tracking-wider text-gray-500">Latest</p>
              <p className="text-sm font-semibold text-white">
                {summary.latest ? new Date(summary.latest).toLocaleString() : "—"}
              </p>
            </div>
          </div>
        )}

        {hits.length > 0 && (
          <div className="mt-6 overflow-x-auto rounded-xl border border-cyan-900">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#0f172a] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-3 py-2">When</th>
                  <th className="px-3 py-2">Trap</th>
                  <th className="px-3 py-2">IP</th>
                  <th className="px-3 py-2">Where</th>
                  <th className="px-3 py-2">Typed</th>
                  <th className="px-3 py-2">Path</th>
                  <th className="px-3 py-2">Agent</th>
                </tr>
              </thead>
              <tbody>
                {hits.map((h) => (
                  <tr key={h.id} className="border-t border-[#132033] align-top">
                    <td className="whitespace-nowrap px-3 py-2 text-gray-400">
                      {new Date(h.createdAt).toLocaleString()}
                    </td>
                    <td className={`px-3 py-2 font-semibold ${tone(h.kind)}`}>{h.kind}</td>
                    <td className="px-3 py-2 font-mono text-xs text-gray-300">{h.ip}</td>
                    <td className="px-3 py-2 text-gray-400">{[h.city, h.country].filter(Boolean).join(", ") || "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs text-amber-300">
                      {h.username || "—"}{h.password ? ` / ${h.password}` : ""}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-gray-500">{h.path}</td>
                    <td className="max-w-[240px] truncate px-3 py-2 text-[11px] text-gray-500" title={h.userAgent}>{h.userAgent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {summary && hits.length === 0 && !error && (
          <p className="mt-6 text-sm text-gray-500">No one has touched the decoys yet.</p>
        )}
      </div>
    </div>
  );
}
