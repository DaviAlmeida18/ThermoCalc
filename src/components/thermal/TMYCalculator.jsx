/**
 * Calcula o Ano Meteorológico Típico (TMY) a partir de múltiplos anos de dados horários
 * Baseado na metodologia de Finkelstein-Schafer (FS) adaptada
 * 
 * Algoritmo:
 * 1. Agrupa dados por mês e ano
 * 2. Para cada mês, calcula as funções de distribuição acumulada (CDF) 
 *    de temperatura e radiação para cada ano
 * 3. Compara cada ano com a média de longo prazo usando estatística FS
 * 4. Seleciona o ano mais representativo para cada mês
 * 5. Monta o ano TMY com os 12 meses selecionados
 */

/**
 * Calcula TMY a partir de dados multi-anos
 * @param {Array} data - Array de registros horários: {year, month, day, hour, temperature, radiation_horizontal, ...}
 * @returns {Object} { tmyData, selectedMonths, stats }
 */
export function calculateTMY(data) {
  if (!data || data.length === 0) {
    throw new Error('Sem dados para calcular TMY');
  }

  // Extrai anos disponíveis
  const years = [...new Set(data.map(d => d.year))].sort();
  
  if (years.length < 3) {
    throw new Error(`São necessários pelo menos 3 anos de dados. Encontrados: ${years.length}`);
  }

  console.log(`🧮 Calculando TMY com ${years.length} anos (${years[0]}-${years[years.length - 1]})...`);

  // Agrupa por ano e mês para cálculos
  const grouped = groupByYearAndMonth(data);
  
  // Calcula médias de longo prazo por mês
  const longTermAverages = calculateLongTermAverages(grouped, years);
  
  // Seleciona o melhor ano para cada mês usando FS
  const selectedMonths = selectBestMonths(grouped, longTermAverages, years);
  
  // Monta o ano TMY
  const tmyData = assembleTMY(grouped, selectedMonths);
  
  // Estatísticas
  const stats = calculateTMYStats(tmyData, selectedMonths, years);

  console.log('✅ TMY calculado:', stats.totalHours, 'horas');
  
  return { tmyData, selectedMonths, stats };
}

/**
 * Agrupa dados por ano e mês
 */
function groupByYearAndMonth(data) {
  const grouped = {};
  
  data.forEach(d => {
    const key = `${d.year}-${String(d.month + 1).padStart(2, '0')}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(d);
  });
  
  return grouped;
}

/**
 * Calcula médias de longo prazo para cada mês (todos os anos)
 */
function calculateLongTermAverages(grouped, years) {
  const averages = {};
  
  for (let month = 0; month < 12; month++) {
    const allMonthData = [];
    
    years.forEach(year => {
      const key = `${year}-${String(month + 1).padStart(2, '0')}`;
      if (grouped[key]) {
        allMonthData.push(...grouped[key]);
      }
    });
    
    if (allMonthData.length === 0) continue;
    
    // Média de temperatura por hora do dia (0-23)
    const hourlyTemp = Array(24).fill(null).map(() => ({ sum: 0, count: 0 }));
    const hourlyRad = Array(24).fill(null).map(() => ({ sum: 0, count: 0 }));
    
    allMonthData.forEach(d => {
      hourlyTemp[d.hour].sum += d.temperature;
      hourlyTemp[d.hour].count++;
      hourlyRad[d.hour].sum += d.radiation_horizontal;
      hourlyRad[d.hour].count++;
    });
    
    averages[month] = {
      hourlyTemp: hourlyTemp.map(h => h.count > 0 ? h.sum / h.count : 25),
      hourlyRad: hourlyRad.map(h => h.count > 0 ? h.sum / h.count : 0),
      meanTemp: allMonthData.reduce((s, d) => s + d.temperature, 0) / allMonthData.length,
      meanRad: allMonthData.reduce((s, d) => s + d.radiation_horizontal, 0) / allMonthData.length,
      totalHours: allMonthData.length
    };
  }
  
  return averages;
}

/**
 * Seleciona o melhor ano para cada mês usando estatística FS
 * Ponderação: 60% temperatura, 40% radiação
 */
function selectBestMonths(grouped, longTermAverages, years) {
  const selected = [];
  
  for (let month = 0; month < 12; month++) {
    const avg = longTermAverages[month];
    if (!avg) continue;
    
    let bestYear = null;
    let bestScore = Infinity;
    
    years.forEach(year => {
      const key = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthData = grouped[key];
      if (!monthData || monthData.length === 0) return;
      
      // Calcula FS para temperatura (CDF comparison)
      const tempFS = calculateFSStatistic(monthData, avg.hourlyTemp, 'temperature');
      
      // Calcula FS para radiação 
      const radFS = calculateFSStatistic(monthData, avg.hourlyRad, 'radiation_horizontal');
      
      // Score ponderado (menor é melhor)
      const score = tempFS * 0.6 + radFS * 0.4;
      
      if (score < bestScore) {
        bestScore = score;
        bestYear = year;
      }
    });
    
    if (bestYear) {
      const key = `${bestYear}-${String(month + 1).padStart(2, '0')}`;
      const monthData = grouped[key];
      
      selected.push({
        month,
        monthName: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][month],
        selectedYear: bestYear,
        finkelsteinScore: Math.round(bestScore * 1000) / 1000,
        meanTemp: (monthData.reduce((s, d) => s + d.temperature, 0) / monthData.length).toFixed(1),
        avgTemp: avg.meanTemp.toFixed(1),
        hours: monthData.length
      });
    }
  }
  
  return selected;
}

/**
 * Calcula estatística Finkelstein-Schafer para um mês
 * Compara a CDF do mês/ano específico com a CDF da média de longo prazo
 */
function calculateFSStatistic(monthData, longTermHourlyAvg, field) {
  let totalDeviation = 0;
  let count = 0;
  
  // Agrupa dados do mês por hora
  const hourlyData = Array(24).fill(null).map(() => []);
  monthData.forEach(d => {
    hourlyData[d.hour].push(d[field]);
  });
  
  for (let hour = 0; hour < 24; hour++) {
    const values = hourlyData[hour];
    if (values.length === 0) continue;
    
    // Ordena valores para CDF
    const sorted = [...values].sort((a, b) => a - b);
    const n = sorted.length;
    
    // Calcula desvio entre CDF do ano e CDF da média
    for (let i = 0; i < n; i++) {
      const cdfActual = (i + 1) / n;
      const actualValue = sorted[i];
      const expectedValue = longTermHourlyAvg[hour];
      
      // Penaliza desvio do valor esperado, ponderado pela posição na CDF
      const deviation = Math.abs(actualValue - expectedValue) * (1 + Math.abs(cdfActual - 0.5));
      totalDeviation += deviation;
      count++;
    }
  }
  
  return count > 0 ? totalDeviation / count : Infinity;
}

/**
 * Monta o ano TMY com os 12 meses selecionados
 */
function assembleTMY(grouped, selectedMonths) {
  const tmyData = [];
  let globalIndex = 0;
  
  // Ordena por mês
  const sorted = [...selectedMonths].sort((a, b) => a.month - b.month);
  
  sorted.forEach(sel => {
    const key = `${sel.selectedYear}-${String(sel.month + 1).padStart(2, '0')}`;
    const monthData = grouped[key];
    
    if (!monthData) return;
    
    // Ordena por dia e hora
    const sortedMonth = [...monthData].sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      return a.hour - b.hour;
    });
    
    sortedMonth.forEach(d => {
      tmyData.push({
        ...d,
        index: globalIndex,
        day: d.day, // Mantém o dia original do mês
        tmySourceYear: sel.selectedYear,
        tmySourceMonth: sel.month
      });
      globalIndex++;
    });
  });
  
  return tmyData;
}

/**
 * Calcula estatísticas do TMY gerado
 */
function calculateTMYStats(tmyData, selectedMonths, allYears) {
  const temps = tmyData.map(d => d.temperature);
  const rads = tmyData.map(d => d.radiation_horizontal);
  
  return {
    totalHours: tmyData.length,
    yearsAnalyzed: allYears.length,
    yearRange: `${allYears[0]}-${allYears[allYears.length - 1]}`,
    minTemp: Math.min(...temps).toFixed(1),
    maxTemp: Math.max(...temps).toFixed(1),
    meanTemp: (temps.reduce((s, t) => s + t, 0) / temps.length).toFixed(1),
    meanRadiation: Math.round(rads.reduce((s, r) => s + r, 0) / rads.length),
    maxRadiation: Math.round(Math.max(...rads)),
    selectedMonths
  };
}