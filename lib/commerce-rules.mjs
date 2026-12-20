export const validId = (v) => /^[1-9][0-9]{0,14}$/.test(v);
export const field = (form, key) => typeof form.get(key) === 'string' ? form.get(key).trim() : '';
export const money = (paise) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);
export const pinPattern = /^[1-9][0-9]{5}$/;
export function delivery(pin, env = process.env) {
  if (!pinPattern.test(pin) || !env.DELIVERY_PINS?.split(',').some(v=>v.trim()===pin)) return null;
  const raw = env.DELIVERY_FEE_PAISE;
  return /^[0-9]{1,7}$/.test(raw ?? '') ? Number(raw) : null;
}
export function toPaise(rupees) {
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(rupees)) return null;
  const [major,minor=''] = rupees.split('.');
  const p = Number(major)*100 + Number(minor.padEnd(2,'0'));
  return p >= 100 && p <= 10000000 ? p : null;
}
export function orderChange(status, payment, action, actor, withinReturnWindow) {
  if (actor === 'seller') {
    if (status === 'placed' && action === 'confirm') return {status:'confirmed',payment};
    if (status === 'confirmed' && action === 'ship') return {status:'shipped',payment};
    if (status === 'shipped' && action === 'deliver') return {status:'delivered',payment:'collected'};
    if (status === 'return_requested' && action === 'receive_return') return {status:'return_received',payment:'refund_due'};
    if (status === 'return_received' && payment === 'refund_due' && action === 'record_refund') return {status,payment:'refunded'};
  }
  if (['seller','customer'].includes(actor) && ['placed','confirmed'].includes(status) && action === 'cancel') return {status:'cancelled',payment:'void'};
  if (actor === 'customer' && status === 'delivered' && withinReturnWindow && action === 'request_return') return {status:'return_requested',payment};
  return null;
}
export function returnOpen(deliveredAt, days, now = Date.now()) {
  return Boolean(deliveredAt && /^[1-9][0-9]?$/.test(days ?? '') && now - new Date(deliveredAt).getTime() <= Number(days)*86400000);
}
