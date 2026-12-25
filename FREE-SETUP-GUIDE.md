# 🆓 SMARTY Bot — 100% FREE Setup Guide (Sab Apne Aap Chalega!)
### Krishna ke liye step-by-step — ₹0/month mein live!

> **Tumhe sirf 4 cheezein connect karni hain (FREE):**
> 1. **Telegram Bot** (@smarty_krish_bot) — customer message
> 2. **Gemini FREE AI** — bot ka dimaag (bina card!)
> 3. **Google Sheets** — client ki saari detail EK JAGAH (FREE CRM)
> 4. **Render FREE Hosting** — server 24×7 online (FREE)
>
> Uske baad sab **apne aap** chalega: auto jawab → auto order → auto UPI QR → auto Sheet entry → auto Telegram alert → auto hisaab!

---

## 📌 Sab Apne Aap Kaise Chalega? (Flow)

```
Client Telegram par likhta hai: "Website order, naam Aman, 9876543210"
        ↓ (2 second)
Bot auto jawab: "Order Confirm SMT-XXXX, Total ₹4,999, 50% Advance ₹2,500 + UPI QR"
        ↓ (auto)
Google Sheet mein row save: Aman | 9876543210 | Website | ₹4,999 | Pending
        ↓ (auto)
Tumhe Telegram alert: "📦 Naya Order SMT-XXXX — Aman — ₹2,500 advance pending"
        ↓
Client UTR bhejta hai → Tum likho: "PAID SMT-XXXX" → Bot: "✅ Paid! Kaam start!"
        ↓ (auto)
Sheet mein Payment entry + Dashboard mein "Aaj ka Hisaab" update
```

**Tumhe sirf 2 kaam karne hain:** (1) UTR check karke `PAID` likhna, (2) Kaam deliver karna. Baaki sab bot!

---

## STEP 1: Telegram Bot Token (2 minute, FREE)

1. Telegram kholo → search karo **@BotFather**
2. `/newbot` likho → naam: `SMARTY` → username: `smarty_krish_bot` (agar naam taken hai to `smarty_krish_bot2`)
3. BotFather token dega — **copy kar lo** (yeh `TELEGRAM_BOT_TOKEN` hai)
4. Apna Telegram ID nikalo: **@userinfobot** par `/start` karo → `Id` copy karo (yeh `OWNER_TELEGRAM_ID` hai)

## STEP 2: Gemini FREE AI Key (2 minute, FREE — bina card!)

1. **aistudio.google.com** kholo → Google login
2. **"Create API key"** dabao → key copy karo (yeh `GEMINI_API_KEY` hai)
3. **Billing account link MAT karo** — bina billing ke hi FREE tier milta hai!
4. Free models: `gemini-2.0-flash`, `gemini-2.5-flash` — kaafi hain SMARTY ke liye

## STEP 3: Google Sheets CRM — Client Detail EK JAGAH (5 minute, FREE)

1. **sheets.google.com** → nayi sheet → naam: `SMARTY CRM`
2. `google-sheets-apps-script.gs` file ka code copy karo
3. Sheet mein **Extensions → Apps Script** → purana code delete → ye code paste → Save
4. **Deploy → New deployment → Web app** → Execute as: **Me** → Access: **Anyone** → Deploy
5. **Web App URL** copy karo (yeh `GOOGLE_SHEETS_WEBHOOK_URL` hai)
6. Test: URL browser mein kholo → "SMARTY CRM Ready ✅" dikhna chahiye

**Ab har order auto Sheet mein jayega** — naam, phone, service, total, advance, status — sab ek jagah! 📊

## STEP 4: Render FREE Hosting (5 minute, FREE)

1. **render.com** → Sign up (Google se) → **New → Web Service**
2. GitHub repo connect karo (code push karo) YA **Manual Deploy** → `smarty-agency-agents` folder zip upload
3. **Build Command:** `npm install` (agar package.json hai) — nahi hai to khali chhodo
4. **Start Command:** `node server.js`
5. **Environment Variables** mein ye 4 paste karo:

| Key | Value (kahan se) |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Step 1 ka token |
| `OWNER_TELEGRAM_ID` | Step 1 ka ID |
| `GEMINI_API_KEY` | Step 2 ka key |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Step 3 ka URL |

6. **Create Web Service** → 2 minute wait → tumhara bot live! 🎉
7. URL milega: `https://smarty-bot.onrender.com` — browser mein kholo → demo dikhega

## STEP 5: Test Karo (1 minute)

1. Telegram mein **@smarty_krish_bot** kholo → `/start`
2. Likho: `Website order, mera naam Aman, phone 9876543210`
3. Bot jawab dega: Order ID + ₹2,500 advance + UPI QR ✅
4. Apne Telegram par alert aayega + Google Sheet mein row ✅
5. Likho: `PAID SMT-XXXX` → Bot: "✅ Paid!" + Sheet mein payment entry ✅
6. Likho: `Aaj ka hisaab` → poora report ✅

---

## 📊 Client Ki Detail EK JAGAH — 3 Jagah Same Data

| Jagah | Kya Dikhega | Kab Dekhoge |
|---|---|---|
| **Google Sheet** (FREE CRM) | Har order/payment row-wise | Kabhi bhi, mobile par bhi |
| **Owner Dashboard** (`/api/state`) | Orders + Clients + Alerts | Demo page ka "Krishna Hisaab" tab |
| **Telegram Alert** | Naya order turant | Order aate hi phone par |

## 💰 FREE vs PAID — Kab Paid Lena Hai?

| | FREE (Abhi) | PAID (Baad Mein, jab traffic badhe) |
|---|---|---|
| Telegram | ₹0 unlimited | ₹0 (hamesha FREE) |
| AI (Gemini) | ₹0 free tier | OpenAI ~₹300–₹700/mo |
| Hosting (Render) | ₹0 (15 min idle par slow) | ₹500/mo (always-on) |
| WhatsApp | — | 1,000 replies FREE, phir ₹0.115/msg |
| Google Sheets | ₹0 | ₹0 (hamesha FREE) |
| **Total** | **₹0/month** | **~₹1,000–₹2,000/month** |

> **Client ko bolo:** "Pehle FREE mein chalao, jab mahine mein 1,000+ order aane lagein tabhi paid par shift karenge."

## ⚠️ FREE Ki 2 Limits (Sach Batao Client Ko)

1. **Render FREE** 15 minute idle hone par so jata hai — pehla message 30 sec slow hota hai, phir fast. (Paid ₹500/mo mein kabhi nahi sota)
2. **Gemini FREE** din mein ~500–1,500 requests tak FREE hai — chhote business ke liye kaafi hai.

## 🔧 Agar Kuch Kaam Na Kare To?

| Problem | Fix |
|---|---|
| Bot jawab nahi de raha | Render logs dekho — token sahi paste kiya? |
| Sheet mein entry nahi | Apps Script Deploy "Anyone" access hai? URL sahi? |
| Alert nahi aaya | `OWNER_TELEGRAM_ID` sahi hai? Bot ko pehle `/start` kiya? |
| AI jawab nahi, sirf rate aa raha | `GEMINI_API_KEY` paste kiya? (Bina key ke bot sirf fixed rate batayega — woh bhi kaam karega!) |

---

**© 2026 SMARTY ⚡ — Krishna | WhatsApp: 9286839266 | Bot: @smarty_krish_bot | UPI: 8449404091-w6da@ibl**
*FREE Stack: Telegram ₹0 + Gemini ₹0 + Render ₹0 + Google Sheets ₹0 = ₹0/month. Sab apne aap chalega!*
