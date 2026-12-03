// Cálculo de BIN Hours baseado no TMY climático recebido.
// A tabela é compatível com o fluxo do produto, mas não declara conformidade
// integral com ISO 16358-1.

/**
 * Mantido apenas como compatibilidade de API. O aplicativo não gera clima;
 * use o TMY PVGIS ou dados importados.
 */
export function generateYearlyClimateData(latitude) {
  throw new Error('Clima sintético removido. Use o TMY PVGIS ou importe um arquivo climático.');
}

/**
 * Filtra horas de operação do ar-condicionado
 */
export function filterOperatingHours(climateData, operatingSchedule) {
  const { horaInicio = 0, horaFim = 24, diasSemana = [0, 1, 2, 3, 4, 5, 6], mesesAtivos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] } = operatingSchedule || {};
  
  return climateData.filter(d => {
    const date = new Date(Date.UTC(d.year || 2011, d.month || 0, (d.day || 0) + 1));
    const dayOfWeek = Number.isInteger(d.dayOfWeek) ? d.dayOfWeek : date.getUTCDay();
    const isOperatingDay = diasSemana.includes(dayOfWeek);
    const isOperatingHour = horaInicio <= horaFim
      ? d.hour >= horaInicio && d.hour < horaFim
      : d.hour >= horaInicio || d.hour < horaFim;
    return isOperatingDay && isOperatingHour && mesesAtivos.includes(Number(d.month ?? date.getUTCMonth()) + 1);
  });
}

/**
 * Calcula BIN Hours baseado em temperaturas externas durante operação do AC
 * Gera tabela similar ao padrão INMETRO, mostrando todas as faixas de temperatura
 */
export function calculateBinHours(operatingData, binSize = 1, coolingSetpoint = 24, options = {}) {
  const minTemperature = options.minTemperature ?? 15;
  const maxTemperature = options.maxTemperature ?? 40;
  // Inicializa bins e inclui contadores explícitos de horas fora da faixa.
  const bins = {};
  for (let temp = minTemperature; temp <= maxTemperature; temp += binSize) {
    bins[temp] = {
      tempMin: temp,
      tempMax: temp + binSize,
      tempMedia: temp + binSize / 2,
      hours: 0,
      totalRadiation: 0
    };
  }
  
  let belowRangeHours = 0;
  let aboveRangeHours = 0;

  // Conta todas as horas de operação; não descarta silenciosamente extremos.
  operatingData.forEach(d => {
    const temp = Number(d.temperature);
    if (!Number.isFinite(temp)) return;
    
    // Encontra o bin apropriado (arredonda para baixo)
    const binTemp = Math.floor(temp / binSize) * binSize;
    
    if (binTemp < minTemperature) {
      belowRangeHours++;
    } else if (binTemp > maxTemperature || !bins[binTemp]) {
      aboveRangeHours++;
    } else if (bins[binTemp]) {
      bins[binTemp].hours++;
      bins[binTemp].totalRadiation += (d.radiation || 0);
    }
  });
  
  // Converte para array e ordena (mantém todas as faixas, mesmo com 0 horas)
  const binArray = Object.values(bins)
    .map(bin => ({
      ...bin,
      avgRadiation: bin.hours > 0 ? Math.round(bin.totalRadiation / bin.hours) : 0,
      percentual: 0
    }))
    .sort((a, b) => a.tempMin - b.tempMin);
  
  // Remove totalRadiation para não exibir
  binArray.forEach(bin => delete bin.totalRadiation);
  
  // Calcula percentuais (apenas para bins com horas > 0)
  const totalHours = binArray.reduce((sum, bin) => sum + bin.hours, 0);
  binArray.forEach(bin => {
    bin.percentual = totalHours > 0 && bin.hours > 0 ? (bin.hours / totalHours * 100) : 0;
  });
  
  // Calcula percentual acumulado
  let acumulado = 0;
  binArray.forEach(bin => {
    acumulado += bin.percentual;
    bin.percentualAcumulado = acumulado;
  });
  
  return {
    bins: binArray,
    totalOperatingHours: operatingData.length,
    totalCoolingHours: totalHours,
    belowRangeHours,
    aboveRangeHours,
    accountedHours: totalHours + belowRangeHours + aboveRangeHours,
    coolingSetpoint
  };
}

/**
 * Calcula carga térmica ponderada por BIN (para SEER/ESEER)
 */
export function calculateWeightedLoad(binHours, loadAtConditions) {
  // loadAtConditions: função que retorna carga para uma dada temperatura externa
  let weightedLoad = 0;
  let totalWeight = 0;
  
  binHours.bins.forEach(bin => {
    const load = loadAtConditions(bin.tempMedia);
    const weight = bin.hours;
    weightedLoad += load * weight;
    totalWeight += weight;
  });
  
  return totalWeight > 0 ? weightedLoad / totalWeight : 0;
}

/**
 * Gera tabela BIN no formato ISO 16358-1
 */
export function generateISO16358Table(binHours) {
  return {
    header: {
      standard: "ISO 16358-1:2013",
      description: "Cooling seasonal performance factor calculation",
      coolingSetpoint: binHours.coolingSetpoint,
      totalOperatingHours: binHours.totalOperatingHours,
      totalCoolingHours: binHours.totalCoolingHours
    },
    columns: [
      { key: "tempMin", label: "Temp. Mín (°C)", align: "center" },
      { key: "tempMax", label: "Temp. Máx (°C)", align: "center" },
      { key: "tempMedia", label: "Temp. Média (°C)", align: "center" },
      { key: "hours", label: "Horas (h)", align: "right" },
      { key: "percentual", label: "Frequência (%)", align: "right" },
      { key: "percentualAcumulado", label: "Freq. Acum. (%)", align: "right" },
      { key: "avgRadiation", label: "Rad. Média (W/m²)", align: "right" }
    ],
    rows: binHours.bins
  };
}
