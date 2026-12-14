import { useState } from "react";
import { Coins, AlertTriangle, CheckCircle2, RotateCcw, Plus } from "lucide-react";

export default function TokenBudget({
  budget,
  onUpdateLimit,
  onSimulateUsage,
  onResetUsage,
}) {
  const [limitInput, setLimitInput] = useState(String(budget.dailyTokenLimit));
  const [thresholdInput, setThresholdInput] = useState(
    String(budget.warningThresholdPct)
  );

  const usagePct = Math.min(
    100,
    Math.round((budget.tokensUsedToday / budget.dailyTokenLimit) * 100)
  );

  const isLimitReached = budget.tokensUsedToday >= budget.dailyTokenLimit;
  const isWarning = !isLimitReached && usagePct >= budget.warningThresholdPct;

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const parsedLimit = Math.max(10000, Number(limitInput) || 1000000);
    const parsedThreshold = Math.min(
      99,
      Math.max(10, Number(thresholdInput) || 80)
    );
    onUpdateLimit(parsedLimit, parsedThreshold);
  };

  return (
    <div className="space-y-6">
      {/* Alert Banner when Warning or Cap Reached */}
      {(isWarning || isLimitReached) && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            isLimitReached
              ? "border-soft-amber bg-deep-navy text-pure-white"
              : "border-soft-amber bg-soft-amber/10 text-charcoal"
          }`}
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-soft-amber" />
          <div className="text-sm">
            <p className="font-semibold">
              {isLimitReached
                ? "Daily Free-Tier Token Cap Reached"
                : "Approaching Daily Token Limit"}
            </p>
            <p
              className={`mt-0.5 ${
                isLimitReached ? "text-pure-white/80" : "text-slate-grey"
              }`}
            >
              {isLimitReached
                ? "Non-essential agent calls are paused until tomorrow or until you raise the daily cap."
                : `You have used ${usagePct}% of your daily free-tier allowance.`}
            </p>
          </div>
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Tokens Used Today
          </p>
          <p className="mt-1 text-2xl font-bold text-charcoal">
            {budget.tokensUsedToday.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-grey">
            of {budget.dailyTokenLimit.toLocaleString()} limit ({usagePct}%)
          </p>
        </div>

        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Actual Spend
          </p>
          <p className="mt-1 text-2xl font-bold text-muted-teal">
            ₹{budget.costInr.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-grey">{budget.model}</p>
        </div>

        <div className="rounded-xl border border-light-grey bg-pure-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-grey">
            Budget Status
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            {isLimitReached || isWarning ? (
              <AlertTriangle className="h-5 w-5 text-soft-amber" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-muted-teal" />
            )}
            <span
              className={`text-lg font-bold ${
                isLimitReached || isWarning
                  ? "text-soft-amber"
                  : "text-muted-teal"
              }`}
            >
              {isLimitReached
                ? "Cap Reached"
                : isWarning
                ? "Warning"
                : "Healthy"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-grey">
            Alert at {budget.warningThresholdPct}% usage
          </p>
        </div>
      </div>

      {/* Daily Progress + Demo Controls */}
      <div className="rounded-xl border border-light-grey bg-pure-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-charcoal">
              Daily Token Allowance
            </h3>
            <p className="text-xs text-slate-grey">
              Tracks Gemini free-tier usage across all connected agents.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onSimulateUsage(100000)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-muted-teal px-3 py-1.5 text-xs font-medium text-pure-white transition hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              Simulate +100k Tokens
            </button>
            <button
              onClick={onResetUsage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-light-grey bg-pure-white px-3 py-1.5 text-xs font-medium text-charcoal transition hover:bg-warm-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-warm-white border border-light-grey">
          <div
            className={`h-full transition-all duration-300 ${
              isLimitReached || isWarning ? "bg-soft-amber" : "bg-muted-teal"
            }`}
            style={{ width: `${usagePct}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-grey">
          <span>0</span>
          <span>Warning: {budget.warningThresholdPct}%</span>
          <span>{budget.dailyTokenLimit.toLocaleString()}</span>
        </div>
      </div>

      {/* Two-Column Bottom Section: Agent Breakdown + Budget Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Per-Agent Breakdown */}
        <div className="rounded-xl border border-light-grey bg-pure-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Coins className="h-4 w-4 text-muted-teal" />
            <h3 className="text-base font-semibold text-charcoal">
              Usage by Agent
            </h3>
          </div>

          <div className="space-y-4">
            {budget.agents.map((agent) => {
              const agentShare = Math.round(
                (agent.tokens / Math.max(1, budget.tokensUsedToday)) * 100
              );
              return (
                <div key={agent.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-charcoal">
                      {agent.name}
                    </span>
                    <span className="text-xs text-slate-grey">
                      {agent.tokens.toLocaleString()} tokens ({agent.requests}{" "}
                      reqs)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-warm-white">
                    <div
                      className="h-full rounded-full bg-muted-teal"
                      style={{ width: `${Math.min(100, agentShare)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Budget Cap Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-xl border border-light-grey bg-pure-white p-4 sm:p-5"
        >
          <h3 className="text-base font-semibold text-charcoal">
            Budget Cap Settings
          </h3>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-grey">
              Daily Token Limit
            </label>
            <input
              type="number"
              min="10000"
              step="10000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-grey">
              Warning Threshold (%)
            </label>
            <input
              type="number"
              min="10"
              max="99"
              value={thresholdInput}
              onChange={(e) => setThresholdInput(e.target.value)}
              className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-muted-teal px-4 py-2 text-sm font-medium text-pure-white transition hover:opacity-90 sm:w-auto"
          >
            Update Budget Rules
          </button>
        </form>
      </div>
    </div>
  );
}