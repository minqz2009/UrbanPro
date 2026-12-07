export function formatAustralianPhone(phone: string) {
  const compact = phone.trim().replace(/[\s().-]/g, '');
  const local = compact.replace(/^\+61(?=\d{9}$)/, '0');
  if (/^04\d{8}$/.test(local)) return local.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
  if (/^0[2378]\d{8}$/.test(local)) return local.replace(/^(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3');
  return phone.trim();
}
