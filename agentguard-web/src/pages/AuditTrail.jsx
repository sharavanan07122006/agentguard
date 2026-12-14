import { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Link2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function AuditTrail({ logs, onSimulateTamper, onRestoreLogs }) {
  const [search, setSearch] = useState("");
  const [verifiedAt, setVerifiedAt] = useState(null);

  // Check if every entry's prevHash matches the previous entry's hash
  const brokenIndices = new Set();
  for (let i = 1; i < logs.length; i++) {
    if (logs[i].prevHash !== logs[i - 1].hash) {
      brokenIndices.add(i);
    }
  }
  const isChainValid = brokenIndices.size === 0;

  const filteredLogs = [...logs]
    .reverse()
    .filter((log) => {
      const q = search.toLowerCase();
      return (
        log.id.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.decision.toLowerCase().includes(q)
      );
    });

  const getDecisionStyle = (decision) => {
    if (decision.includes("BLOCK") || decision.includes("REJECT")) {
      return "bg-soft-amber/15 text-soft-amber";
    }
    if (decision.includes("APPROV") || decision.includes("ALLOW")) {
      return "bg-pale-green text-muted-teal";
    }
    return "bg-warm-white text-charcoal border border-light-grey";
  };

  return (
    <div className="space-y-6">
      {/* Integrity Status Banner */}
      <div
        className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
          isChainValid
            ? "border-light-grey bg-pure-white"
            : "border-soft-amber bg-deep-navy text-pure-white"
        }`}
      >
        <div className="flex items-start gap-3">
          {isChainValid ? (
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-muted-teal" />
          ) : (
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-soft-amber" />
          )}
          <div>
            <h3 className="text-base font-bold">
              {isChainValid
                ? "Hash Chain Integrity Verified"
                : "Tampering Detected in Audit Chain"}
            </h3>
            <p
              className={`mt-0.5 text-xs ${
                isChainValid ? "text-slate-grey" : "text-pure-white/80"
              }`}
            >
              {isChainValid
                ? `All ${logs.length} audit records link cleanly with zero broken hashes.${
                    verifiedAt ? ` Last checked at ${verifiedAt}.` : ""
                  }`
                : `${brokenIndices.size} record(s) have a prevHash mismatch against the previous entry.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setVerifiedAt(new Date().toTimeString().slice(0, 8))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-muted-teal px-3.5 py-2 text-xs font-medium text-pure-white transition hover:opacity-90"
          >
            <ShieldCheck className="h-4 w-4" />
            Verify Chain
          </button>

          {isChainValid ? (
            <button
              onClick={onSimulateTamper}
              className="inline-flex items-center gap-1.5 rounded-lg border border-light-grey bg-pure-white px-3.5 py-2 text-xs font-medium text-charcoal transition hover:bg-warm-white"
            >
              <AlertTriangle className="h-4 w-4 text-soft-amber" />
              Simulate Tamper
            </button>
          ) : (
            <button
              onClick={onRestoreLogs}
              className="inline-flex items-center gap-1.5 rounded-lg bg-soft-amber px-3.5 py-2 text-xs font-medium text-pure-white transition hover:opacity-90"
            >
              <RotateCcw className="h-4 w-4" />
              Restore Chain
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-grey" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ID, actor, tool, or decision..."
          className="w-full rounded-xl border border-light-grey bg-pure-white py-2.5 pr-4 pl-10 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
        />
      </div>

      {/* Audit Log Timeline Cards */}
      <div className="space-y-3">
        {filteredLogs.map((log) => {
          const originalIndex = logs.findIndex((item) => item.id === log.id);
          const isBroken = brokenIndices.has(originalIndex);

          return (
            <div
              key={log.id}
              className={`rounded-xl border p-4 transition ${
                isBroken
                  ? "border-soft-amber bg-soft-amber/10"
                  : "border-light-grey bg-pure-white"
              }`}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-grey">
                    {log.id}
                  </span>
                  <span className="text-sm font-bold text-charcoal">
                    {log.action}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-grey">
                    {log.timestamp}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getDecisionStyle(
                      log.decision
                    )}`}
                  >
                    {log.decision}
                  </span>
                </div>
              </div>

              <p className="mt-1.5 text-xs text-slate-grey">
                Actor: <strong className="text-charcoal">{log.actor}</strong>
              </p>

              {/* Hash Chain Strip */}
              <div className="mt-3 flex flex-col gap-2 rounded-lg border border-light-grey bg-warm-white p-2.5 font-mono text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="truncate text-slate-grey">
                  prev:{" "}
                  <span
                    className={
                      isBroken ? "font-bold text-soft-amber" : "text-charcoal"
                    }
                  >
                    {log.prevHash}
                  </span>
                </div>

                <Link2
                  className={`hidden h-3.5 w-3.5 shrink-0 sm:block ${
                    isBroken ? "text-soft-amber" : "text-muted-teal"
                  }`}
                />

                <div className="truncate text-slate-grey">
                  hash: <span className="text-charcoal">{log.hash}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}