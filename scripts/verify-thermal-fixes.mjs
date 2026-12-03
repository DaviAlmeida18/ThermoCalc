import { readFile } from 'node:fs/promises';
import { calculateSolAirTemperature } from '../src/lib/solAir.js';
import { azimuteInterfaceParaPvgis, parsePvgisOrientedSeries } from '../src/lib/clima.js';
import { criarModelo, calcularHorario, calcularPonto } from '../src/lib/iso16358.js';

const files = {
  vite: await readFile('vite.config.js', 'utf8'),
  clima: await readFile('src/lib/clima.js', 'utf8'),
  pvgis: await readFile('src/components/thermal/PVGISWeatherData.jsx', 'utf8'),
  annual: await readFile('src/components/thermal/AnnualCalculation.jsx', 'utf8'),
  bin: await readFile('src/components/thermal/BinHoursCalculator.jsx', 'utf8'),
  thermal: await readFile('src/components/thermal/ThermalCalculations.jsx', 'utf8'),
  environment: await readFile('src/components/thermal/EnvironmentForm.jsx', 'utf8'),
  seasonalResult: await readFile('src/components/thermal/ResultadoSazonal.jsx', 'utf8'),
  report: await readFile('src/components/thermal/ExportProjectReport.jsx', 'utf8'),
  finalReport: await readFile('src/components/thermal/RelatorioFinalSimulacao.jsx', 'utf8'),
  indexCss: await readFile('src/index.css', 'utf8'),
  hourlyReport: await readFile('src/components/thermal/HourlyReport.jsx', 'utf8'),
  memorial: await readFile('src/components/thermal/CalculationMemorial.jsx', 'utf8'),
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
  ['parede possui controle individual de sol direto', files.environment.includes('parede-incidencia-') && files.environment.includes("updateParede(idx, 'incidencia_solar'" )],
  ['cálculo preserva incidência individual da parede', files.page.includes('incidencia_solar: p.incidencia_solar !== false') && !files.page.includes('incidencia_solar: selectedFaces.includes')],
  ['PVGIS inclui orientações das paredes', files.page.includes('paredes.map((parede) => parede.orientacao)')],
  ['resultado sazonal expõe COP nominal', files.seasonalResult.includes('COP nominal') && files.seasonalResult.includes('propee.cop')],
  ['resultado explica COP, CSPF e FU', files.seasonalResult.includes('O CSPF é a eficiência média') && files.seasonalResult.includes('O FU PROPEE mede')],
  ['motor usa a nova função sol-ar', files.thermal.includes("../../lib/solAir") && !files.thermal.includes('H_EXTERNAL')],
  ['não há chamada sol-ar com emissividade como quarto argumento', !files.thermal.match(/calculateSolAirTemperature\([^)]*,[^)]*,[^)]*,\s*0\.9\s*\)/s)],
  ['importação orientada usa seriescalc', files.clima.includes('/api/pvgis/seriescalc') && files.clima.includes("['Gb(i)']")],
  ['página térmica envia orientações selecionadas', files.page.includes('orientacoes') && files.page.includes('orientationYear')],
  ['abas principais oferecem exportação PDF', files.page.includes('ExportTabPdfButton') && (files.page.match(/<ExportTabPdfButton/g) || []).length === 4],
  ['relatório final oferece PDF consolidado', files.finalReport.includes('Exportar PDF completo') && files.finalReport.includes('window.print()')],
  ['CSS de impressão expande contêineres roláveis', files.indexCss.includes('@media print') && files.indexCss.includes('.print-expand') && files.indexCss.includes('max-height: none')],
  ['tabela horária não fica cortada no PDF', files.hourlyReport.includes('print-expand') && files.hourlyReport.includes('max-h-96 overflow-y-auto')],
  ['memorial horário não fica cortado no PDF', files.memorial.includes('print-expand') && files.memorial.includes('max-h-96 overflow-y-auto')],
];

const modeloFixture = criarModelo({
  rotacao: 'Fixa',
  capacidade_35c_carga_total: 3500,
  potencia_35c_carga_total: 1000,
  capacidade_29c_carga_total: 3700,
  potencia_29c_carga_total: 950
}, { t0: 24, t100: 35, CD: 0.25 });
const horasAnoFixture = Array.from({ length: 365 * 24 }, (_, index) => ({
  year: 2011,
  month: Math.floor(index / 24) === 0 ? 0 : new Date(Date.UTC(2011, 0, Math.floor(index / 24) + 1)).getUTCMonth(),
  day: Math.floor(index / 24),
  hour: index % 24,
  temperature: 30,
  load: 1000
}));
const horarioFixture = calcularHorario(modeloFixture, horasAnoFixture, {
  operatingSchedule: { horaInicio: 8, horaFim: 17, diasSemana: [1, 2, 3, 4, 5], mesesAtivos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }
});
checks.push(['cronograma 8–17 em dias úteis totaliza 2.340 horas', horarioFixture.resumo.horasTotal === 2340 && horarioFixture.resumo.horasFuncionamento === 2340]);
const horarioSalvoFixture = calcularHorario(modeloFixture, horasAnoFixture.map(h => ({
  ano: h.year, mes: h.month, dia: h.day, hora: h.hour,
  temperaturaExterna: h.temperature, totais: { total: h.load }
})), {
  operatingSchedule: { horaInicio: 8, horaFim: 17, diasSemana: [1, 2, 3, 4, 5], mesesAtivos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }
});
checks.push(['cenário salvo usa aliases hora/temperaturaExterna corretamente', horarioSalvoFixture.resumo.horasFuncionamento === 2340]);
checks.push(['temperatura igual ao conforto desliga o equipamento', calcularPonto(modeloFixture, 24, 1000).regime === 'desligado' && calcularPonto(modeloFixture, 24, 1000).energia === 0]);
checks.push(['temperatura abaixo do conforto não gera carga nem energia', calcularPonto(modeloFixture, 20, 1000).carga === 0 && calcularPonto(modeloFixture, 20, 1000).energia === 0]);
checks.push(['temperatura acima do conforto mantém demanda', calcularPonto(modeloFixture, 30, 1000).carga > 0 && calcularPonto(modeloFixture, 30, 1000).energia > 0]);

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
