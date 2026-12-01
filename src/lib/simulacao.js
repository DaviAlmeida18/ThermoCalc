import { calculateHourlyThermalLoad } from '@/components/thermal/ThermalCalculations';
import { NOMES_MESES } from '@/lib/clima';

export const ROTULOS_COMPONENTE = {
  paredes: 'Paredes',
  janelas: 'Janelas',
  teto: 'Cobertura',
  piso: 'Piso',
  ventilacao: 'Ventilação',
  pessoas: 'Pessoas',
  iluminacao: 'Iluminação',
  equipamentos: 'Equipamentos'
};

const novoId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `comodo-${Date.now()}-${Math.round(Math.random() * 1000)}`;

export function novoComodo(nome = 'Novo cômodo') {
  const comprimento = 5;
  const largura = 4;
  const altura = 2.8;
  const area = comprimento * largura;

  return {
    id: novoId(),
    nome,
    geometria: { comprimento, largura, altura },
    paredes: [
      { orientacao: 'N', material: 'parede_1', acabamento: 'pintura_clara', area: +(comprimento * altura).toFixed(1), incidencia_solar: true },
      { orientacao: 'L', material: 'parede_1', acabamento: 'pintura_clara', area: +(largura * altura).toFixed(1), incidencia_solar: true },
      { orientacao: 'S', material: 'parede_1', acabamento: 'pintura_clara', area: +(comprimento * altura).toFixed(1), incidencia_solar: false },
      { orientacao: 'O', material: 'parede_1', acabamento: 'pintura_clara', area: +(largura * altura).toFixed(1), incidencia_solar: true }
    ],
    teto: { material: 'cobertura_1', acabamento: 'pintura_clara', area, incidencia_solar: true },
    piso: { material: 'ceramica', area },
    janelas: [
      { orientacao: 'N', tipo_vidro: 'clear_6mm', largura: 1.5, altura: 1.2, coeficiente_sombreamento: 1 }
    ],
    ocupacao: {
      numero_pessoas: 2,
      renovacoes_ar: 1,
      vazao_ar: Math.round(area * 9),
      potencia_iluminacao: Math.round(area * 10),
      potencia_equipamentos: Math.round(area * 15)
    },
    temperaturaConforto: 24
  };
}

export function simularComodo(comodo, clima, acumuladoHorario) {
  const mensal = Array.from({ length: 12 }, (_, mes) => ({
    mes,
    nome: NOMES_MESES[mes],
    somaCarga: 0,
    maxCarga: 0,
    somaEnergia: 0,
    horas: 0
  }));
  const perfil = Array.from({ length: 24 }, (_, hora) => ({ hora, soma: 0, n: 0 }));
  const energiaComp = {
    paredes: 0, janelas: 0, teto: 0, piso: 0,
    ventilacao: 0, pessoas: 0, iluminacao: 0, equipamentos: 0
  };
  const energiaOrientacao = {};

  let maxCarga = 0;
  let somaCarga = 0;
  let somaEnergia = 0;
  let horasResfriamento = 0;
  let pico = null;
  let mesPico = 0;

  clima.forEach((horaClima, i) => {
    const resultado = calculateHourlyThermalLoad({ ...comodo, pvgisData: horaClima });
    const total = resultado.totais.total || 0;

    somaCarga += total;
    somaEnergia += total / 1000;
    if (total > 0) horasResfriamento++;
    if (acumuladoHorario) acumuladoHorario[i] += total;

    const mes = mensal[horaClima.month] || mensal[0];
    mes.somaCarga += total;
    mes.somaEnergia += total / 1000;
    mes.horas += 1;
    if (total > mes.maxCarga) mes.maxCarga = total;

    perfil[horaClima.hour].soma += total;
    perfil[horaClima.hour].n += 1;

    const cParedes = resultado.cargas.paredes.reduce((s, p) => s + (p.carga || 0), 0);
    const cJanelas = resultado.cargas.janelas.reduce((s, j) => s + (j.total || 0), 0);

    energiaComp.paredes += cParedes / 1000;
    energiaComp.janelas += cJanelas / 1000;
    energiaComp.teto += (resultado.cargas.teto.conducao || 0) / 1000;
    energiaComp.piso += (resultado.cargas.piso.conducao || 0) / 1000;
    energiaComp.ventilacao += (resultado.cargas.ventilacao || 0) / 1000;
    energiaComp.pessoas += (resultado.cargas.pessoas.total || 0) / 1000;
    energiaComp.iluminacao += (resultado.cargas.iluminacao || 0) / 1000;
    energiaComp.equipamentos += (resultado.cargas.equipamentos || 0) / 1000;

    resultado.cargas.paredes.forEach((p) => {
      energiaOrientacao[p.orientacao] = (energiaOrientacao[p.orientacao] || 0) + (p.carga || 0) / 1000;
    });
    resultado.cargas.janelas.forEach((j) => {
      energiaOrientacao[j.orientacao] = (energiaOrientacao[j.orientacao] || 0) + (j.total || 0) / 1000;
    });

    if (total > maxCarga) {
      maxCarga = total;
      pico = resultado;
      mesPico = horaClima.month;
    }
  });

  const horas = clima.length || 1;

  return {
    id: comodo.id,
    nome: comodo.nome,
    cargaMaxima: Math.round(maxCarga),
    cargaMedia: Math.round(somaCarga / horas),
    btu: Math.round(maxCarga * 3.412),
    tr: Math.round((maxCarga / 3517) * 100) / 100,
    energiaAnualKwh: Math.round(somaEnergia),
    horasResfriamento,
    horaMaxima: pico?.hora ?? 0,
    mesMaximo: NOMES_MESES[mesPico] || '',
    mensal: mensal.map((m) => ({
      mes: m.nome,
      cargaMedia: m.horas ? Math.round(m.somaCarga / m.horas) : 0,
      cargaMaxima: Math.round(m.maxCarga),
      energiaKwh: Math.round(m.somaEnergia)
    })),
    perfilHorario: perfil.map((p) => ({
      hora: p.hora,
      cargaMedia: p.n ? Math.round(p.soma / p.n) : 0
    })),
    composicao: Object.keys(ROTULOS_COMPONENTE)
      .map((chave) => ({
        chave,
        componente: ROTULOS_COMPONENTE[chave],
        energiaKwh: Math.round(energiaComp[chave])
      }))
      .filter((c) => c.energiaKwh > 0)
      .sort((a, b) => b.energiaKwh - a.energiaKwh),
    energiaOrientacao,
    pico: pico
      ? {
          hora: pico.hora,
          temperaturaExterna: Math.round(pico.temperaturaExterna * 10) / 10,
          paredes: pico.cargas.paredes,
          janelas: pico.cargas.janelas,
          teto: pico.cargas.teto,
          piso: pico.cargas.piso,
          ventilacao: pico.cargas.ventilacao,
          pessoas: pico.cargas.pessoas,
          iluminacao: pico.cargas.iluminacao,
          equipamentos: pico.cargas.equipamentos,
          totais: pico.totais
        }
      : null
  };
}

/**
 * Série horária completa (8760 h) de um único cômodo, em formato compacto
 * para gráficos, tabelas e exportação.
 */
export function serieHorariaComodo(comodo, clima) {
  if (!comodo || !clima?.length) return [];

  return clima.map((h, i) => {
    const r = calculateHourlyThermalLoad({ ...comodo, pvgisData: h });
    const cParedes = r.cargas.paredes.reduce((s, p) => s + (p.carga || 0), 0);
    const cJanelas = r.cargas.janelas.reduce((s, j) => s + (j.total || 0), 0);

    return {
      index: i,
      dia: h.day,
      mes: h.month,
      hora: h.hour,
      temperatura: +h.temperature.toFixed(1),
      radiacao: Math.round(h.radiation_horizontal),
      paredes: Math.round(cParedes),
      janelas: Math.round(cJanelas),
      teto: Math.round(r.cargas.teto.conducao || 0),
      piso: Math.round(r.cargas.piso.conducao || 0),
      ventilacao: Math.round(r.cargas.ventilacao || 0),
      pessoas: Math.round(r.cargas.pessoas.total || 0),
      iluminacao: Math.round(r.cargas.iluminacao || 0),
      equipamentos: Math.round(r.cargas.equipamentos || 0),
      total: Math.round(r.totais.total || 0)
    };
  });
}

export function simularSimulacao(comodos, clima) {
  if (!comodos?.length || !clima?.length) {
    return { porComodo: {}, conjunto: null };
  }

  const acumuladoHorario = new Array(clima.length).fill(0);
  const porComodo = {};

  comodos.forEach((comodo) => {
    porComodo[comodo.id] = simularComodo(comodo, clima, acumuladoHorario);
  });

  let cargaMaximaSimultanea = 0;
  let energiaTotal = 0;
  acumuladoHorario.forEach((v) => {
    if (v > cargaMaximaSimultanea) cargaMaximaSimultanea = v;
    energiaTotal += v / 1000;
  });

  return {
    porComodo,
    conjunto: {
      comodos: comodos.length,
      cargaMaximaSimultanea: Math.round(cargaMaximaSimultanea),
      btu: Math.round(cargaMaximaSimultanea * 3.412),
      tr: Math.round((cargaMaximaSimultanea / 3517) * 100) / 100,
      energiaTotalKwh: Math.round(energiaTotal),
      geradoEm: new Date().toISOString()
    }
  };
}