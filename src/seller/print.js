// The order slip, the same as the seller app prints (src/utils/receipt.js in the app):
// only what the kitchen needs, no buyer name, phone or address. Printed with the browser's
// print window, so any printer on the computer works (USB, WiFi or a normal printer).
import qrcode from 'qrcode-generator';
import { shortOrderNo, comboOf, comboLine, customisationRows } from './orderText';

const rs = (n) => `₹${Number(n || 0).toFixed(2)}`;
const two = (n) => String(n).padStart(2, '0');
const stamp = (d) => {
  const h = d.getHours();
  return `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()} ${two(h % 12 || 12)}:${two(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
};
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function paymentLine(o) {
  if (o.payment_mode === 'cod') return 'CASH ON DELIVERY';
  return o.payment_status === 'paid' ? 'PAID ONLINE' : 'PAYMENT PENDING';
}

function qrSvg(value) {
  const qr = qrcode(0, 'M');
  qr.addData(String(value));
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

export const PAPERS = { 58: 'Thermal 58 mm', 80: 'Thermal 80 mm', a4: 'Normal paper (A4)' };

export function slipHtml(o, { reprint = false, paper = '80' } = {}) {
  const items = o.items || [];
  const count = items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
  const width = paper === '58' ? '48mm' : paper === '80' ? '72mm' : '90mm';
  const page = paper === 'a4' ? 'A4' : `${paper}mm auto`;
  const rows = items.map((i) => `
    <div class="row big"><span>${esc(i.product_name || i.name)}</span><b>${esc(i.quantity)}</b></div>
    ${comboOf(i).map((c) => `<div class="sub">${esc(comboLine(c))}</div>`).join('')}
    ${customisationRows(i.customisation).map((r) => `<div class="sub">+ ${esc(r)}</div>`).join('')}`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Order #${esc(shortOrderNo(o))}</title><style>
    @page { size: ${page}; margin: ${paper === 'a4' ? '12mm' : '2mm'}; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, 'Noto Sans Telugu', sans-serif; color: #000; }
    .slip { width: ${width}; font-size: ${paper === '58' ? '11px' : '13px'}; line-height: 1.35; }
    .c { text-align: center; } .b { font-weight: 700; }
    .brand { font-size: 1.4em; font-weight: 700; text-align: center; }
    .no { font-size: 2.2em; font-weight: 800; text-align: center; margin: 2px 0; }
    .line { border-top: 1px dashed #000; margin: 5px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; }
    .row span { flex: 1; word-break: break-word; }
    .big { font-size: 1.2em; font-weight: 700; margin-top: 3px; }
    .sub { padding-left: 10px; }
    .box { border: 2px solid #000; padding: 4px; font-weight: 700; margin: 4px 0; }
    .qr { width: 60%; margin: 4px auto; } .qr svg { width: 100%; height: auto; display: block; }
  </style></head><body><div class="slip">
    <div class="brand">UNIVERIN</div>
    <div class="c b">${esc(o.shop_name)}</div>
    <div class="line"></div>
    ${reprint ? '<div class="box c" style="font-size:1.3em">REPRINT</div>' : ''}
    <div class="no">ORDER #${esc(shortOrderNo(o))}</div>
    <div class="c">${esc(o.order_number)}</div>
    <div class="c">${esc(stamp(new Date(o.created_at || Date.now())))}</div>
    <div class="c b">DELIVERY</div>
    <div class="line"></div>
    <div class="row b"><span>ITEM</span><b>QTY</b></div>
    ${rows}
    <div class="line"></div>
    <div class="row"><span>Total items</span><b>${count}</b></div>
    ${o.instructions ? `<div class="box">NOTE: ${esc(o.instructions)}</div>` : ''}
    <div class="line"></div>
    ${o.subtotal != null ? `<div class="row"><span>Food total</span><span style="flex:0;white-space:nowrap">${rs(o.subtotal)}</span></div>` : ''}
    <div class="row b"><span>Order total</span><span style="flex:0;white-space:nowrap">${rs(o.total_amount)}</span></div>
    <div class="b" style="font-size:1.15em">${paymentLine(o)}</div>
    <div class="line"></div>
    ${o.pickup_qr ? `<div class="qr">${qrSvg(o.pickup_qr)}</div>
      <div class="c b" style="font-size:1.3em">Pickup code: ${esc(o.pickup_code)}</div><div class="line"></div>` : ''}
    <div class="c">Thank you • Univerin</div>
  </div></body></html>`;
}

// Prints in a hidden frame, so the seller stays on the orders page.
export function printSlip(order, options) {
  return printHtml(slipHtml(order, options));
}

export function printHtml(html) {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(frame);
    const done = () => { setTimeout(() => frame.remove(), 1000); resolve(); };
    const doc = frame.contentDocument;
    doc.open(); doc.write(html); doc.close();
    setTimeout(() => {
      try {
        frame.contentWindow.addEventListener('afterprint', done, { once: true });
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch { /* the browser blocked it */ }
      setTimeout(done, 60000);
    }, 150);
  });
}

export function testOrder() {
  return {
    shop_name: 'Your shop', order_number: 'UNI-000000-TEST1', created_at: new Date().toISOString(),
    items: [{ product_name: 'Chicken Biryani', quantity: 2, customisation: [{ group: 'Spice', value: 'Extra spicy' }] },
      { product_name: 'చికెన్ బిర్యానీ', quantity: 1 }],
    instructions: 'Test print. Both sides of this box should be visible.',
    subtotal: 1234.5, total_amount: 1234.5, payment_mode: 'online', payment_status: 'paid',
    pickup_qr: 'TEST', pickup_code: '1234',
  };
}
