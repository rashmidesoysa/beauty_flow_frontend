/** Client-side validation mirrors the server rules so users get instant feedback. */

/** YYYY-MM-DD in the user's local time zone (toISOString would give the UTC date). */
export const localIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayIso = () => localIso();

const PHONE = /^\+?[0-9 ]{9,15}$/;

export function validateShipping(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Full name is required.";
  if (!PHONE.test(form.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!form.address.trim()) errors.address = "Delivery address is required.";
  if (!form.city.trim()) errors.city = "City is required.";
  return errors;
}

export function validateGrn(header, lines, itemsById) {
  const errors = {};
  if (!header.supplier_id) errors.supplier_id = "Choose a supplier.";
  if (!header.received_date) errors.received_date = "Received date is required.";
  else if (header.received_date > todayIso()) errors.received_date = "Received date cannot be in the future.";
  const seen = new Set();
  lines.forEach((l, i) => {
    const p = `items.${i}.`;
    if (!l.item_id) errors[`${p}item_id`] = "Choose an item.";
    else if (seen.has(l.item_id)) errors[`${p}item_id`] = "This item is already on another line.";
    seen.add(l.item_id);
    if (!l.batch_number.trim()) errors[`${p}batch_number`] = "Batch no. required.";
    const rec = Number(l.qty_received);
    const rej = Number(l.qty_rejected || 0);
    if (!Number.isInteger(rec) || rec < 1) errors[`${p}qty_received`] = "At least 1.";
    if (!Number.isInteger(rej) || rej < 0 || rej > rec) errors[`${p}qty_rejected`] = "0 to received qty.";
    if (l.unit_cost === "" || Number(l.unit_cost) < 0) errors[`${p}unit_cost`] = "Enter unit cost.";
    const item = itemsById[l.item_id];
    if (item?.track_expiry && !l.expiry_date) errors[`${p}expiry_date`] = "Expiry required.";
    if (l.expiry_date && l.expiry_date <= todayIso()) errors[`${p}expiry_date`] = "Must be in the future.";
  });
  return errors;
}
