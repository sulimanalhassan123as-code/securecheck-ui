import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "https://securecheck-api.onrender.com/api";

/**
 * Decoy page. It exists only to be found by people scanning for weaknesses.
 * It looks like an old WordPress admin login, it always "accepts" the login,
 * and everything typed is recorded by the API honeypot. Nothing here is real.
 */
export default function DecoyAdmin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState("form"); // form | loading
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setStage("loading");
    try {
      await fetch(`${API_BASE}/honeypot/capture`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "decoy_wp_admin", username, password, note: "wp-admin decoy submit" }),
      });
    } catch {
      /* ignore: the decoy must never look broken */
    }
    setTimeout(() => setStage("loading"), 50);
  };

  if (stage === "loading") {
    return (
      <div className="min-h-screen bg-[#0b1220] text-gray-200 flex items-center justify-center px-6">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
          <p className="text-sm text-gray-400">Authenticating legacy session…</p>
          <p className="mt-2 text-xs text-gray-600">Preparing dashboard assets (this can take a moment)</p>
          <div className="mt-8 h-2 w-full overflow-hidden rounded bg-[#111c2e]">
            <div className="h-full w-1/3 animate-pulse bg-cyan-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f0f1] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[360px]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#2271b1] text-white text-2xl font-bold">W</div>
          <h1 className="text-lg font-semibold text-[#1d2327]">WordPress Admin</h1>
          <p className="text-xs text-[#646970]">securecheck-ui.vercel.app/wp-admin</p>
        </div>

        <form onSubmit={submit} className="rounded border border-[#c3c4c7] bg-white p-6 shadow-sm">
          <label className="mb-1 block text-xs font-semibold text-[#1d2327]">Username or Email Address</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
            className="mb-4 w-full rounded border border-[#8c8f94] px-3 py-2 text-sm text-[#1d2327] outline-none focus:border-[#2271b1]"
          />

          <label className="mb-1 block text-xs font-semibold text-[#1d2327]">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="off"
            className="mb-4 w-full rounded border border-[#8c8f94] px-3 py-2 text-sm text-[#1d2327] outline-none focus:border-[#2271b1]"
          />

          <div className="mb-4 flex items-center gap-2">
            <input id="rm" type="checkbox" className="h-4 w-4" />
            <label htmlFor="rm" className="text-xs text-[#1d2327]">Remember Me</label>
          </div>

          {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded bg-[#2271b1] py-2 text-sm font-semibold text-white hover:bg-[#135e96]"
          >
            Log In
          </button>

          <p className="mt-4 text-center text-xs text-[#646970]">
            Lost your password? · Go to site
          </p>
        </form>

        <p className="mt-4 text-center text-[11px] text-[#8c8f94]">Restricted area. Activity is logged.</p>
      </div>
    </div>
  );
}
