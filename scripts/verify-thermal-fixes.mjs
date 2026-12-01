import { readFile } from 'node:fs/promises';
import { calculateSolAirTemperature } from '../src/lib/solAir.js';
import { azimuteInterfaceParaPvgis, parsePvgisOrientedSeries } from '../src/lib/clima.js';

const files = {
  vite: await readFile('vite.config.js', 'utf8'),
  clima: await readFile('src/lib/clima.js', 'utf8'),
  pvgis: await readFile('src/components/thermal/PVGISWeatherData.jsx', 'utf8'),
  annual: await readFile('src/components/thermal/AnnualCalculation.jsx', 'utf8'),
  bin: await readFile('src/components/thermal/BinHoursCalculator.jsx', 'utf8'),
  thermal: await readFile('src/components/thermal/ThermalCalculations.jsx', 'utf8'),
  report: await readFile('src/components/thermal/ExportProjectReport.jsx', 'utf8'),
  page: await readFile('src/pages/CargaTermica.jsx', 'utf8'),
};

const checks = [
  ['proxy Vite aponta para o PVGIS', files.vite.includes("'/api/pvgis'") && files.vite.includes('https://re.jrc.ec.europa.eu')],
  ['clima usa o proxy local', files.clima.includes('/api/pvgis/tmy') && !files.clima.includes('base44.functions')],
  ['PVGISWeatherData usa importarPvgis', files.pvgis.includes('importarPvgis')],
  ['cálculo anual não usa fallback sintético', !files.annual.includes('generateSyntheticData')],
  ['BIN não usa fallback sintético', !files.bin.includes('generateSyntheticData')],
  ['BIN contabiliza horas processadas', files.bin.includes('accountedHours')],
  ['ventilação possui parcelas sensível/latente/total', files.thermal.includes('calculateVentilationComponents') && files.thermal.includes('sensible') && files.thermal.includes('latent')],
  ['relatório não afirma conformidade ASHRAE integral', files.report.includes('não representa conformidade integral')],
  ['motor usa a nova função sol-ar', files.thermal.includes("../../lib/solAir") && !files.thermal.includes('H_EXTERNAL')],
  ['não há chamada sol-ar com emissividade como quarto argumento', !files.thermal.match(/calculateSolAirTemperature\([^)]*,[^)]*,[^)]*,\s*0\.9\s*\)/s)],
  ['importação orientada usa seriescalc', files.clima.includes('/api/pvgis/seriescalc') && files.clima.includes("['Gb(i)']")],
  ['página térmica envia orientações selecionadas', files.page.includes('orientacoes') && files.page.includes('orientationYear')],
];

const approx = (actual, expected, tolerance = 0.05) => Math.abs(actual - expected) <= tolerance;
const solAirChecks = [
  ['sol-ar parede', calculateSolAirTemperature(30, 800, 0.6), 58.24],
  ['sol-ar cobertura exposta', calculateSolAirTemperature(30, 800, 0.6, { horizontal: true }), 54.24],
  ['sol-ar cobertura exposta à noite', calculateSolAirTemperature(26, 0, 0.6, { horizontal: true }), 22.00],
  ['sol-ar parede à noite', calculateSolAirTemperature(26, 0, 0.6), 26.00],
  ['sol-ar cobertura sombreada', calculateSolAirTemperature(26, 0, 0.6, { horizontal: false }), 26.00],
];
for (const [label, actual, expected] of solAirChecks) {
  checks.push([`${label} (${actual.toFixed(2)} °C)`, approx(actual, expected)]);
}
checks.push([
  'sol-ar cobertura exposta é contínuo em I=0 → I=1',
  Math.abs(calculateSolAirTemperature(26, 1, 0.6, { horizontal: true }) - calculateSolAirTemperature(26, 0, 0.6, { horizontal: true })) < 0.1,
]);
const azimuthChecks = [
  ['Sudoeste → PVGIS +45°', azimuteInterfaceParaPvgis(225) === 45],
  ['Norte → PVGIS ±180°', Math.abs(azimuteInterfaceParaPvgis(0)) === 180],
  ['Leste → PVGIS −90°', azimuteInterfaceParaPvgis(90) === -90],
];
for (const [label, ok] of azimuthChecks) checks.push([label, ok]);
const orientedFixture = parsePvgisOrientedSeries({
  outputs: { hourly: [{ time: '20200101:0003', 'Gb(i)': 100, 'Gd(i)': 20, 'Gr(i)': 5 }] }
});
checks.push(['parser orientado soma Gb(i)+Gd(i)+Gr(i)', orientedFixture[0]?.radiation === 125]);

const failed = checks.filter(([, ok]) => !ok);
for (const [label, ok] of checks) console.log(`${ok ? 'OK' : 'FAIL'} - ${label}`);
if (failed.length) process.exit(1);
console.log(`\n${checks.length} verificações passaram.`);
