import { useState } from "react";
import { Check, X, Clock, AlertTriangle, ShieldCheck, Plus } from "lucide-react";

const FILTERS = ["All", "Pending", "Approved", "Rejected"];

export default function ApprovalQueue({
  approvals,
  onDecision,
  onSimulateRequest,
  backendConnected,
}) {
  const [filter, setFilter] = useState("All");

  const pendingCount = approvals.filter((a) => a.status === "Pending").length;
  const approvedCount = approvals.filter((a) => a.status === "Approved").length;
  const rejectedCount = approvals.filter((a) => a.status === "Rejected").length;

  const filteredItems =
    filter === "All"
      ? approvals
      : approvals.filter((item) => item.status === filter);

  const getRiskStyle = (risk) => {
    if (risk === "High") return "bg-soft-amber/15 text-soft-amber";
    if (risk === "Medium") return "bg-deep-navy/10 text-deep-navy";
    return "bg-pale-green text-muted-teal";
  };

  const getStatusStyle = (status) => {
    if (status === "Approved") return "bg-pale-green text-muted-teal";
    if (status === "Rejected") return "bg-soft-amber/15 text-soft-amber";
    return "bg-warm-white text-charcoal border border-light-grey";
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Pending Review
          </p>
          <p className="mt-1 text-2xl font-bold text-soft-amber">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Approved
          </p>
          <p className="mt-1 text-2xl font-bold text-muted-teal">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Rejected
          </p>
          <p className="mt-1 text-2xl font-bold text-charcoal">
            {rejectedCount}
          </p>
        </div>
      </div>

      {/* Filter Pills */}
      {/* Filter Pills + Live Test Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((tab) => {
            const isActive = filter === tab;
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-muted-teal text-pure-white"
                    : "border border-light-grey bg-pure-white text-charcoal hover:bg-pale-green"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {backendConnected && (
          <button
            onClick={onSimulateRequest}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-light-grey bg-pure-white px-3.5 py-1.5 text-sm font-medium text-charcoal transition hover:bg-pale-green"
          >
            <Plus className="h-4 w-4 text-muted-teal" />
            Simulate Agent Request
          </button>
        )}
      </div>

      {/* Action Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-light-grey bg-pure-white p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-muted-teal" />
          <p className="mt-2 text-sm font-medium text-charcoal">
            No {filter.toLowerCase()} requests right now.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-light-grey bg-pure-white p-4 sm:p-5"
            >
              {/* Top Row */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-grey">
                      {item.id}
                    </span>
                    <span className="text-sm font-bold text-charcoal">
                      {item.agent}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${getRiskStyle(
                        item.risk
                      )}`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {item.risk} Risk
                    </span>
                  </div>

                  <p className="text-sm font-medium text-muted-teal">
                    Tool: <code className="font-mono">{item.action}</code>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-grey">
                    <Clock className="h-3.5 w-3.5" />
                    {item.timestamp}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>

              {/* Reason & Payload */}
              <p className="mt-3 text-sm text-charcoal">{item.reason}</p>

              <pre className="mt-3 overflow-x-auto rounded-lg border border-light-grey bg-warm-white p-3 text-xs text-charcoal">
                {JSON.stringify(item.payload, null, 2)}
              </pre>

              {/* Action Buttons (Only for Pending) */}
              {item.status === "Pending" && (
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                  <button
                    onClick={() => onDecision(item.id, "Rejected")}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-light-grey bg-pure-white px-4 py-2 text-sm font-medium text-charcoal transition hover:bg-warm-white sm:w-auto"
                  >
                    <X className="h-4 w-4 text-soft-amber" />
                    Reject
                  </button>
                  <button
                    onClick={() => onDecision(item.id, "Approved")}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-muted-teal px-4 py-2 text-sm font-medium text-pure-white transition hover:opacity-90 sm:w-auto"
                  >
                    <Check className="h-4 w-4" />
                    Approve Action
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}