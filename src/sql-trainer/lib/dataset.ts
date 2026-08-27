/**
 * Deterministic generator for the "Meta Business Notifications" practice warehouse.
 *
 * The dataset is intentionally imperfect. Every flaw below is something the
 * AI-Native SQL interview rewards you for *finding and naming out loud*:
 *
 *  1. `notifications_sent` contains exact duplicate rows (double-logged pipeline).
 *  2. The `push` channel stops logging on Android from 2025-06-10 (instrumentation
 *     bug) -> most of the "drop in notifications sent" is an artifact, not behaviour.
 *  3. A real behavioural signal hides underneath: opt-outs spike after a campaign
 *     burst, so a genuine (smaller) decline is also present.
 *  4. `users.country` mixes casing ('us' vs 'US') and has NULLs.
 *  5. `notification_events` has orphan rows pointing at missing notification_ids.
 *  6. `sessions.duration_sec` has negative values (clock skew).
 *  7. A handful of `sent_at` timestamps land in the future.
 */

const START = Date.UTC(2025, 3, 1); // 2025-04-01
const END = Date.UTC(2025, 6, 31); // 2025-07-31
const DAY = 86400000;
const TOTAL_DAYS = Math.round((END - START) / DAY) + 1;

/** Breakage day: push notifications stop being logged for Android from here. */
export const BREAK_DAY = "2025-06-10";

/** Mulberry32 - small, fast, deterministic PRNG so the dataset never changes. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const isoTs = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");

function pick<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length)];
}

function weighted<T>(r: () => number, xs: readonly [T, number][]): T {
  const total = xs.reduce((s, x) => s + x[1], 0);
  let n = r() * total;
  for (const [v, w] of xs) {
    n -= w;
    if (n <= 0) return v;
  }
  return xs[xs.length - 1][0];
}

const COUNTRIES = ["US", "BR", "IN", "GB", "DE", "MX", "ID", "PH"] as const;
const CHANNELS = ["push", "email", "in_app"] as const;
const PLATFORMS = ["android", "ios", "web"] as const;

const CAMPAIGNS = [
  ["CMP-101", "Always-On Ads Performance Digest", "retention", "2025-04-01", "Lifecycle"],
  ["CMP-102", "Billing & Payment Reminders", "operational", "2025-04-01", "Payments"],
  ["CMP-103", "Advantage+ Education Series", "adoption", "2025-04-15", "Product Marketing"],
  ["CMP-104", "Policy & Account Health Alerts", "operational", "2025-04-01", "Integrity"],
  ["CMP-105", "Reactivation Offer Q2 Burst", "reactivation", "2025-04-20", "Scaled Growth"],
  ["CMP-106", "Reels Ads Beta Invite", "adoption", "2025-06-01", "Product Marketing"],
] as const;

const q = (s: string | null) => (s === null ? "NULL" : `'${s.replace(/'/g, "''")}'`);

export const SCHEMA_SQL = `
PRAGMA journal_mode = OFF;
PRAGMA synchronous = OFF;
CREATE TABLE users (
  user_id        INTEGER PRIMARY KEY,
  signup_date    TEXT,
  country        TEXT,
  segment        TEXT,
  primary_platform TEXT,
  is_advertiser  INTEGER
);
CREATE TABLE campaigns (
  campaign_id   TEXT PRIMARY KEY,
  campaign_name TEXT,
  objective     TEXT,
  start_date    TEXT,
  owner_team    TEXT
);
CREATE TABLE notifications_sent (
  notification_id INTEGER,
  user_id         INTEGER,
  campaign_id     TEXT,
  channel         TEXT,
  notif_type      TEXT,
  platform        TEXT,
  sent_at         TEXT,
  delivery_status TEXT
);
CREATE TABLE notification_events (
  event_id        INTEGER PRIMARY KEY,
  notification_id INTEGER,
  user_id         INTEGER,
  event_type      TEXT,
  event_ts        TEXT
);
CREATE TABLE notification_settings (
  user_id     INTEGER,
  channel     TEXT,
  is_enabled  INTEGER,
  updated_at  TEXT
);
CREATE TABLE sessions (
  session_id   INTEGER PRIMARY KEY,
  user_id      INTEGER,
  session_date TEXT,
  platform     TEXT,
  duration_sec INTEGER
);
CREATE TABLE ad_spend (
  user_id    INTEGER,
  spend_date TEXT,
  spend_usd  REAL
);
CREATE INDEX idx_ns_user ON notifications_sent(user_id);
CREATE INDEX idx_ns_sent ON notifications_sent(sent_at);
CREATE INDEX idx_ne_notif ON notification_events(notification_id);
CREATE INDEX idx_ss_user ON sessions(user_id, session_date);
`;

type Row = (string | number | null)[];

function insertChunks(table: string, cols: string[], rows: Row[]): string[] {
  const out: string[] = [];
  const size = 200;
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const values = chunk
      .map((r) => `(${r.map((v) => (typeof v === "number" ? v : q(v as string | null))).join(",")})`)
      .join(",");
    out.push(`INSERT INTO ${table} (${cols.join(",")}) VALUES ${values};`);
  }
  return out;
}

export interface GeneratedData {
  /** Seed script split into small statements - a single 10MB exec() blows the wasm stack. */
  statements: string[];
  stats: { users: number; notifications: number; events: number; sessions: number };
}

export function generateDataset(): GeneratedData {
  const r = rng(20250610);

  // ---------- users ----------
  const N_USERS = 900;
  const users: Row[] = [];
  for (let i = 1; i <= N_USERS; i++) {
    const signup = START - Math.floor(r() * 720) * DAY;
    let country: string | null = pick(r, COUNTRIES);
    // flaw #4: inconsistent casing + NULLs
    if (r() < 0.06) country = country.toLowerCase();
    if (r() < 0.03) country = null;
    const segment = weighted(r, [
      ["SMB", 70],
      ["Mid-Market", 22],
      ["Enterprise", 8],
    ] as [string, number][]);
    users.push([
      i,
      iso(signup),
      country,
      segment,
      pick(r, PLATFORMS),
      r() < 0.72 ? 1 : 0,
    ]);
  }

  // Per-user propensity to be targeted. A long tail of dormant accounts keeps
  // "reach" from being a flat 100% every month, which would make the
  // reach-vs-frequency decomposition trivial.
  const activity: number[] = [0];
  for (let i = 1; i <= N_USERS; i++) {
    activity.push(weighted(r, [
      [0.02, 14], // dormant
      [0.25, 26],
      [0.6, 34],
      [1.0, 26],
    ] as [number, number][]));
  }

  // ---------- notification settings (opt-in state, mutated over time) ----------
  const optedOut = new Map<string, string>(); // `${user}|${channel}` -> date opted out
  const settings: Row[] = [];

  // ---------- notifications + events ----------
  const notifications: Row[] = [];
  const events: Row[] = [];
  let notifId = 1;
  let eventId = 1;

  for (let d = 0; d < TOTAL_DAYS; d++) {
    const dayMs = START + d * DAY;
    const dayStr = iso(dayMs);
    const afterBreak = dayStr >= BREAK_DAY;
    // Q2 reactivation burst. It sits BEFORE the comparison windows on purpose:
    // its damage (elevated opt-out) persists afterwards, so the candidate has to
    // separate a permanent behavioural effect from the logging artifact.
    const burst = dayStr >= "2025-04-20" && dayStr <= "2025-05-08";
    const postBurst = dayStr > "2025-05-08";

    for (let u = 1; u <= N_USERS; u++) {
      const user = users[u - 1];
      const platform = user[4] as string;
      // baseline volume per user per day
      const act = activity[u];
      let n = r() < 0.42 * act ? 1 : 0;
      if (r() < 0.14 * act) n += 1;
      if (burst && r() < 0.55 * act) n += 1;
      if (n === 0) continue;

      for (let k = 0; k < n; k++) {
        const channel = weighted(r, [
          ["push", 52],
          ["email", 31],
          ["in_app", 17],
        ] as [string, number][]);

        // flaw #2: after BREAK_DAY, push on android is simply never logged.
        if (afterBreak && channel === "push" && platform === "android") continue;

        // flaw #3: users who opted out genuinely stop receiving
        const key = `${u}|${channel}`;
        const outOn = optedOut.get(key);
        if (outOn && dayStr >= outOn) continue;

        const campaign = burst && r() < 0.45 ? CAMPAIGNS[4] : pick(r, CAMPAIGNS);
        const notifType = weighted(r, [
          ["ads_performance", 34],
          ["product_education", 24],
          ["growth_offer", 20],
          ["billing", 13],
          ["policy_alert", 9],
        ] as [string, number][]);

        const hour = Math.floor(r() * 24);
        const minute = Math.floor(r() * 60);
        let ts = dayMs + hour * 3600000 + minute * 60000;
        // flaw #7: a few impossible future timestamps
        if (r() < 0.0007) ts += 400 * DAY;

        const status = weighted(r, [
          ["delivered", 93],
          ["failed", 5],
          ["bounced", 2],
        ] as [string, number][]);

        const id = notifId++;
        const row: Row = [id, u, campaign[0], channel, notifType, platform, isoTs(ts), status];
        notifications.push(row);
        // flaw #1: pipeline double-logs ~1.5% of rows, byte-idêntical
        if (r() < 0.015) notifications.push([...row]);

        if (status !== "delivered") continue;
        events.push([eventId++, id, u, "delivered", isoTs(ts + 20000)]);

        // engagement decays during/after the burst (fatigue)
        let openRate = channel === "push" ? 0.29 : channel === "email" ? 0.22 : 0.37;
        if (notifType === "billing" || notifType === "policy_alert") openRate += 0.14;
        if (burst) openRate -= 0.07;
        if (postBurst) openRate -= 0.035;

        if (r() < openRate) {
          const openTs = ts + Math.floor(r() * 6 * 3600000);
          events.push([eventId++, id, u, "opened", isoTs(openTs)]);
          if (r() < 0.31) {
            events.push([eventId++, id, u, "clicked", isoTs(openTs + Math.floor(r() * 600000))]);
          }
        } else if (r() < 0.2) {
          events.push([eventId++, id, u, "dismissed", isoTs(ts + Math.floor(r() * 7200000))]);
        }

        // opt-out probability rises with fatigue -> the *real* behavioural story
        const optOutProb = burst ? 0.02 : postBurst ? 0.01 : 0.002;
        if (!outOn && r() < optOutProb) {
          const when = iso(dayMs + DAY);
          optedOut.set(key, when);
          settings.push([u, channel, 0, `${when} 09:00:00`]);
        }
      }
    }
  }

  // remaining users are still opted in on every channel
  for (let u = 1; u <= N_USERS; u++) {
    for (const c of CHANNELS) {
      if (!optedOut.has(`${u}|${c}`)) settings.push([u, c, 1, "2025-04-01 00:00:00"]);
    }
  }

  // flaw #5: orphan events referencing notification_ids that do not exist
  for (let i = 0; i < 220; i++) {
    events.push([
      eventId++,
      notifId + 5000 + Math.floor(r() * 4000),
      1 + Math.floor(r() * N_USERS),
      "opened",
      isoTs(START + Math.floor(r() * TOTAL_DAYS) * DAY),
    ]);
  }

  // ---------- sessions ----------
  const sessions: Row[] = [];
  let sessionId = 1;
  for (let d = 0; d < TOTAL_DAYS; d++) {
    const dayStr = iso(START + d * DAY);
    for (let u = 1; u <= N_USERS; u++) {
      if (r() > 0.22) continue;
      // flaw #6: clock skew produces negative durations
      const dur = r() < 0.01 ? -Math.floor(r() * 500) : 40 + Math.floor(r() * 1800);
      sessions.push([sessionId++, u, dayStr, users[u - 1][4] as string, dur]);
    }
  }

  // ---------- ad spend ----------
  // ~14% of advertisers go dormant part-way through the period. Without this
  // every advertiser spends every month and "reactivation" has no population.
  const spendUntil: string[] = [""];
  for (let u = 1; u <= N_USERS; u++) {
    spendUntil.push(
      r() < 0.14 ? iso(Date.UTC(2025, 4, 15) + Math.floor(r() * 61) * DAY) : "9999-12-31",
    );
  }

  const spend: Row[] = [];
  for (let d = 0; d < TOTAL_DAYS; d++) {
    const dayStr = iso(START + d * DAY);
    for (let u = 1; u <= N_USERS; u++) {
      if (users[u - 1][5] !== 1) continue;
      if (dayStr > spendUntil[u]) continue;
      if (r() > 0.35) continue;
      const seg = users[u - 1][3] as string;
      const base = seg === "Enterprise" ? 900 : seg === "Mid-Market" ? 180 : 32;
      spend.push([u, dayStr, Math.round(base * (0.4 + r() * 1.6) * 100) / 100]);
    }
  }

  const statements = [
    SCHEMA_SQL,
    "BEGIN TRANSACTION;",
    ...insertChunks(
      "users",
      ["user_id", "signup_date", "country", "segment", "primary_platform", "is_advertiser"],
      users,
    ),
    ...insertChunks(
      "campaigns",
      ["campaign_id", "campaign_name", "objective", "start_date", "owner_team"],
      CAMPAIGNS.map((c) => [...c] as Row),
    ),
    ...insertChunks(
      "notifications_sent",
      [
        "notification_id",
        "user_id",
        "campaign_id",
        "channel",
        "notif_type",
        "platform",
        "sent_at",
        "delivery_status",
      ],
      notifications,
    ),
    ...insertChunks(
      "notification_events",
      ["event_id", "notification_id", "user_id", "event_type", "event_ts"],
      events,
    ),
    ...insertChunks("notification_settings", ["user_id", "channel", "is_enabled", "updated_at"], settings),
    ...insertChunks("sessions", ["session_id", "user_id", "session_date", "platform", "duration_sec"], sessions),
    ...insertChunks("ad_spend", ["user_id", "spend_date", "spend_usd"], spend),
    "COMMIT;",
  ];

  return {
    statements,
    stats: {
      users: users.length,
      notifications: notifications.length,
      events: events.length,
      sessions: sessions.length,
    },
  };
}

export interface TableDoc {
  name: string;
  grain: string;
  columns: [string, string][];
  gotcha?: string;
}

export const TABLE_DOCS: TableDoc[] = [
  {
    name: "users",
    grain: "1 linha por usuário (business account)",
    columns: [
      ["user_id", "INTEGER — PK"],
      ["signup_date", "TEXT 'YYYY-MM-DD'"],
      ["country", "TEXT — código do país"],
      ["segment", "TEXT — SMB / Mid-Market / Enterprise"],
      ["primary_platform", "TEXT — android / ios / web"],
      ["is_advertiser", "INTEGER — 1 se já anúnciou"],
    ],
    gotcha: "country tem NULLs e casing inconsistente ('us' vs 'US'). Normalize com UPPER().",
  },
  {
    name: "notifications_sent",
    grain: "1 linha por notificação enviada (em teoria)",
    columns: [
      ["notification_id", "INTEGER — NÃO é único de verdade"],
      ["user_id", "INTEGER"],
      ["campaign_id", "TEXT — FK campaigns"],
      ["channel", "TEXT — push / email / in_app"],
      ["notif_type", "TEXT — ads_performance, billing, ..."],
      ["platform", "TEXT — android / ios / web"],
      ["sent_at", "TEXT 'YYYY-MM-DD HH:MM:SS'"],
      ["delivery_status", "TEXT — delivered / failed / bounced"],
    ],
    gotcha:
      "Tabela duplicada (~1,5% das linhas repetidas), alguns sent_at no futuro, e o canal push some no Android a partir de 2025-06-10.",
  },
  {
    name: "notification_events",
    grain: "1 linha por evento de engajamento",
    columns: [
      ["event_id", "INTEGER — PK"],
      ["notification_id", "INTEGER — FK (nem sempre válida)"],
      ["user_id", "INTEGER"],
      ["event_type", "TEXT — delivered / opened / clicked / dismissed"],
      ["event_ts", "TEXT timestamp"],
    ],
    gotcha: "Existem eventos órfãos: notification_id que não existe em notifications_sent.",
  },
  {
    name: "notification_settings",
    grain: "1 linha por usuário × canal (estado atual)",
    columns: [
      ["user_id", "INTEGER"],
      ["channel", "TEXT"],
      ["is_enabled", "INTEGER — 0 = opt-out"],
      ["updated_at", "TEXT timestamp da mudança"],
    ],
    gotcha: "updated_at é a data do opt-out — use para medir a curva de opt-out no tempo.",
  },
  {
    name: "sessions",
    grain: "1 linha por sessão do usuário no app/web",
    columns: [
      ["session_id", "INTEGER — PK"],
      ["user_id", "INTEGER"],
      ["session_date", "TEXT 'YYYY-MM-DD'"],
      ["platform", "TEXT"],
      ["duration_sec", "INTEGER"],
    ],
    gotcha: "duration_sec tem valores negativos (clock skew). Filtre ou trate.",
  },
  {
    name: "ad_spend",
    grain: "1 linha por anunciante × dia com gasto",
    columns: [
      ["user_id", "INTEGER"],
      ["spend_date", "TEXT 'YYYY-MM-DD'"],
      ["spend_usd", "REAL"],
    ],
    gotcha: "Só existe linha em dias com gasto — dias sem gasto são ausência de linha, não zero.",
  },
  {
    name: "campaigns",
    grain: "1 linha por campanha",
    columns: [
      ["campaign_id", "TEXT — PK"],
      ["campaign_name", "TEXT"],
      ["objective", "TEXT — retention / adoption / reactivation / operational"],
      ["start_date", "TEXT"],
      ["owner_team", "TEXT"],
    ],
  },
];
