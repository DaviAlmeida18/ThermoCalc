// Motor ISO 16358-1:2013 para resfriamento, independente do Base44.
export const PADROES = { t0: 20, t100: 35, CD: 0.25 };
const K_CAP_29 = 1.077;
const K_POT_29 = 0.914;
const n = (v) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : null; };

export function parametrosEquipamento(eq) {
  const variavel = eq.rotacao === 'Variável' || String(eq.rotacao || '').toLowerCase().includes('inverter');
  const padroes = [];
  const cap35 = n(eq.capacidade_35c_carga_total) ?? n(eq.capacidade_w);
  const pot35 = n(eq.potencia_35c_carga_total);
  if (!(cap35 > 0) || !(pot35 > 0)) return null;
  let cap29 = n(eq.capacidade_29c_carga_total);
  let pot29 = n(eq.potencia_29c_carga_total);
  if (cap29 === null) { cap29 = cap35 * K_CAP_29; padroes.push('Capacidade plena a 29 °C estimada por 1,077 × capacidade a 35 °C'); }
  if (pot29 === null) { pot29 = pot35 * K_POT_29; padroes.push('Potência plena a 29 °C estimada por 0,914 × potência a 35 °C'); }
  const p = { variavel, cap35, pot35, cap29, pot29, padroes };
  if (!variavel) return p;
  p.capH35 = n(eq.capacidade_35c_carga_parcial);
  p.potH35 = n(eq.potencia_35c_carga_parcial);
  if (!(p.capH35 > 0) || !(p.potH35 > 0)) return null;
  p.capH29 = n(eq.capacidade_29c_carga_parcial);
  p.potH29 = n(eq.potencia_29c_carga_parcial);
  if (p.capH29 === null) { p.capH29 = p.capH35 * K_CAP_29; padroes.push('Capacidade parcial a 29 °C estimada por 1,077 × capacidade parcial a 35 °C'); }
  if (p.potH29 === null) { p.potH29 = p.potH35 * K_POT_29; padroes.push('Potência parcial a 29 °C estimada por 0,914 × potência parcial a 35 °C'); }
  return p;
}
const reta = (v35, v29) => (t) => v35 + ((v29 - v35) / 6) * (35 - t);
export function criarModelo(eq, padroes = PADROES) {
  const p = parametrosEquipamento(eq); if (!p) return null;
  const { t0, t100, CD } = { ...PADROES, ...padroes };
  const phiFul = reta(p.cap35, p.cap29), pFul = reta(p.pot35, p.pot29);
  const A = phiFul(t100) / (t100 - t0), carga = (t) => Math.max(0, A * (t - t0));
  const cruza = (v35, v29) => { const s = (v29 - v35) / 6; return (v35 + 35 * s + A * t0) / (A + s); };
  const m = { p, CD, t0, t100, phiFul, pFul, carga, variavel: p.variavel };
  if (p.variavel) {
    m.phiHaf = reta(p.capH35, p.capH29); m.pHaf = reta(p.potH35, p.potH29);
    m.tb = cruza(p.cap35, p.cap29); m.tc = cruza(p.capH35, p.capH29);
    m.eerC = m.phiHaf(m.tc) / m.pHaf(m.tc); m.eerB = phiFul(m.tb) / pFul(m.tb);
  }
  return m;
}
export function calcularPonto(m, tj, Lc, nj = 1, modo = 'iso') {
  const phi = Math.max(0, m.phiFul(tj)), P = Math.max(0, m.pFul(tj));
  // Abaixo ou na temperatura de conforto não há demanda de resfriamento.
  // O corte é aplicado também ao fluxo horário, que pode conter cargas internas.
  const cargaResfriamento = tj <= m.t0 ? 0 : Math.max(0, Lc);
  const base = { tj, nj, Lc: cargaResfriamento, phi, P };
  if (!(cargaResfriamento > 0)) return { ...base, X: 0, regime: 'desligado', carga: 0, energia: 0 };
  if (!m.variavel) {
    if (cargaResfriamento <= phi) { const X = phi > 0 ? cargaResfriamento / phi : 0; const FPL = 1 - m.CD * (1 - X); return { ...base, X, FPL, regime: 'cíclico', carga: cargaResfriamento * nj, energia: (X * P * nj) / FPL }; }
    return { ...base, X: 1, FPL: 1, regime: 'plena', carga: phi * nj, energia: P * nj };
  }
  const phiH = Math.max(0, m.phiHaf(tj)), PH = Math.max(0, m.pHaf(tj));
  if (cargaResfriamento <= phiH) { const X = phiH > 0 ? cargaResfriamento / phiH : 0; const FPL = 1 - m.CD * (1 - X); return { ...base, X, FPL, regime: 'cíclico', carga: cargaResfriamento * nj, energia: (X * PH * nj) / FPL }; }
  if (cargaResfriamento <= phi) {
    const eer = modo === 'iso' ? (m.tb === m.tc ? m.eerB : m.eerC + ((m.eerB - m.eerC) / (m.tb - m.tc)) * (tj - m.tc)) : (phi - phiH === 0 ? phi / Math.max(P, 1) : (phiH / Math.max(PH, 1)) + (((phi / Math.max(P, 1)) - (phiH / Math.max(PH, 1))) * (cargaResfriamento - phiH)) / (phi - phiH));
    return { ...base, X: 1, FPL: 1, regime: 'modulando', carga: cargaResfriamento * nj, energia: (cargaResfriamento / Math.max(eer, 0.001)) * nj };
  }
  return { ...base, X: 1, FPL: 1, regime: 'plena', carga: phi * nj, energia: P * nj };
}
function resumir(linhas) { const carga = linhas.reduce((s, r) => s + r.carga, 0); const energia = linhas.reduce((s, r) => s + r.energia, 0); const horasTotal = linhas.reduce((s, r) => s + r.nj, 0); const horasFuncionamento = linhas.filter(r => r.carga > 0).reduce((s, r) => s + r.nj, 0); return { CSTL: carga / 1000, CSEC: energia / 1000, CSPF: energia > 0 ? carga / energia : 0, horasTotal, horasFuncionamento }; }
export function calcularBins(m, bins, options = {}) {
  const fatorCarga = Math.min(1, Math.max(0, Number(options.loadFactor ?? 1)));
  const linhas = (bins || [])
    .filter(b => Number(b.horas ?? b.hours) > 0)
    .map(b => {
      const temperatura = Number(b.tempMedia ?? b.temperature);
      return calcularPonto(m, temperatura, m.carga(temperatura) * fatorCarga, Number(b.horas ?? b.hours), 'iso');
    });
  return { linhas, resumo: resumir(linhas) };
}
export function calcularHorario(m, horas, options = {}) {
  const fatorCarga = Math.min(1, Math.max(0, Number(options.loadFactor ?? 1)));
  const operatingSchedule = options.operatingSchedule || {};
  const { horaInicio = 0, horaFim = 24, diasSemana = [0, 1, 2, 3, 4, 5, 6], mesesAtivos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] } = operatingSchedule;
  const isOperatingHour = (hour) => horaInicio <= horaFim
    ? hour >= horaInicio && hour < horaFim
    : hour >= horaInicio || hour < horaFim;
  const isOperatingDay = (h) => {
    const year = Number(h.year ?? h.ano ?? 2011);
    const month = Number(h.month ?? h.mes ?? 0);
    const day = Number(h.day ?? h.dia ?? 0);
    const date = new Date(Date.UTC(year, month, day + 1));
    const dayOfWeek = h.dayOfWeek ?? h.diaSemana;
    return diasSemana.includes(Number.isInteger(dayOfWeek) ? dayOfWeek : date.getUTCDay())
      && mesesAtivos.includes(Number.isFinite(month) ? month + 1 : date.getUTCMonth() + 1);
  };
  const linhas = (horas || [])
    .filter(h => isOperatingHour(Number(h.hour ?? h.hora)) && isOperatingDay(h))
    .map(h => ({ temperature: n(h.temperature ?? h.temperaturaExterna), load: n(h.load ?? h.totais?.total), hour: h.hour ?? h.hora, day: h.day ?? h.dia, month: h.month ?? h.mes, year: h.year ?? h.ano }))
    .filter(h => Number.isFinite(h.temperature))
    .map(h => ({ ...calcularPonto(m, h.temperature, Math.max(0, (h.load || 0) * fatorCarga), 1, 'carga'), hour: h.hour, day: h.day, month: h.month, year: h.year }));
  return { linhas, resumo: resumir(linhas) };
}
export function adaptacaoPROPEE(m, resumo) { const potInstalada = m.p.pot35 / 1000; const horas = resumo.horasFuncionamento; const fu = horas > 0 && potInstalada > 0 ? resumo.CSEC / (potInstalada * horas) : 0; return { cop: m.p.cap35 / m.p.pot35, potInstalada, horas, fu, potMedia: potInstalada * fu }; }
