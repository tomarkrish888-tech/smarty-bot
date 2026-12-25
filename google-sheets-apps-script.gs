/**
 * SMARTY — FREE Google Sheets CRM (Client details EK JAGAH)
 * ============================================================
 * Kaise lagana hai (5 minute, FREE):
 * 1. sheets.google.com par nayi Sheet banao — naam: "SMARTY CRM"
 * 2. Sheet mein 2 tab banao: "Orders" aur "Payments"
 * 3. Extensions → Apps Script → purana code delete karke ye code paste karo
 * 4. Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone
 * 5. Web App URL copy karo → Render par GOOGLE_SHEETS_WEBHOOK_URL mein paste karo
 *
 * Bas! Ab har order/payment auto Sheet mein save hoga — FREE!
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (data.type === 'order') {
      var sh = ss.getSheetByName('Orders') || ss.insertSheet('Orders');
      if (sh.getLastRow() === 0) {
        sh.appendRow(['Date', 'Order ID', 'Name', 'Phone', 'Service', 'Qty', 'Total ₹', '50% Advance ₹', 'Status', 'Channel']);
      }
      sh.appendRow([
        new Date(data.date || new Date()),
        data.orderId || '',
        data.name || '',
        data.phone || '',
        data.service || '',
        data.qty || 1,
        data.total || 0,
        data.advance || 0,
        data.status || 'pending',
        data.channel || 'telegram'
      ]);
    }

    if (data.type === 'payment') {
      var ph = ss.getSheetByName('Payments') || ss.insertSheet('Payments');
      if (ph.getLastRow() === 0) {
        ph.appendRow(['Date', 'Order ID', 'Amount ₹', 'Status']);
      }
      ph.appendRow([new Date(data.date || new Date()), data.orderId || '', data.amount || 0, data.status || 'paid']);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Test karne ke liye: browser mein Web App URL kholo — "SMARTY CRM Ready" dikhega
function doGet() {
  return ContentService.createTextOutput('SMARTY CRM Ready ✅ — Orders aur Payments auto save honge!');
}
