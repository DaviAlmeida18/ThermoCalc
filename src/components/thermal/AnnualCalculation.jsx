// Cálculo anual de carga térmica usando dados PVGIS

import { calculateHourlyThermalLoad } from './ThermalCalculations';
import { fetchPVGISData } from './PVGISWeatherData';

/**
 * Calcula carga térmica para todas as 8760 horas do ano usando PVGIS
 */
export async function calculateAnnualThermalLoad(params, latitude, longitude, progressCallback, externalData = null) {
  // Busca dados PVGIS ou usa dados externos (TMY carregado pelo usuário)
  let pvgisData;
  if (externalData && externalData.length > 0) {
    pvgisData = externalData;
  } else {
    pvgisData = await fetchPVGISData(latitude, longitude);
  }

  if (!Array.isArray(pvgisData) || pvgisData.length === 0) {
    throw new Error('O TMY do PVGIS não retornou horas válidas para o cálculo anual.');
  }
  
  const results = [];
  const monthlyStats = Array(12).fill(null).map(() => ({
    totalLoad: 0,
    maxLoad: 0,
    minLoad: Infinity,
    hours: 0,
    coolingHours: 0
  }));
  
  const totalHours = pvgisData.length;
  
  for (let i = 0; i < totalHours; i++) {
    const hourData = pvgisData[i];
    
    // Calcula carga térmica
    const hourlyResult = calculateHourlyThermalLoad({
      ...params,
      pvgisData: hourData
    });
    
    const result = {
      index: i,
      day: hourData.day,
      month: hourData.month,
      hour: hourData.hour,
      temperature: hourData.temperature,
      radiation: hourData.radiation_horizontal,
      load: hourlyResult.totais.total,
      loadBTU: Math.round(hourlyResult.totais.total * 3.412),
      envelope: hourlyResult.totais.envelope,
      internal: hourlyResult.totais.internas,
      deltaT: hourlyResult.deltaT,
      detalhes: hourlyResult // Guardar detalhes completos
    };
    
    results.push(result);
    
    // Atualiza estatísticas mensais
    const month = hourData.month;
    if (month >= 0 && month < 12) {
      monthlyStats[month].totalLoad += result.load;
      monthlyStats[month].maxLoad = Math.max(monthlyStats[month].maxLoad, result.load);
      monthlyStats[month].minLoad = Math.min(monthlyStats[month].minLoad, result.load);
      monthlyStats[month].hours++;
      if (result.load > 0) monthlyStats[month].coolingHours++;
    }
    
    // Callback de progresso
    if (progressCallback && i % 100 === 0) {
      progressCallback((i / totalHours) * 100);
    }
  }
  
  // Calcula estatísticas finais
  const stats = {
    totalHours: results.length,
    maxLoad: results.length ? Math.max(...results.map(r => r.load)) : 0,
    minLoad: results.filter(r => r.load > 0).length
      ? Math.min(...results.filter(r => r.load > 0).map(r => r.load))
      : 0,
    avgLoad: results.reduce((s, r) => s + r.load, 0) / results.length,
    totalEnergy: results.reduce((s, r) => s + r.load, 0) / 1000, // kWh
    peakHour: results.length
      ? results.find(r => r.load === Math.max(...results.map(x => x.load)))
      : null,
    coolingHours: results.filter(r => r.load > 0).length,
    monthly: monthlyStats.map((m, idx) => ({
      month: idx,
      monthName: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][idx],
      avgLoad: m.hours > 0 ? Math.round(m.totalLoad / m.hours) : 0,
      maxLoad: Math.round(m.maxLoad),
      minLoad: m.minLoad === Infinity ? 0 : Math.round(m.minLoad),
      totalEnergy: Math.round(m.totalLoad / 1000),
      coolingHours: m.coolingHours
    }))
  };
  
  return { hourly: results, stats, pvgisData };
}

/**
 * Filtra resultados anuais por horário de operação
 */
export function filterByOperatingSchedule(annualData, schedule) {
  const {
    horaInicio = 0,
    horaFim = 23,
    diasSemana = [0, 1, 2, 3, 4, 5, 6],
    mesesAtivos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  } = schedule || {};
  
  const filtered = (annualData?.hourly || []).filter(h => {
    const date = new Date(Date.UTC(h.year || 2011, h.month || 0, (h.day || 0) + 1));
    const dayOfWeek = date.getUTCDay();
    const isOperatingDay = diasSemana.includes(dayOfWeek);
    const isOperatingHour = horaInicio <= horaFim
      ? h.hour >= horaInicio && h.hour <= horaFim
      : h.hour >= horaInicio || h.hour <= horaFim;
    return isOperatingDay && isOperatingHour && mesesAtivos.includes((h.month || 0) + 1);
  });
  
  return {
    hourly: filtered,
    stats: {
      totalHours: filtered.length,
      maxLoad: filtered.length ? Math.max(...filtered.map(r => r.load)) : 0,
      avgLoad: filtered.length ? filtered.reduce((s, r) => s + r.load, 0) / filtered.length : 0,
      totalEnergy: filtered.reduce((s, r) => s + r.load, 0) / 1000
    }
  };
}
