'use strict';

/**
 * SMARTY Agency (by Krishna) — 100% FREE Live Bot Server
 * Telegram (@smarty_krish_bot) + WhatsApp Cloud API + Gemini FREE AI + Google Sheets CRM
 * Port 3002 default (Port 3000 = AgentFlow Studio, Port 3001 = Royal Fashion Hub)
 *
 * FREE ENV VARS (Render par paste karo):
 *   TELEGRAM_BOT_TOKEN      = @BotFather se token (FREE)
 *   OWNER_TELEGRAM_ID       = apna Telegram ID (alert ke liye)
 *   GEMINI_API_KEY          = aistudio.google.com se FREE key (bina card!)
 *   GOOGLE_SHEETS_WEBHOOK_URL = Apps Script webhook (client details ek jagah)
 * OPTIONAL (paid, baad mein):
 *   WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, OPENAI_API_KEY
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3002);
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const OWNER_TG_ID = process.env.OWNER_TELEGRAM_ID || '';
const WA_TOKEN = process.env.WHATSAPP_TOKEN || '';
const WA_PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
const WA_VERIFY = process.env.WHATSAPP_VERIFY_TOKEN || 'smarty-agency-verify';
const OWNER_WA = process.env.OWNER_WHATSAPP || '';
const OPENAI_KEY = process.env.OPENAI_API_KEY || '';
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const SHEETS_URL = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';

const CONFIG_PATH = path.join(__dirname, 'config.json');
const DEMO_HTML = path.join(__dirname, 'smarty-demo.html');
const ORDERS_FILE = path.join(__dirname, 'orders.json');
const CLIENTS_FILE = path.join(__dirname, 'clients.json');
const ALERTS_FILE = path.join(__dirname, 'alerts.json');

const loadCfg = () => JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const loadJson = (f, fb) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fb; } };
const saveJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2), 'utf8');
const loadOrders = () => loadJson(ORDERS_FILE, []);
const saveOrders = (l) => saveJson(ORDERS_FILE, l);
const loadClients = () => loadJson(CLIENTS_FILE, []);
const saveClients = (l) => saveJson(CLIENTS_FILE, l);
const loadAlerts = () => loadJson(ALERTS_FILE, []);
const saveAlerts = (l) => saveJson(ALERTS_FILE, l.slice(0, 100));

function addAlert(title, msg) {
  const alerts = loadAlerts();
  alerts.unshift({ id: 'A' + Date.now(), title, msg, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
  saveAlerts(alerts);
}

// Client details EK JAGAH save karo (phone se dedupe)
function saveClient(name, phone, channel) {
  if (!phone) return null;
  const clients = loadClients();
  let c = clients.find((x) => x.phone === phone);
  if (!c) {
    c = { id: 'C' + Date.now().toString(36).toUpperCase(), name: name || 'New Client', phone, channel: channel || 'telegram', orders: 0, firstSeen: new Date().toISOString() };
    clients.unshift(c);
  }
  if (name && c.name === 'New Client') c.name = name;
  c.lastSeen = new Date().toISOString();
  saveClients(clients);
  return c;
}

// Google Sheets mein auto row bhejo (FREE CRM — saari detail ek jagah)
async function pushToSheets(row) {
  if (!SHEETS_URL) return;
  try {
    await fetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row)
    });
  } catch {}
}

function matchService(text, services) {
  const s = String(text || '').toLowerCase();
  const pairs = [];
  for (const svc of services) for (const k of svc.keywords || []) pairs.push([k.toLowerCase(), svc]);
  pairs.sort((a, b) => b[0].length - a[0].length);
  for (const [k, svc] of pairs) if (s.includes(k)) return svc;
  return null;
}

function extractName(text) {
  const m = String(text).match(/(?:naam|name|main|i am)\s*[:=-]?\s*([A-Za-z]+(?:\s+[A-Za-z]+)?)/i);
  if (!m) return '';
  return m[1].split(/\s+/).filter((w) => !/^(hai|phone|order|se|ka|ki|ke)$/i.test(w)).slice(0, 2)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

async function sendTelegram(chatId, text) {
  if (!TG_TOKEN) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: String(text).replace(/[*_`~]/g, '') })
    });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) console.log('[TG SEND FAIL]', JSON.stringify(j).slice(0, 300));
  } catch (e) { console.log('[TG SEND ERR]', e.message); }
}

async function sendWhatsApp(to, text) {
  if (!WA_TOKEN || !WA_PHONE_ID) return console.log(`[SIM WA -> ${to}]:\n${text}`);
  await fetch(`https://graph.facebook.com/v21.0/${WA_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${WA_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } })
  }).catch(() => {});
}

// FREE AI: Google Gemini (bina card, free tier)
async function askGemini(text, cfg) {
  if (!GEMINI_KEY) return null;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `You are SMARTY's AI Assistant (founded by Krishna, WhatsApp ${cfg.whatsapp}, UPI ${cfg.upiId}, Telegram ${cfg.telegramBot}). Services: ${JSON.stringify(cfg.services)}. Rule: 50% advance before start, 50% on delivery. Reply briefly in Hinglish/English, max 4 lines.` }] },
        contents: [{ parts: [{ text }] }]
      })
    });
    const j = await r.json();
    const out = j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return out || null;
  } catch { return null; }
}

async function askOpenAI(text, cfg) {
  if (!OPENAI_KEY) return null;
  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: `You are SMARTY's AI Assistant (founded by Krishna, WhatsApp ${cfg.whatsapp}, UPI ${cfg.upiId}, Telegram ${cfg.telegramBot}). Services: ${JSON.stringify(cfg.services)}. Rule: 50% advance before start, 50% on delivery. Reply briefly in Hinglish/English.` },
          { role: 'user', content: text }
        ]
      })
    });
    const j = await r.json();
    return j?.choices?.[0]?.message?.content?.trim() || null;
  } catch { return null; }
}

async function handleMessage(text, meta = {}) {
  const cfg = loadCfg();
  const orders = loadOrders();
  const lower = String(text || '').toLowerCase();
  const phone = (String(text).match(/([6-9]\d{9})/) || [])[1] || '';
  const name = extractName(text);
  const channel = meta.channel || 'telegram';

  // Har message se client save karo (ek jagah detail)
  if (phone) saveClient(name, phone, channel);

  // Owner command: PAID SMT-XXXX
  const paidMatch = String(text).match(/^PAID\s+(SMT-[A-Z0-9]+)/i);
  if (paidMatch) {
    const o = orders.find((x) => x.id === paidMatch[1].toUpperCase());
    if (o) {
      o.status = 'paid'; saveOrders(orders);
      addAlert(`💰 Payment Received: ${o.id}`, `Advance ₹${o.advance} paid. Kaam start karo!`);
      await pushToSheets({ type: 'payment', orderId: o.id, amount: o.advance, status: 'paid', date: new Date().toISOString() });
      return `✅ ${o.id} marked PAID (Advance ₹${o.advance}).`;
    }
  }

  // Report Agent
  if (/(report|hisaab|hisab|aaj ka|revenue)/.test(lower)) {
    const clients = loadClients();
    const tot = orders.reduce((s, o) => s + (o.total || 0), 0);
    const advPaid = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + (o.advance || 0), 0);
    const advPend = orders.filter((o) => o.status !== 'paid').reduce((s, o) => s + (o.advance || 0), 0);
    return `📊 *SMARTY — Aaj ka Hisaab*\nClients: ${clients.length}\nOrders: ${orders.length}\nProject Value: ₹${tot}\nAdvance Received: ₹${advPaid}\nAdvance Pending: ₹${advPend}`;
  }

  // Order Agent
  const svc = matchService(text, cfg.services);
  if (/(order|book|banwana|banwani)/.test(lower) && svc && phone) {
    const qty = Number((String(text).match(/\b(\d{1,2})\s*(?:pc|reel|thumb|logo|poster|site|bot|video)?\b/i) || [])[1] || 1);
    const total = svc.price * qty;
    const advance = Math.ceil((total * (cfg.advancePercent || 50)) / 100);
    const ord = { id: `SMT-${Date.now().toString(36).toUpperCase().slice(-4)}`, name: name || 'Client', service: svc.name, qty, total, advance, phone, status: 'pending', channel, createdAt: new Date().toISOString() };
    orders.unshift(ord);
    saveOrders(orders);
    const client = saveClient(name, phone, channel);
    if (client) { client.orders = (client.orders || 0) + 1; saveClients(loadClients().map((c) => c.phone === phone ? client : c)); }
    addAlert(`📦 Naya Order: ${ord.id}`, `${ord.name} (${phone}) — ${svc.name} × ${qty} · Total ₹${total} (50% Adv ₹${advance})`);
    // Google Sheets mein auto entry (FREE CRM)
    await pushToSheets({ type: 'order', orderId: ord.id, name: ord.name, phone, service: svc.name, qty, total, advance, status: 'pending', channel, date: new Date().toISOString() });
    const alertText = `📦 Naya SMARTY Order: ${ord.id}\n${ord.name} (${phone})\n${svc.name} x${qty} = ₹${total}\n50% Advance: ₹${advance}\nConfirm: PAID ${ord.id}`;
    if (OWNER_TG_ID) await sendTelegram(OWNER_TG_ID, alertText);
    if (OWNER_WA) await sendWhatsApp(OWNER_WA, alertText);
    const upi = `upi://pay?pa=${encodeURIComponent(cfg.upiId)}&pn=SMARTY&am=${advance.toFixed(2)}&cu=INR&tn=${ord.id}`;
    return `✅ *Order Confirm: ${ord.id}*\nService: ${svc.name} × ${qty}\nTotal: ₹${total}\n*50% Advance (start karne ke liye): ₹${advance}*\n\nUPI Pay: ${upi}\nUPI ID: \`${cfg.upiId}\`\n\nPay karke screenshot/UTR bhej dein!`;
  }

  // Support Agent
  if (/(50%|advance|rule|process|delivery|revision|quality)/.test(lower)) {
    return `ℹ️ *SMARTY Process:*\n1. Baat karke requirement confirm\n2. Written price (no hidden charges)\n3. *50% Advance* ke baad kaam start\n4. Preview + 100% quality check\n5. Baki 50% final delivery par\n\nWhatsApp: ${cfg.whatsapp} | Bot: ${cfg.telegramBot}`;
  }
  if (/(promo|pages|ragnor|network|followers)/.test(lower)) {
    const pages = cfg.promoNetwork.map((p) => `${p.handle} (${p.followers})`).join(', ');
    return `📣 *SMARTY 4.5L+ Instagram Network:*\n${pages}\nStarting ₹1,999 (Pehle 2 promotions FREE offer!). Book: ${cfg.whatsappUrl}`;
  }

  // Content Agent
  if (/(script|srt|subtitle)/.test(lower)) {
    return `🎬 *SMARTY Quick Reel Script:*\n[HOOK] Chhote business ke liye website ya AI bot chahiye bina bade budget ke?\n[BODY] SMARTY mein AI se 10x tez kaam hota hai — Website ₹4,999, AI Bot ₹2,999, 10 Reels ₹1,999!\n[CTA] WhatsApp karo ${cfg.whatsapp} par!\n\n*(Full timed .SRT download smarty-demo.html mein milega!)*`;
  }

  // FREE AI first (Gemini), phir paid OpenAI (optional)
  const aiReply = (await askGemini(text, cfg)) || (await askOpenAI(text, cfg));
  if (aiReply) return aiReply;

  if (svc) {
    const adv = Math.ceil((svc.price * 50) / 100);
    return `👋 *${svc.name}* — *₹${svc.price}* / ${svc.unit}\nDelivery: ${svc.delivery}\n50% Advance: *₹${adv}* (baki delivery par)\n\nOrder karne ke liye bhejein: *"1 ${svc.id} order, naam, 10-digit phone"*`;
  }
  const top = cfg.services.slice(0, 7).map((s) => `• ${s.name} — ₹${s.price}`).join('\n');
  return `👋 Namaste! *SMARTY ⚡* (by Krishna) mein swagat hai!\n\n${top}\n\n*(Total 14 services — WhatsApp: ${cfg.whatsapp} | YouTube: @Smart_Gyan-officially)*`;
}

// Telegram Polling (webhook/HTTPS ki zaroorat nahi — FREE mein kaam karega!)
let tgOffset = 0;
async function pollTelegram() {
  if (!TG_TOKEN) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/getUpdates?offset=${tgOffset}&timeout=20`);
    const j = await r.json();
    for (const u of j.result || []) {
      tgOffset = u.update_id + 1;
      const m = u.message;
      console.log('[TG UPDATE]', m?.chat?.id, JSON.stringify(m?.text || m?.voice ? '(voice/non-text)' : '').slice(0, 80));
      if (m?.text && m.chat?.id) {
        try {
          const reply = await handleMessage(m.text, { channel: 'telegram', chatId: m.chat.id });
          await sendTelegram(m.chat.id, reply);
          console.log('[TG REPLIED OK]', m.chat.id);
        } catch (e) { console.log('[TG HANDLE ERR]', e.message); }
      }
    }
  } catch (e) { console.log('[TG POLL ERR]', e.message); }
  setTimeout(pollTelegram, 1000);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, agency: 'SMARTY', free: true, telegram: !!TG_TOKEN, gemini: !!GEMINI_KEY, sheets: !!SHEETS_URL }));
  }
  // Ek jagah saari detail: Orders + Clients + Alerts (Owner Dashboard ke liye)
  if (url.pathname === '/api/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ orders: loadOrders(), clients: loadClients(), alerts: loadAlerts() }));
  }
  if (url.pathname === '/api/orders') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(loadOrders()));
  }
  if (url.pathname === '/api/clients') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(loadClients()));
  }
  if (url.pathname === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(DEMO_HTML).pipe(res);
  }
  if (url.pathname === '/webhook/whatsapp' && req.method === 'GET') {
    if (url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === WA_VERIFY) {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(url.searchParams.get('hub.challenge') || '');
    }
    res.writeHead(403); return res.end('Forbidden');
  }
  if (url.pathname === '/webhook/whatsapp' && req.method === 'POST') {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        const msg = body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
        if (msg?.from && msg.text?.body) {
          const reply = await handleMessage(msg.text.body, { channel: 'whatsapp', from: msg.from });
          await sendWhatsApp(msg.from, reply);
        }
      } catch {}
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('{"ok":true}');
    });
    return;
  }
  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SMARTY FREE Bot Server running on http://0.0.0.0:${PORT}`);
  console.log(`Telegram: ${TG_TOKEN ? 'ON (@smarty_krish_bot)' : 'OFF (TELEGRAM_BOT_TOKEN lagao)'}`);
  console.log(`Gemini FREE AI: ${GEMINI_KEY ? 'ON' : 'OFF (GEMINI_API_KEY lagao)'}`);
  console.log(`Google Sheets CRM: ${SHEETS_URL ? 'ON' : 'OFF (GOOGLE_SHEETS_WEBHOOK_URL lagao)'}`);
  if (TG_TOKEN) pollTelegram();
});
