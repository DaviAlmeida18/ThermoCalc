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
  const base = { tj, nj, Lc, phi, P };
  if (!(Lc > 0)) return { ...base, X: 0, regime: 'desligado', carga: 0, energia: 0 };
  if (!m.variavel) {
    if (Lc <= phi) { const X = phi > 0 ? Lc / phi : 0; const FPL = 1 - m.CD * (1 - X); return { ...base, X, FPL, regime: 'cíclico', carga: Lc * nj, energia: (X * P * nj) / FPL }; }
    return { ...base, X: 1, FPL: 1, regime: 'plena', carga: phi * nj, energia: P * nj };
  }
  const phiH = Math.max(0, m.phiHaf(tj)), PH = Math.max(0, m.pHaf(tj));
  if (Lc <= phiH) { const X = phiH > 0 ? Lc / phiH : 0; const FPL = 1 - m.CD * (1 - X); return { ...base, X, FPL, regime: 'cíclico', carga: Lc * nj, energia: (X * PH * nj) / FPL }; }
  if (Lc <= phi) {
    const eer = modo === 'iso' ? (m.tb === m.tc ? m.eerB : m.eerC + ((m.eerB - m.eerC) / (m.tb - m.tc)) * (tj - m.tc)) : (phi - phiH === 0 ? phi / Math.max(P, 1) : (phiH / Math.max(PH, 1)) + (((phi / Math.max(P, 1)) - (phiH / Math.max(PH, 1))) * (Lc - phiH)) / (phi - phiH));
    return { ...base, X: 1, FPL: 1, regime: 'modulando', carga: Lc * nj, energia: (Lc / Math.max(eer, 0.001)) * nj };
  }
  return { ...base, X: 1, FPL: 1, regime: 'plena', carga: phi * nj, energia: P * nj };
}
function resumir(linhas) { const carga = linhas.reduce((s, r) => s + r.carga, 0); const energia = linhas.reduce((s, r) => s + r.energia, 0); const horasTotal = linhas.reduce((s, r) => s + r.nj, 0); const horasFuncionamento = linhas.filter(r => r.carga > 0).reduce((s, r) => s + r.nj, 0); return { CSTL: carga / 1000, CSEC: energia / 1000, CSPF: energia > 0 ? carga / energia : 0, horasTotal, horasFuncionamento }; }
export function calcularBins(m, bins) { const linhas = (bins || []).filter(b => Number(b.horas ?? b.hours) > 0).map(b => calcularPonto(m, Number(b.tempMedia ?? b.temperature), m.carga(Number(b.tempMedia ?? b.temperature)), Number(b.horas ?? b.hours), 'iso')); return { linhas, resumo: resumir(linhas) }; }
export function calcularHorario(m, horas) { const linhas = (horas || []).map(h => ({ temperature: n(h.temperature ?? h.temperaturaExterna), load: n(h.load ?? h.totais?.total) })).filter(h => Number.isFinite(h.temperature)).map(h => calcularPonto(m, h.temperature, Math.max(0, h.load || 0), 1, 'carga')); return { linhas, resumo: resumir(linhas) }; }
export function adaptacaoPROPEE(m, resumo) { const potInstalada = m.p.pot35 / 1000; const horas = resumo.horasFuncionamento; const fu = horas > 0 && potInstalada > 0 ? resumo.CSEC / (potInstalada * horas) : 0; return { cop: m.p.cap35 / m.p.pot35, potInstalada, horas, fu, potMedia: potInstalada * fu }; }
