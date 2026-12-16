// Pure arithmetic behind the Studio demo calculators, kept free of React so it
// can be unit tested with `node --test`.

const MILLI = 1000;
// The project targets ES2017, where BigInt literals (`10n`) are rejected.
const HALF = BigInt(5000000000); // 0.005 t in kg × 1e9
const HUNDREDTH_T = BigInt(10000000000); // 0.01 t in kg × 1e9
const HUNDRED = BigInt(100);

function toMilli(value: number): bigint {
  return BigInt(Math.round(value * MILLI));
}

/**
 * Total steel weight in tonnes, rounded half-up to 0.01 t and formatted with
 * thousands separators ("9.95", "1,234.50").
 *
 * `kg / 1000` followed by a binary-float toFixed rounds 9.945 down to 9.94
 * (the closest double is 9.9449999...). Doing the multiplication and the
 * rounding in integer thousandths keeps every decimal input exact:
 * kg/m, metres and quantity are each scaled to 1/1000 units, multiplied as
 * BigInt, then divided down to hundredths of a tonne.
 */
export function steelWeightTonnes(kgPerMetre: number, lengthM: number, quantity: number): string {
  const product = toMilli(kgPerMetre) * toMilli(lengthM) * toMilli(quantity); // kg × 1e9
  const hundredths = (product + HALF) / HUNDREDTH_T; // t × 100, half-up
  const whole = hundredths / HUNDRED;
  const frac = (hundredths % HUNDRED).toString().padStart(2, "0");
  return `${whole.toLocaleString("en-US")}.${frac}`;
}
