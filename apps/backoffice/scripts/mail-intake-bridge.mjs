#!/usr/bin/env node
/**
 * Live Apple Mail.app -> Arrels /api/intake Bridge
 *
 * Watches enabled Apple Mail inboxes (newest 10 messages per account) every 3s,
 * calls Mail.checkForNewMail() every 6s, and forwards matching incoming emails
 * directly to POST /api/intake (channel: "email").
 *
 * Safe for live demos:
 * - Marks all existing inbox messages as seen on startup (never floods /admin).
 * - Filters strictly by trusted team senders OR subject containing "arrels".
 * - Never modifies data/store.json directly; every email goes through the
 *   5-gate triage queue in /admin for human approval.
 *
 * Usage:
 *   node scripts/mail-intake-bridge.mjs
 *   node scripts/mail-intake-bridge.mjs --dry-run
 *   node scripts/mail-intake-bridge.mjs --target http://127.0.0.1:3001/api/intake
 *   node scripts/mail-intake-bridge.mjs --from contact-01@example.org,other@example.com
 */

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const args = process.argv.slice(2);
function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}
const DRY_RUN = args.includes("--dry-run");
const TARGET_URL = getFlag("--target", "http://127.0.0.1:3001/api/intake");
const POLL_MS = Number(getFlag("--interval", "3000")) || 3000;
const EXTRA_FROM = getFlag("--from", "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const DEFAULT_SENDERS = [
  "contact-01@example.org",
  "contact-02@example.org",
  "contact-03@example.org",
];
const ALLOWED_SENDERS = new Set([...DEFAULT_SENDERS, ...EXTRA_FROM]);

const JXA_FETCH_HEADERS_SCRIPT = `
const Mail = Application("Mail");
const shouldCheck = __CHECK_MAIL__;
if (shouldCheck) {
  try { Mail.checkForNewMail(); } catch (e) {}
}
const accs = Mail.accounts();
const results = [];
for (const acc of accs) {
  if (!acc.enabled()) continue;
  let accName = "";
  try { accName = String(acc.name()); } catch (e) {}
  let mbs = [];
  for (const nm of ["INBOX", "Inbox", "Entrada", "Recibidos"]) {
    try { const mb = acc.mailboxes.byName(nm); mb.name(); mbs = [mb]; break; } catch (e) {}
  }
  for (const mb of mbs) {
    const msgs = mb.messages;
    const count = Math.min(msgs.length, 10);
    for (let i = 0; i < count; i++) {
      try {
        const m = msgs[i];
        results.push({
          account: accName,
          id: String(m.id()),
          messageId: String(m.messageId()),
          sender: String(m.sender()),
          subject: String(m.subject()),
          dateReceived: m.dateReceived().toISOString(),
        });
      } catch (e) {}
    }
  }
}
JSON.stringify(results);
`;

const JXA_FETCH_BODY_SCRIPT = `
const Mail = Application("Mail");
const targetId = __TARGET_ID__;
const targetAcc = __TARGET_ACC__;
let body = "";
const accs = Mail.accounts();
for (const acc of accs) {
  if (!acc.enabled()) continue;
  if (String(acc.name()) !== targetAcc) continue;
  for (const mb of acc.mailboxes()) {
    const mbName = String(mb.name()).toLowerCase();
    if (mbName !== "inbox" && mbName !== "entrada" && mbName !== "recibidos") continue;
    const msgs = mb.messages;
    const count = Math.min(msgs.length, 15);
    for (let i = 0; i < count; i++) {
      try {
        const m = msgs[i];
        if (String(m.id()) === targetId) {
          body = String(m.content() || "");
          break;
        }
      } catch (e) {}
    }
  }
}
body;
`;

async function fetchRecentMail(checkNewMail = false) {
  const script = JXA_FETCH_HEADERS_SCRIPT.replace("__CHECK_MAIL__", checkNewMail ? "true" : "false");
  const { stdout } = await execFileAsync("osascript", ["-l", "JavaScript", "-e", script], {
    timeout: 45000,
    maxBuffer: 10 * 1024 * 1024,
  });
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  return JSON.parse(trimmed);
}

async function fetchMailBody(account, id) {
  const script = JXA_FETCH_BODY_SCRIPT.replace("__TARGET_ID__", JSON.stringify(String(id))).replace(
    "__TARGET_ACC__",
    JSON.stringify(String(account))
  );
  const { stdout } = await execFileAsync("osascript", ["-l", "JavaScript", "-e", script], {
    timeout: 45000,
    maxBuffer: 10 * 1024 * 1024,
  });
  return stdout;
}

function parseSender(rawSender) {
  const s = (rawSender || "").trim();
  const angleMatch = s.match(/^(.*?)<([^>]+)>$/);
  if (angleMatch) {
    const name = angleMatch[1].replace(/^["']|["']$/g, "").trim();
    const email = angleMatch[2].trim().toLowerCase();
    return { name: name || email, email };
  }
  const email = s.toLowerCase();
  return { name: email || "Partner Email", email };
}

function cleanEmailBody(body) {
  const lines = (body || "").replace(/\r\n/g, "\n").split("\n");
  const kept = [];
  for (const line of lines) {
    const trimmed = line.trim();
    // Stop at common reply/signature separators
    if (
      /^--\s*$/.test(line) ||
      /^Enviado desde mi (iPhone|iPad|Android)/i.test(trimmed) ||
      /^Sent from my (iPhone|iPad|Android)/i.test(trimmed) ||
      /^El .+ escribi[oó]:$/i.test(trimmed) ||
      /^On .+ wrote:$/i.test(trimmed) ||
      trimmed.startsWith(">")
    ) {
      break;
    }
    kept.push(line);
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ---- Spam / relevance filter -------------------------------------------------
// 1. Trusted team/partner senders always pass.
// 2. Automated / marketing / scam mail is blocked.
// 3. Everything else must look like a real Arrels resource update (>= 2 topic signals).
const BLOCKED_SENDER = /(no-?reply|noreply|newsletter|mailer-daemon|notifications?@|marketing|promo|info@.*(shop|store)|bounce|donotreply)/i;
const SPAM_CONTENT = /(unsubscribe|darse de baja|darte de baja|oferta exclusiva|descuento|% off|gana(do|dor)|premio|lottery|bitcoin|crypto|inversi[oó]n garantizada|haz clic aqu[ií]|click here|verify your account|verifica tu cuenta|password|contraseña|factura pendiente|security alert|alerta de seguridad|sign-?in|webinar|black friday)/i;
const TOPIC_SIGNALS = [
  /arrels/i,
  /\b(servicio|servei|centro|centre|sede|local|espacio|espai|entidad|entitat|sitio|lugar|lloc)\b/i,
  /\b(horario|horari|abre|abrimos|obre|cierra|cerrado|tancat|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|mañanas|tardes|\d{1,2}(:\d{2})?\s*h)\b/i,
  /\b(direcci[oó]n|adre[cç]a|c\/|calle|carrer|avda|av\.|avinguda|passeig|pla[cç]a|coordenadas)\b/i,
  /\b(ducha|dutxa|comedor|menjador|desayuno|esmorzar|comida|cena|ropero|consigna|acogida|acollida|albergue|sin hogar|sinhogar|sense llar|personas en la calle|gente en la calle)\b/i,
  /\b(nuevo|nueva|nou|nova|ha abierto|hemos abierto|apertura|cambio|canvi)\b/i,
];

function classifyEmail(msg, parsedSender, body = "") {
  if (ALLOWED_SENDERS.has(parsedSender.email)) return { forward: true, reason: "trusted sender" };
  const text = `${msg.subject || ""}\n${body}`;
  if (BLOCKED_SENDER.test(parsedSender.email)) return { forward: false, reason: "automated sender" };
  if (SPAM_CONTENT.test(text)) return { forward: false, reason: "spam/marketing content" };
  const signals = TOPIC_SIGNALS.filter((re) => re.test(text)).length;
  if (signals >= 3) return { forward: true, reason: `relevant (${signals} topic signals)` };
  return { forward: false, reason: `not a resource update (${signals} topic signals)` };
}

function shouldForward(msg, parsedSender) {
  // Cheap pre-check on headers only; full check runs after fetching the body.
  if (ALLOWED_SENDERS.has(parsedSender.email)) return true;
  if (BLOCKED_SENDER.test(parsedSender.email)) return false;
  return true;
}

async function forwardToIntake(msg, parsedSender) {
  const rawBody = await fetchMailBody(msg.account, msg.id);
  const cleanBody = cleanEmailBody(rawBody);
  const subject = (msg.subject || "").trim();
  const verdict = classifyEmail(msg, parsedSender, cleanBody);
  if (!verdict.forward) {
    console.log(`[FILTERED] ${parsedSender.email} | "${subject}" -> ${verdict.reason} (not sent to dashboard)`);
    return;
  }
  console.log(`[PASS] ${parsedSender.email} | ${verdict.reason}`);
  const rawContent = subject
    ? cleanBody
      ? `${subject}\n\n${cleanBody}`
      : subject
    : cleanBody;

  const payload = {
    channel: "email",
    senderName: parsedSender.name,
    senderHandle: parsedSender.email,
    rawContent,
  };

  if (DRY_RUN) {
    console.log(`[DRY-RUN] Would POST to ${TARGET_URL}:`, JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch(TARGET_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`[ERROR] POST ${TARGET_URL} returned ${res.status}: ${text}`);
    return;
  }
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  const intake = json.intake || {};
  console.log(
    `[FORWARDED] ${parsedSender.email} | "${subject}" -> intake=${intake.id || "ok"} | matched=${
      intake.matchedResourceName || "unmatched"
    } | importance=${intake.importance || "?"}`
  );
}

async function main() {
  console.log("=======================================================");
  console.log(" Arrels Live Email -> /api/intake Bridge (Apple Mail)");
  console.log("=======================================================");
  console.log(`Target URL : ${TARGET_URL}`);
  console.log(`Mode       : ${DRY_RUN ? "DRY-RUN (no POST)" : "LIVE"}`);
  console.log(`Poll every : ${POLL_MS}ms (Mail.checkForNewMail every ${POLL_MS * 2}ms)`);
  console.log(`Senders    : ${[...ALLOWED_SENDERS].join(", ")} (always pass)`);
  console.log(`Others     : spam filter + must look like a resource update`);
  console.log("-------------------------------------------------------");

  if (args.includes("--self-test")) {
    const samples = [
      ["promo@tienda-shop.com", "Black Friday: 50% off", "Haz clic aquí para tu descuento exclusivo"],
      ["no-reply@accounts.google.com", "Security alert", "New sign-in to your account"],
      ["amiga@gmail.com", "Cena el sábado?", "Quedamos el sábado para cenar?"],
      ["entidad.nueva@gmail.com", "Nuevo servicio de duchas", "Hemos abierto un centro nuevo en c/ Tallers 12. Horario: lunes a viernes 9h a 13h."],
      ["contact-01@example.org", "Hola", "Te paso info"],
    ];
    for (const [email, subject, body] of samples) {
      const v = classifyEmail({ subject }, { email, name: email }, body);
      console.log(`${v.forward ? "PASS    " : "FILTERED"} | ${email.padEnd(30)} | ${subject.padEnd(28)} | ${v.reason}`);
    }
    process.exit(0);
  }

  const seen = new Set();
  let initial = [];
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      initial = await fetchRecentMail(false);
      break;
    } catch (err) {
      console.log(`[WAIT] Mail.app busy (first Gmail sync?) — retry ${attempt}/5`);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  const accountsSeen = new Set();
  for (const m of initial) {
    seen.add(m.messageId || `${m.account}:${m.id}`);
    accountsSeen.add(m.account);
  }
  console.log(
    `[READY] Seeded ${seen.size} existing messages across [${[...accountsSeen].join(", ")}]. Waiting for NEW emails...`
  );

  let tick = 0;
  let polling = false;
  setInterval(async () => {
    if (polling) return;
    polling = true;
    tick += 1;
    try {
      const checkNew = tick % 2 === 0;
      const msgs = await fetchRecentMail(checkNew);
      // Newly added mail account (e.g. Gmail added mid-session): seed its existing mail silently.
      const newAccounts = new Set(msgs.map((m) => m.account).filter((a) => !accountsSeen.has(a)));
      for (const acc of newAccounts) {
        for (const m of msgs.filter((x) => x.account === acc)) seen.add(m.messageId || `${m.account}:${m.id}`);
        accountsSeen.add(acc);
        console.log(`[READY] New mail account detected: ${acc} — now watching it for new emails.`);
      }
      for (const m of msgs) {
        const key = m.messageId || `${m.account}:${m.id}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const parsed = parseSender(m.sender);
        if (!shouldForward(m, parsed)) {
          console.log(`[SKIP] Unrelated email from ${parsed.email} | "${m.subject}"`);
          continue;
        }
        console.log(`[MATCH] New email from ${parsed.email} (${m.account}) | "${m.subject}"`);
        try {
          await forwardToIntake(m, parsed);
        } catch (err) {
          seen.delete(key); // retry on next poll instead of losing the email
          console.error(`[RETRY] Could not reach dashboard (${err instanceof Error ? err.message : err}) — will retry`);
        }
      }
    } catch (err) {
      console.error("[POLL ERROR]", err instanceof Error ? err.message : String(err));
    } finally {
      polling = false;
    }
  }, POLL_MS);
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exit(1);
});
