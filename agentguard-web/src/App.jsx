import { useState, useEffect } from "react";
import {
  ShieldAlert,
  SlidersHorizontal,
  Coins,
  FileCheck2,
  Shield,
  Menu,
  X,
} from "lucide-react";
import {
  INITIAL_APPROVALS,
  INITIAL_POLICIES,
  INITIAL_BUDGET,
  INITIAL_AUDIT_LOGS,
} from "./data/mockData";
import ApprovalQueue from "./pages/ApprovalQueue";
import PolicyRules from "./pages/PolicyRules";
import TokenBudget from "./pages/TokenBudget";
import AuditTrail from "./pages/AuditTrail";

const API_BASE = "http://localhost:8000";

export default function App() {
  const [activeTab, setActiveTab] = useState("approvals");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);
  const [backendConnected, setBackendConnected] = useState(false);

  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [budget, setBudget] = useState(INITIAL_BUDGET);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // Load real approvals from FastAPI on startup
  useEffect(() => {
    fetch(`${API_BASE}/api/approvals`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch approvals");
        return res.json();
      })
      .then((data) => {
        setApprovals(data);
        setBackendConnected(true);
      })
      .catch(() => {
        // Fallback to mock data if backend isn't running
        setBackendConnected(false);
      });
  }, []);

  const pendingCount = approvals.filter((a) => a.status === "Pending").length;

  const navItems = [
    {
      id: "approvals",
      label: "Approval Queue",
      icon: ShieldAlert,
      badge: pendingCount > 0 ? String(pendingCount) : null,
    },
    { id: "policies", label: "Policy Rules", icon: SlidersHorizontal },
    { id: "budget", label: "Token & Budget", icon: Coins },
    { id: "audit", label: "Audit Trail", icon: FileCheck2 },
  ];

  const appendAuditLog = (actor, action, decision) => {
    const lastHash =
      auditLogs[auditLogs.length - 1]?.hash || "0000000000000000";
    const mockNewHash = Math.random().toString(16).slice(2, 18).padEnd(16, "0");

    const newLog = {
      id: `AUD-${String(auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toTimeString().slice(0, 8),
      actor,
      action,
      decision,
      prevHash: lastHash,
      hash: mockNewHash,
    };
    setAuditLogs((prev) => [...prev, newLog]);
  };

  const handleApprovalDecision = async (id, newStatus) => {
    const target = approvals.find((a) => a.id === id);
    if (!target) return;

    const endpoint = newStatus === "Approved" ? "approve" : "reject";

    if (backendConnected) {
      try {
        const res = await fetch(`${API_BASE}/api/approvals/${id}/${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviewed_by: "Admin (You)" }),
        });
        if (!res.ok) throw new Error("Failed to update approval");
        const updatedItem = await res.json();
        setApprovals((prev) =>
          prev.map((item) => (item.id === id ? updatedItem : item))
        );
      } catch (err) {
        console.error(err);
        return;
      }
    } else {
      setApprovals((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    }

    appendAuditLog(
      "Admin (You)",
      `${target.action} (${target.agent})`,
      newStatus.toUpperCase()
    );
  };

  const handleSimulateRequest = async () => {
    const sample = {
      agent: "BillingBot-v2",
      action: "refund_payment",
      risk: "High",
      reason: "Agent requested a ₹4,500 refund to customer #8821.",
      payload: { customerId: 8821, amountInr: 4500 },
    };

    if (backendConnected) {
      try {
        const res = await fetch(`${API_BASE}/api/approvals`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sample),
        });
        if (!res.ok) throw new Error("Failed to create request");
        const created = await res.json();
        setApprovals((prev) => [created, ...prev]);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleTogglePolicy = (id) => {
    const target = policies.find((p) => p.id === id);
    if (!target) return;

    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    appendAuditLog(
      "Admin (You)",
      `Policy ${target.id} (${target.tool})`,
      target.enabled ? "DISABLED" : "ENABLED"
    );
  };

  const handleAddPolicy = (newRule) => {
    const created = {
      ...newRule,
      id: `POL-${String(policies.length + 1).padStart(2, "0")}`,
      enabled: true,
    };
    setPolicies((prev) => [created, ...prev]);
    appendAuditLog(
      "Admin (You)",
      `Policy ${created.id} (${created.tool})`,
      `CREATED (${created.decision})`
    );
  };

  const handleDeletePolicy = (id) => {
    const target = policies.find((p) => p.id === id);
    if (!target) return;

    setPolicies((prev) => prev.filter((p) => p.id !== id));
    appendAuditLog(
      "Admin (You)",
      `Policy ${target.id} (${target.tool})`,
      "DELETED"
    );
  };

  const handleUpdateLimit = (newLimit, newThreshold) => {
    setBudget((prev) => ({
      ...prev,
      dailyTokenLimit: newLimit,
      warningThresholdPct: newThreshold,
    }));
    appendAuditLog(
      "Admin (You)",
      `Daily token cap set to ${newLimit.toLocaleString()}`,
      "BUDGET_UPDATED"
    );
  };

  const handleSimulateUsage = (amount) => {
    setBudget((prev) => ({
      ...prev,
      tokensUsedToday: prev.tokensUsedToday + amount,
    }));
  };

  const handleResetUsage = () => {
    setBudget(INITIAL_BUDGET);
  };

  const handleSimulateTamper = () => {
    if (auditLogs.length < 2) return;
    setAuditLogs((prev) =>
      prev.map((log, idx) =>
        idx === 1 ? { ...log, hash: "tampered99999999" } : log
      )
    );
  };

  const handleRestoreLogs = () => {
    setAuditLogs(INITIAL_AUDIT_LOGS);
  };

  const activeItem = navItems.find((item) => item.id === activeTab);

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted-teal text-pure-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-charcoal">
                AgentGuard
              </h1>
              <p className="text-xs text-slate-grey">AI Governance MVP</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-grey hover:bg-pale-green md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-muted-teal text-pure-white"
                    : "text-charcoal hover:bg-pale-green"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? "bg-pure-white/20 text-pure-white"
                        : "bg-soft-amber/15 text-soft-amber"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-xl bg-deep-navy p-3.5 text-xs text-pure-white">
        <div className="flex items-center justify-between">
          <span className="text-pure-white/70">HITL Backend</span>
          <span
            className={`font-medium ${
              backendConnected ? "text-pale-green" : "text-soft-amber"
            }`}
          >
            {backendConnected ? "Live (SQLite)" : "Mock Mode"}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-pure-white/70">Daily Cap</span>
          <span className="font-medium text-pale-green">₹0 Free Tier</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-warm-white text-charcoal md:flex">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-light-grey bg-pure-white px-4 py-3 md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted-teal text-pure-white">
            <Shield className="h-4 w-4" />
          </div>
          <span className="text-base font-bold text-charcoal">AgentGuard</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-lg border border-light-grey p-2 text-charcoal hover:bg-pale-green"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 flex md:hidden">
          <div
            className="fixed inset-0 bg-deep-navy/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-40 h-full w-64 border-r border-light-grey bg-pure-white">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-light-grey bg-pure-white md:sticky md:top-0 md:block md:h-screen">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 border-b border-light-grey pb-4">
            <h2 className="text-xl font-bold text-charcoal sm:text-2xl">
              {activeItem?.label}
            </h2>
            <p className="mt-1 text-sm text-slate-grey">
              Monitor, control, and audit AI agent actions in real time.
            </p>
          </div>

          {activeTab === "approvals" && (
            <ApprovalQueue
              approvals={approvals}
              onDecision={handleApprovalDecision}
              onSimulateRequest={handleSimulateRequest}
              backendConnected={backendConnected}
            />
          )}
          {activeTab === "policies" && (
            <PolicyRules
              policies={policies}
              onTogglePolicy={handleTogglePolicy}
              onAddPolicy={handleAddPolicy}
              onDeletePolicy={handleDeletePolicy}
            />
          )}
          {activeTab === "budget" && (
            <TokenBudget
              budget={budget}
              onUpdateLimit={handleUpdateLimit}
              onSimulateUsage={handleSimulateUsage}
              onResetUsage={handleResetUsage}
            />
          )}
          {activeTab === "audit" && (
            <AuditTrail
              logs={auditLogs}
              onSimulateTamper={handleSimulateTamper}
              onRestoreLogs={handleRestoreLogs}
            />
          )}
        </div>
      </main>
    </div>
  );
}