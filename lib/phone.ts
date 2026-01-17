export function getDigitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function limitDigits(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

export function formatUsPhoneFromDigits(digits: string): string {
  const d = getDigitsOnly(digits);
  const a = d.slice(0, 3);
  const b = d.slice(3, 6);
  const c = d.slice(6, 10);

  if (d.length <= 3) return a;
  if (d.length <= 6) return `${a}-${b}`;
  return `${a}-${b}-${c}`;
}
