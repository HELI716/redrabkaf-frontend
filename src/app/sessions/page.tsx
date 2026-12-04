"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { SessionEvent } from "@/lib/types";
import { formatDate } from "@/lib/format";
import ErrorBanner from "@/components/ErrorBanner";

const ORIGIN_STYLES: Record<string, string> = {
  app: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  "redis-keyspace": "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

function OriginBadge({ origin }: { origin: string }) {
  const style = ORIGIN_STYLES[origin] ?? "bg-black/10 text-black/70 dark:bg-white/10 dark:text-white/70";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{origin}</span>;
}

export default function SessionsPage() {
  const [events, setEvents] = useState<SessionEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const load = useCallback(() => {
    api
      .get<{ events: SessionEvent[] }>("/api/sessions/events?limit=100")
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err instanceof ApiError ? err.message : "failed to load session events"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Session audit trail</h1>
        <p className="mt-1 max-w-2xl text-sm text-black/60 dark:text-white/60">
          Every session lifecycle event, tagged by where it came from:{" "}
          <span className="font-medium text-blue-700 dark:text-blue-300">app</span> — the auth
          service logged it itself (register/login/logout/access);{" "}
          <span className="font-medium text-amber-700 dark:text-amber-300">redis-keyspace</span> —
          the <code>monitor</code> service caught it straight from Redis&apos;s own keyspace
          notifications (set/expire/del/expired). An <code>expired</code> event with no matching{" "}
          <code>logged_out</code> app event means Redis&apos;s TTL alone ended that session — nobody
          logged out.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={load}
          className="rounded-md border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Refresh now
        </button>
        <label className="flex items-center gap-2 text-sm text-black/60 dark:text-white/60">
          <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
          Auto-refresh every 5s
        </label>
      </div>

      <ErrorBanner message={error} />

      {events === null && !error && <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>}

      {events && (
        <div className="overflow-x-auto rounded-lg border border-black/10 dark:border-white/15">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/5 dark:bg-white/10">
              <tr>
                <th className="px-3 py-2 font-medium">Occurred</th>
                <th className="px-3 py-2 font-medium">Session</th>
                <th className="px-3 py-2 font-medium">User</th>
                <th className="px-3 py-2 font-medium">Event</th>
                <th className="px-3 py-2 font-medium">Origin</th>
                <th className="px-3 py-2 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id} className="border-t border-black/10 dark:border-white/10">
                  <td className="whitespace-nowrap px-3 py-2 text-black/60 dark:text-white/60">
                    {formatDate(ev.occurred_at)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{ev.session_id.slice(0, 8)}…</td>
                  <td className="px-3 py-2">{ev.userid ?? "—"}</td>
                  <td className="px-3 py-2">{ev.event_type}</td>
                  <td className="px-3 py-2">
                    <OriginBadge origin={ev.origin} />
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-black/60 dark:text-white/60">
                    {Object.keys(ev.detail || {}).length ? JSON.stringify(ev.detail) : "—"}
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-black/60 dark:text-white/60">
                    No session events yet — log in to generate some.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
