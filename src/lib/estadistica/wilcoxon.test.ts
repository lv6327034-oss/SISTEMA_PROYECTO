import { describe, expect, it } from "vitest";
import { normalCdf, wilcoxon } from "./wilcoxon";

describe("wilcoxon", () => {
  it("normalCdf coincide con valores de tabla", () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(normalCdf(-2.5758)).toBeCloseTo(0.005, 3);
  });

  it("caso sin empates (n = 10)", () => {
    // d = post - pre = 1..10, todas positivas → W- = 0
    const pre = Array(10).fill(0);
    const post = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const r = wilcoxon(pre, post);
    expect(r.n).toBe(10);
    expect(r.rangosPositivos.suma).toBe(55);
    expect(r.rangosNegativos.suma).toBe(0);
    // Z = (0 - 27.5) / sqrt(96.25) = -2.803
    expect(r.z!).toBeCloseTo(-2.803, 3);
    expect(r.p!).toBeCloseTo(0.00506, 4);
  });

  it("excluye diferencias cero y promedia rangos empatados", () => {
    const pre = [1, 1, 1, 1, 2, 2];
    const post = [2, 2, 3, 1, 1, 2];
    // d = 1, 1, 2, 0, -1, 0 → no cero: 1, 1, 2, -1 ; |d| = 1,1,1,2 → rangos 2,2,2,4
    const r = wilcoxon(pre, post);
    expect(r.n).toBe(4);
    expect(r.empates).toBe(2);
    expect(r.rangosPositivos.suma).toBe(8);
    expect(r.rangosNegativos.suma).toBe(2);
    // var = 4*5*9/24 - (27-3)/48 = 7.5 - 0.5 = 7 ; z = (2 - 5)/sqrt(7)
    expect(r.z!).toBeCloseTo(-3 / Math.sqrt(7), 6);
  });
});
