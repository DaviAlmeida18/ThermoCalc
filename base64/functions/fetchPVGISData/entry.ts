/**
 * Backend proxy para PVGIS - evita CORS
 * Chamado via: base44.functions.fetchPVGISData(params)
 */
export default async function fetchPVGISData(params) {
  const { latitude, longitude, type = 'tmy', year } = params;
  
  // Validação
  if (!latitude || !longitude) {
    return {
      success: false,
      error: 'Latitude e longitude são obrigatórias'
    };
  }
  
  // Constrói URL do PVGIS
  let pvgisUrl;
  if (type === 'tmy') {
    pvgisUrl = `https://re.jrc.ec.europa.eu/api/v5_2/tmy?lat=${latitude}&lon=${longitude}&outputformat=json`;
  } else if (type === 'series' && year) {
    pvgisUrl = `https://re.jrc.ec.europa.eu/api/v5_2/seriescalc?lat=${latitude}&lon=${longitude}&startyear=${year}&endyear=${year}&outputformat=json`;
  } else {
    return {
      success: false,
      error: 'Tipo inválido. Use "tmy" ou "series" com year'
    };
  }
  
  try {
    console.log(`[PVGIS Proxy] Buscando: ${pvgisUrl}`);
    
    // Fetch server-side (sem CORS)
    const response = await fetch(pvgisUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ThermalLoadCalculator/1.0'
      }
    });
    
    if (!response.ok) {
      throw new Error(`PVGIS retornou HTTP ${response.status}`);
    }
    
    const data = await response.json();
    
    console.log(`[PVGIS Proxy] Sucesso para lat=${latitude}, lon=${longitude}`);
    
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('[PVGIS Proxy] Erro:', error);
    return {
      success: false,
      error: error.message
    };
  }
}