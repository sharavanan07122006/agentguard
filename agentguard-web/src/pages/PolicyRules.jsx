import { useState } from "react";
import { Plus, ShieldBan, ShieldCheck, ShieldAlert, Trash2 } from "lucide-react";

export default function PolicyRules({
  policies,
  onTogglePolicy,
  onAddPolicy,
  onDeletePolicy,
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [tool, setTool] = useState("");
  const [risk, setRisk] = useState("High");
  const [decision, setDecision] = useState("REQUIRE_APPROVAL");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !tool.trim()) return;

    onAddPolicy({
      name: name.trim(),
      tool: tool.trim(),
      risk,
      decision,
      description: description.trim() || "Custom governance rule.",
    });

    setName("");
    setTool("");
    setRisk("High");
    setDecision("REQUIRE_APPROVAL");
    setDescription("");
    setShowForm(false);
  };

  const getDecisionBadge = (dec) => {
    if (dec === "BLOCK") {
      return {
        style: "bg-deep-navy text-pure-white",
        icon: ShieldBan,
        label: "BLOCK",
      };
    }
    if (dec === "REQUIRE_APPROVAL") {
      return {
        style: "bg-soft-amber/15 text-soft-amber",
        icon: ShieldAlert,
        label: "REQUIRE APPROVAL",
      };
    }
    return {
      style: "bg-pale-green text-muted-teal",
      icon: ShieldCheck,
      label: "ALLOW",
    };
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-grey">
          Active rules:{" "}
          <span className="font-semibold text-charcoal">
            {policies.filter((p) => p.enabled).length} / {policies.length}
          </span>
        </p>

        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-muted-teal px-4 py-2 text-sm font-medium text-pure-white transition hover:opacity-90 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Cancel" : "Add Policy Rule"}
        </button>
      </div>

      {/* Add New Policy Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-light-grey bg-pure-white p-4 sm:p-5"
        >
          <h3 className="text-base font-semibold text-charcoal">
            New Policy Rule
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-grey">
                Rule Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Block External Webhooks"
                className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-grey">
                Tool / Action Name *
              </label>
              <input
                type="text"
                required
                value={tool}
                onChange={(e) => setTool(e.target.value)}
                placeholder="e.g., send_webhook"
                className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 font-mono text-sm text-charcoal focus:border-muted-teal focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-grey">
                Risk Level
              </label>
              <select
                value={risk}
                onChange={(e) => setRisk(e.target.value)}
                className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-grey">
                Policy Decision
              </label>
              <select
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
              >
                <option value="ALLOW">ALLOW</option>
                <option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL</option>
                <option value="BLOCK">BLOCK</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-grey">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly explain when this rule triggers..."
              className="w-full rounded-lg border border-light-grey bg-warm-white px-3 py-2 text-sm text-charcoal focus:border-muted-teal focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-muted-teal px-5 py-2 text-sm font-medium text-pure-white transition hover:opacity-90 sm:w-auto"
            >
              Save Rule
            </button>
          </div>
        </form>
      )}

      {/* Policy Cards List */}
      <div className="space-y-3">
        {policies.map((policy) => {
          const badge = getDecisionBadge(policy.decision);
          const BadgeIcon = badge.icon;

          return (
            <div
              key={policy.id}
              className={`rounded-xl border border-light-grey bg-pure-white p-4 transition sm:p-5 ${
                !policy.enabled ? "opacity-60" : ""
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-grey">
                      {policy.id}
                    </span>
                    <h4 className="text-base font-bold text-charcoal">
                      {policy.name}
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.style}`}
                    >
                      <BadgeIcon className="h-3 w-3" />
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-sm text-slate-grey">{policy.description}</p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    <span className="rounded-md border border-light-grey bg-warm-white px-2 py-0.5 font-mono text-charcoal">
                      {policy.tool}
                    </span>
                    <span className="text-slate-grey">
                      Risk: <strong className="text-charcoal">{policy.risk}</strong>
                    </span>
                  </div>
                </div>

                {/* Toggle + Delete Controls */}
                <div className="flex items-center justify-between gap-3 border-t border-light-grey pt-3 sm:border-t-0 sm:pt-0">
                  <button
                    onClick={() => onTogglePolicy(policy.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
                      policy.enabled ? "bg-muted-teal" : "bg-light-grey"
                    }`}
                    role="switch"
                    aria-checked={policy.enabled}
                    aria-label={`Toggle ${policy.name}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-pure-white transition ${
                        policy.enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>

                  <button
                    onClick={() => onDeletePolicy(policy.id)}
                    className="rounded-lg p-1.5 text-slate-grey transition hover:bg-warm-white hover:text-soft-amber"
                    aria-label={`Delete ${policy.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}