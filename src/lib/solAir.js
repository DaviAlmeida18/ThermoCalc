// Temperatura sol-ar conforme ASHRAE Fundamentals (2001), cap. 29, p. 29.15.
// Para superfícies verticais, assume-se ε·ΔR = 0; para superfícies horizontais
// expostas ao céu, o Handbook tabula ε·ΔR/h_o ≈ 4 K.
export const SOL_AIR_HO = 17; // W/(m²·K)
export const LONGWAVE_HORIZONTAL_K = 4.0; // K; valor tabulado para horizontal

export function calculateSolAirTemperature(
  externalTemp,
  solarRadiation,
  absorptance,
  { horizontal = false } = {}
) {
  const Text = Number(externalTemp) || 0;
  const I = Math.max(0, Number(solarRadiation) || 0);
  const alpha = Math.max(0, Number(absorptance) || 0);
  const longwave = horizontal ? LONGWAVE_HORIZONTAL_K : 0;

  return Text + (alpha * I) / SOL_AIR_HO - longwave;
}
