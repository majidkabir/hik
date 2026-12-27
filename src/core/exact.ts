// Sums that come out the same on every phone. The language promises that for + - * / and Math.sqrt only: Math.sin, exp and their family may differ in the last digit from one engine to the next,
// and a street that differs in the last digit is another street after a few hundred metres. The scoreboard walks every walk again on a server, so the rules use these.
// The polynomials are those of Sun's fdlibm (public, 1993), written without looking at the bits of a number. Right to about 1e-15.

const LN2_HI = 6.93147180369123816490e-1, LN2_LO = 1.90821492927058770002e-10, PER_LN2 = 1.44269504088896338700;
/** 2 to the power of -1022 to 1023, by doubling and halving, which is exact. */
const TWOS = ((): Float64Array => { const t = new Float64Array(2046); t[1022] = 1; for (let i = 1023; i < 2046; i++) t[i] = t[i - 1]! * 2; for (let i = 1021; i >= 0; i--) t[i] = t[i + 1]! / 2; return t; })();

export function exp(x: number): number {
  if (!(x > -708)) return x === x ? 0 : NaN; // smaller than anybody can measure
  if (x > 709) return Infinity;
  const k = Math.floor(x * PER_LN2 + 0.5), hi = x - k * LN2_HI, lo = k * LN2_LO, r = hi - lo, t = r * r;
  const c = r - t * (1.66666666666666019037e-1 + t * (-2.77777777770155933842e-3 + t * (6.61375632143793436117e-5 + t * (-1.65339022054652515390e-6 + t * 4.13813679705723846039e-8))));
  return (1 - ((lo - r * c / (2 - c)) - hi)) * TWOS[k + 1022]!;
}

const PER_QUARTER = 6.36619772367581382433e-1; // 2 / pi
const Q1 = 1.57079632673412561417, Q2 = 6.07710050630396597660e-11, Q3 = 2.02226624871116645580e-21, Q3_REST = 8.47842766036889956997e-32; // pi / 2 in pieces of 33 bits, so that n times each of them is exact
const kernelSin = (x: number, z: number): number => x + x * z * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)))));
function kernelCos(z: number): number {
  const r = z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 + z * -1.13596475577881948265e-11))))), h = 0.5 * z, w = 1 - h;
  return w + ((1 - w) - h + z * r);
}
/** The sine of x plus so many quarters of a circle. Exact enough up to a million quarters; nobody has walked that far. */
function turn(x: number, quarters: number): number {
  const n = Math.floor(x * PER_QUARTER + 0.5), r = ((x - n * Q1) - n * Q2) - n * Q3 - n * Q3_REST, z = r * r, q = (((n + quarters) % 4) + 4) % 4;
  return q === 0 ? kernelSin(r, z) : q === 1 ? kernelCos(z) : q === 2 ? -kernelSin(r, z) : -kernelCos(z);
}
export const sin = (x: number): number => turn(x, 0);
export const cos = (x: number): number => turn(x, 1);
export const tan = (x: number): number => turn(x, 0) / turn(x, 1);
export const hypot = (x: number, y: number): number => Math.sqrt(x * x + y * y);
/** x ** 2 is a power like any other, and engines may round it as they like. */
export const square = (x: number): number => x * x;
