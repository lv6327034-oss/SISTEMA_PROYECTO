export function descriptiva(xs: number[]) {
  const n = xs.length;
  if (!n) return { n, media: null, mediana: null, de: null, min: null, max: null };
  const s = [...xs].sort((a, b) => a - b);
  const media = xs.reduce((a, b) => a + b, 0) / n;
  const mediana = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  const de = n > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - media) ** 2, 0) / (n - 1)) : 0;
  return { n, media, mediana, de, min: s[0], max: s[n - 1] };
}
