export function isAdmin(user, adminEmail) {
  const expected = adminEmail?.trim().toLowerCase();
  return Boolean(expected && user?.emailVerified === true && user?.email?.toLowerCase() === expected);
}
export function role(user, shop, adminEmail) {
  return isAdmin(user, adminEmail) ? 'admin' : shop?.status === 'approved' ? 'shop_owner' : 'customer';
}
export function nextStatus(before, action) {
  const map = {
    pending: { approve: 'approved', reject: 'rejected' },
    approved: { suspend: 'suspended' },
    suspended: { restore: 'approved' },
  };
  return Object.hasOwn(map, before) && Object.hasOwn(map[before], action) ? map[before][action] : null;
}
export function applicationFields(data) {
  const value = (key) => typeof data.get(key) === 'string' ? data.get(key).trim() : '';
  const shop = value('shop');
  const location = value('location');
  const phone = value('phone').replace(/[() -]/g, '');
  const email = value('email').toLowerCase();
  if (shop.length < 2 || shop.length > 120 || location.length < 8 || location.length > 500 ||
      !/^\+?[0-9]{10,15}$/.test(phone) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Check the shop name, complete address, phone and email.');
  }
  return { shop, location, phone, email };
}
