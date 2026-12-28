/**
 * Prueba de rangos con signo de Wilcoxon para muestras relacionadas
 * (aproximación normal con corrección por empates, sin corrección de continuidad,
 * igual que el valor "Z" asintótico que reporta SPSS).
 * Es una vista previa: la fuente oficial para la tesis sigue siendo SPSS.
 */
export type ResultadoWilcoxon = {
  n: number; // pares con diferencia distinta de cero
  empates: number; // pares con diferencia cero (excluidos)
  rangosNegativos: { n: number; suma: number; promedio: number };
  rangosPositivos: { n: number; suma: number; promedio: number };
  z: number | null;
  p: number | null;
};

/** Función de error (Abramowitz & Stegun 7.1.26, |error| < 1.5e-7). */
function erf(x: number): number {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-a * a);
  return s * y;
}

export const normalCdf = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

export function wilcoxon(pre: number[], post: number[]): ResultadoWilcoxon {
  if (pre.length !== post.length) throw new Error("Las muestras deben tener el mismo tamaño");

  const difs = post.map((v, i) => v - pre[i]);
  const noCero = difs.filter((d) => d !== 0);
  const empates = difs.length - noCero.length;
  const n = noCero.length;

  // Rangos de |d| con promedio en empates
  const orden = noCero
    .map((d, i) => ({ abs: Math.abs(d), signo: Math.sign(d), i }))
    .sort((a, b) => a.abs - b.abs);
  const rangos = new Array<number>(n);
  let tieTerm = 0;
  for (let k = 0; k < n; ) {
    let j = k;
    while (j + 1 < n && orden[j + 1].abs === orden[k].abs) j++;
    const r = (k + 1 + j + 1) / 2;
    for (let m = k; m <= j; m++) rangos[m] = r;
    const t = j - k + 1;
    tieTerm += t ** 3 - t;
    k = j + 1;
  }

  let sumPos = 0, sumNeg = 0, nPos = 0, nNeg = 0;
  orden.forEach((o, k) => {
    if (o.signo > 0) { sumPos += rangos[k]; nPos++; }
    else { sumNeg += rangos[k]; nNeg++; }
  });

  let z: number | null = null;
  let p: number | null = null;
  if (n > 0) {
    const media = (n * (n + 1)) / 4;
    const varianza = (n * (n + 1) * (2 * n + 1)) / 24 - tieTerm / 48;
    if (varianza > 0) {
      z = (Math.min(sumPos, sumNeg) - media) / Math.sqrt(varianza);
      p = Math.min(1, 2 * (1 - normalCdf(Math.abs(z))));
    }
  }

  return {
    n,
    empates,
    rangosNegativos: { n: nNeg, suma: sumNeg, promedio: nNeg ? sumNeg / nNeg : 0 },
    rangosPositivos: { n: nPos, suma: sumPos, promedio: nPos ? sumPos / nPos : 0 },
    z,
    p,
  };
}
