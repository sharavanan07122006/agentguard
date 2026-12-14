export const INITIAL_APPROVALS = [
  {
    id: "REQ-101",
    agent: "SupportBot-v1",
    action: "send_bulk_email",
    risk: "High",
    reason: "Agent wants to email 142 users about a billing update.",
    payload: {
      recipients: 142,
      subject: "Important: Account Verification Required",
    },
    timestamp: "2 mins ago",
    status: "Pending",
  },
  {
    id: "REQ-102",
    agent: "DataCleaner-Agent",
    action: "delete_old_records",
    risk: "High",
    reason: "Requested permanent deletion of 38 inactive rows in users_temp.",
    payload: {
      table: "users_temp",
      rowsAffected: 38,
    },
    timestamp: "11 mins ago",
    status: "Pending",
  },
  {
    id: "REQ-103",
    agent: "ResearchAssistant",
    action: "export_csv_report",
    risk: "Medium",
    reason: "Exporting summarized student project feedback to external webhook.",
    payload: {
      destination: "https://hooks.example.org/campus-sync",
      records: 24,
    },
    timestamp: "27 mins ago",
    status: "Pending",
  },
  {
    id: "REQ-104",
    agent: "DocsHelper",
    action: "read_public_faq",
    risk: "Low",
    reason: "Reading internal FAQ markdown file for user query.",
    payload: {
      file: "faq_v2.md",
    },
    timestamp: "1 hour ago",
    status: "Approved",
  },
];

export const INITIAL_POLICIES = [
  {
    id: "POL-01",
    name: "Block Raw SQL Drops",
    tool: "execute_sql_drop",
    risk: "High",
    decision: "BLOCK",
    enabled: true,
    description: "Automatically blocks any DROP or TRUNCATE database command.",
  },
  {
    id: "POL-02",
    name: "Human Review for Bulk Emails",
    tool: "send_bulk_email",
    risk: "High",
    decision: "REQUIRE_APPROVAL",
    enabled: true,
    description: "Requires human approval before sending emails to 10+ recipients.",
  },
  {
    id: "POL-03",
    name: "Human Review for Record Deletion",
    tool: "delete_old_records",
    risk: "High",
    decision: "REQUIRE_APPROVAL",
    enabled: true,
    description: "Pauses any delete operation until reviewed in the Approval Queue.",
  },
  {
    id: "POL-04",
    name: "Allow Read-Only FAQ Lookups",
    tool: "read_public_faq",
    risk: "Low",
    decision: "ALLOW",
    enabled: true,
    description: "Permits agents to read non-sensitive documentation without waiting.",
  },
];

export const INITIAL_BUDGET = {
  model: "gemini-2.5-flash (Free Tier)",
  dailyTokenLimit: 1000000,
  tokensUsedToday: 342500,
  warningThresholdPct: 80,
  costInr: 0,
  agents: [
    { name: "SupportBot-v1", tokens: 164000, requests: 48 },
    { name: "ResearchAssistant", tokens: 112500, requests: 31 },
    { name: "DataCleaner-Agent", tokens: 44000, requests: 14 },
    { name: "DocsHelper", tokens: 22000, requests: 19 },
  ],
};

export const INITIAL_AUDIT_LOGS = [
  {
    id: "AUD-001",
    timestamp: "18:10:12",
    actor: "PolicyEngine",
    action: "read_public_faq (DocsHelper)",
    decision: "ALLOWED",
    prevHash: "0000000000000000",
    hash: "8f4c2a91e7b03d12",
  },
  {
    id: "AUD-002",
    timestamp: "18:24:45",
    actor: "Admin (You)",
    action: "read_public_faq (DocsHelper)",
    decision: "APPROVED",
    prevHash: "8f4c2a91e7b03d12",
    hash: "3b91d40a6c5e88f1",
  },
  {
    id: "AUD-003",
    timestamp: "18:41:03",
    actor: "PolicyEngine",
    action: "execute_sql_drop (DataCleaner-Agent)",
    decision: "BLOCKED",
    prevHash: "3b91d40a6c5e88f1",
    hash: "a72e5c19f4d802b6",
  },
];