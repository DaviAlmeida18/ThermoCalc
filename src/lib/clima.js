export const NOMES_MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const num = (v, padrao) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : padrao;
};

const diaDoAno = (ano, mes, dia) =>
  Math.round((Date.UTC(ano, mes, dia) - Date.UTC(ano, 0, 1)) / 86400000);

function normalizar(registros) {
  return registros.map((r, i) => ({ ...r, index: i }));
}

/**
 * Converte a resposta do PVGIS (outputs.tmy_hourly) para o formato interno.
 * Carimbo de tempo: "20110101:0000" -> ano, mês, dia, hora.
 */
export function parsePvgisTmy(payload) {
  const linhas = payload?.outputs?.tmy_hourly;
  if (!Array.isArray(linhas) || linhas.length === 0) {
    throw new Error('A resposta do PVGIS não trouxe dados horários.');
  }

  return normalizar(
    linhas.slice(0, 8760).map((l) => {
      const carimbo = l['time(UTC)'] || l.time || '';
      const ano = parseInt(carimbo.slice(0, 4), 10) || 2000;
      const mes = (parseInt(carimbo.slice(4, 6), 10) || 1) - 1;
      const dia = parseInt(carimbo.slice(6, 8), 10) || 1;
      const hora = parseInt(carimbo.slice(9, 11), 10) || 0;

      return {
        year: ano,
        month: mes,
        day: Math.min(364, Math.max(0, diaDoAno(ano, mes, dia))),
        hour: Math.min(23, hora),
        temperature: num(l.T2m, 25),
        relative_humidity: num(l.RH, 60),
        radiation_horizontal: Math.max(0, num(l['G(h)'], 0)),
        radiation_direct: Math.max(0, num(l['Gb(n)'], 0)),
        radiation_diffuse: Math.max(0, num(l['Gd(h)'], 0)),
        wind_speed: num(l.WS10m, 2)
      };
    })
  );
}

/**
 * Converte a resposta da Open-Meteo (hourly em colunas) para o formato interno.
 */
export function parseOpenMeteo(payload) {
  const h = payload?.hourly;
  if (!h?.time || h.time.length === 0) {
    throw new Error('A resposta da Open-Meteo não trouxe dados horários.');
  }

  return normalizar(
    h.time.slice(0, 8760).map((t, i) => {
      const ano = parseInt(t.slice(0, 4), 10) || 2000;
      const mes = (parseInt(t.slice(5, 7), 10) || 1) - 1;
      const dia = parseInt(t.slice(8, 10), 10) || 1;
      const hora = parseInt(t.slice(11, 13), 10) || 0;

      return {
        year: ano,
        month: mes,
        day: Math.min(364, Math.max(0, diaDoAno(ano, mes, dia))),
        hour: Math.min(23, hora),
        temperature: num(h.temperature_2m?.[i], 25),
        relative_humidity: num(h.relative_humidity_2m?.[i], 60),
        radiation_horizontal: Math.max(0, num(h.shortwave_radiation?.[i], 0)),
        radiation_direct: Math.max(0, num(h.direct_normal_irradiance?.[i], 0)),
        radiation_diffuse: Math.max(0, num(h.diffuse_radiation?.[i], 0)),
        wind_speed: num(h.wind_speed_10m?.[i], 2)
      };
    })
  );
}

// Converte o azimute da interface (0°=Norte, sentido horário) para a
// convenção PVGIS (0°=Sul, positivo para Oeste).
export function azimuteInterfaceParaPvgis(azimuteInterface) {
  const n = Number(azimuteInterface);
  if (!Number.isFinite(n)) return 0;
  let aspect = ((n - 180 + 540) % 360) - 180;
  if (Object.is(aspect, -0)) aspect = 0;
  return aspect;
}

export function parsePvgisOrientedSeries(payload) {
  const linhas = payload?.outputs?.hourly;
  if (!Array.isArray(linhas) || linhas.length === 0) {
    throw new Error('A resposta orientada do PVGIS não trouxe dados horários.');
  }

  return linhas.slice(0, 8760).map((l) => {
    const direta = Math.max(0, num(l['Gb(i)'], 0));
    const difusa = Math.max(0, num(l['Gd(i)'], 0));
    const refletida = Math.max(0, num(l['Gr(i)'], 0));
    return {
      radiation: direta + difusa + refletida,
      direct: direta,
      diffuse: difusa,
      reflected: refletida,
      time: l.time
    };
  });
}

async function importarPvgisOrientacao(latitude, longitude, orientacao, orientationYear = 2020) {
  const aspect = azimuteInterfaceParaPvgis(orientacao.angle);
  const query = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    startyear: String(orientationYear),
    endyear: String(orientationYear),
    angle: '90',
    aspect: String(aspect),
    components: '1',
    outputformat: 'json',
    browser: '0'
  });
  const r = await fetch(`/api/pvgis/seriescalc?${query.toString()}`);
  if (!r.ok) throw new Error(`O PVGIS orientado respondeu HTTP ${r.status} para ${orientacao.value}.`);
  return parsePvgisOrientedSeries(await r.json());
}

/**
 * Importa o TMY e, opcionalmente, séries verticais orientadas do PVGIS.
 * O TMY continua sendo a fonte de temperatura/umidade; seriescalc fornece
 * a irradiância no plano exato de cada azimute solicitado.
 */
export async function importarPvgis(latitude, longitude, options = {}) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error('Latitude ou longitude inválida para consultar o PVGIS.');
  }

  // Nunca consultar o PVGIS diretamente no navegador: o proxy do Vite evita CORS.
  const query = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    outputformat: 'json',
    browser: '0'
  });
  const r = await fetch(`/api/pvgis/tmy?${query.toString()}`);
  if (!r.ok) throw new Error(`O proxy local do PVGIS respondeu HTTP ${r.status}.`);
  const payload = await r.json();
  let clima = parsePvgisTmy(payload);
  const orientacoes = Array.isArray(options.orientacoes) ? options.orientacoes : [];
  const unicas = orientacoes.filter((o, i, arr) => o?.value && arr.findIndex((x) => x?.value === o.value) === i);

  if (unicas.length === 0) return clima;

  const orientationYear = Number(options.orientationYear) || 2020;
  const series = await Promise.all(
    unicas.map((orientacao) => importarPvgisOrientacao(lat, lon, orientacao, orientationYear))
  );
  const radiation_by_orientation = Object.fromEntries(
    unicas.map((orientacao, index) => [orientacao.value, series[index]])
  );

  clima = clima.map((hora, index) => ({
    ...hora,
    radiation_by_orientation: Object.fromEntries(
      Object.entries(radiation_by_orientation).map(([chave, valores]) => [
        chave,
        valores[index]?.radiation ?? 0
      ])
    ),
    radiation_orientation_source: 'PVGIS seriescalc',
    radiation_orientation_year: orientationYear
  }));
  return clima;
}

export async function importarOpenMeteo(latitude, longitude, ano = 2023) {
  const url =
    `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}` +
    `&start_date=${ano}-01-01&end_date=${ano}-12-31` +
    '&hourly=temperature_2m,relative_humidity_2m,shortwave_radiation,direct_normal_irradiance,diffuse_radiation,wind_speed_10m' +
    '&timezone=auto';

  const r = await fetch(url);
  if (!r.ok) throw new Error(`A Open-Meteo respondeu HTTP ${r.status}.`);
  return parseOpenMeteo(await r.json());
}

export function estatisticasClima(clima) {
  if (!clima?.length) return null;

  let soma = 0;
  let min = Infinity;
  let max = -Infinity;
  let ghi = 0;
  const anos = new Set();

  clima.forEach((h) => {
    soma += h.temperature;
    if (h.temperature < min) min = h.temperature;
    if (h.temperature > max) max = h.temperature;
    ghi += h.radiation_horizontal;
    anos.add(h.year);
  });

  return {
    registros: clima.length,
    tempMedia: +(soma / clima.length).toFixed(1),
    tempMin: +min.toFixed(1),
    tempMax: +max.toFixed(1),
    ghiAnual: Math.round(ghi / 1000),
    anos: [...anos].sort()
  };
}

export function resumoMensalClima(clima) {
  if (!clima?.length) return [];

  return NOMES_MESES.map((nome, mes) => {
    const doMes = clima.filter((h) => h.month === mes);
    if (doMes.length === 0) return { mes: nome, tempMedia: 0, radiacaoMedia: 0 };
    const somaT = doMes.reduce((s, h) => s + h.temperature, 0);
    const somaR = doMes.reduce((s, h) => s + h.radiation_horizontal, 0);
    return {
      mes: nome,
      tempMedia: +(somaT / doMes.length).toFixed(1),
      radiacaoMedia: Math.round(somaR / doMes.length)
    };
  });
}

export function ajustarMes(clima, mes, deltaTemperatura, fatorRadiacao) {
  return clima.map((h) =>
    h.month === mes
      ? {
          ...h,
          temperature: +(h.temperature + deltaTemperatura).toFixed(2),
          radiation_horizontal: Math.round(h.radiation_horizontal * fatorRadiacao),
          radiation_direct: Math.round(h.radiation_direct * fatorRadiacao),
          radiation_diffuse: Math.round(h.radiation_diffuse * fatorRadiacao)
        }
      : h
  );
}

export function atualizarHora(clima, index, campo, valor) {
  return clima.map((h, i) => (i === index ? { ...h, [campo]: valor } : h));
}

const dataIso = (h) => {
  const d = new Date(Date.UTC(h.year || 2000, 0, (h.day || 0) + 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
};

const decimal = (v) => String(v ?? 0).replace('.', ',');

/**
 * Exporta o banco meteorológico inteiro em CSV (separador ";" e decimal ",")
 * no mesmo formato aceito pela importação de arquivo.
 */
export function baixarClimaCsv(clima, nomeArquivo = 'dados-meteorologicos.csv') {
  if (!clima?.length) return;

  const cabecalho = 'data;hora;temperatura;radiacao_horizontal;radiacao_direta;radiacao_difusa;velocidade_vento;umidade_relativa';
  const corpo = clima.map((h) => [
    dataIso(h),
    h.hour,
    decimal(h.temperature),
    Math.round(h.radiation_horizontal),
    Math.round(h.radiation_direct),
    Math.round(h.radiation_diffuse),
    decimal(h.wind_speed),
    Math.round(h.relative_humidity)
  ].join(';'));

  const blob = new Blob(['\ufeff' + [cabecalho, ...corpo].join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  URL.revokeObjectURL(url);
}

export async function salvarClimaEmArquivo(clima) {
  const blob = new Blob([JSON.stringify(clima)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clima-simulacao.json';
  a.click();
  URL.revokeObjectURL(url);
  return 'clima-simulacao.json';
}

export async function carregarClimaDeArquivo(fileOrUrl) {
  if (fileOrUrl instanceof File) return JSON.parse(await fileOrUrl.text());
  const r = await fetch(fileOrUrl);
  if (!r.ok) throw new Error('Não foi possível abrir o arquivo de clima salvo.');
  return r.json();
}
