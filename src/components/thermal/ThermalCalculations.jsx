// Cálculos de carga térmica simplificados, baseados em conceitos ASHRAE.
// Este módulo não implementa o método completo de projeto ASHRAE RTS/CLTD.

import { 
  WALL_MATERIALS, 
  WALL_FINISHES,
  ROOF_MATERIALS, 
  ROOF_FINISHES,
  FLOOR_MATERIALS, 
  GLASS_TYPES
} from './MaterialsData';
import { calculateSolAirTemperature } from '../../lib/solAir';

export { calculateSolAirTemperature } from '../../lib/solAir';

// Constantes físicas
const DENSITY_AIR = 1.2; // kg/m³
const CP_AIR = 1.006; // kJ/(kg·K)

/**
 * Carga por condução através de superfície opaca
 * Q = U × A × ΔT
 */
export function calculateConductionLoad(area, uValue, deltaT) {
  return area * uValue * Math.max(0, deltaT); // W
}

/**
 * Carga solar através de janela
 * Q_solar = A × SHGC × I
 */
export function calculateWindowSolarGain(area, shgc, solarRadiation) {
  return area * shgc * solarRadiation; // W
}

/**
 * Calcula entalpia do ar úmido (kJ/kg)
 * h = cp_ar × T + W × (hfg + cp_vapor × T)
 */
export function calculateEnthalpy(temperature, relativeHumidity) {
  // Garante valores válidos
  if (isNaN(temperature) || isNaN(relativeHumidity)) {
    return 0;
  }
  
  // Limita umidade relativa entre 0 e 100
  const RH = Math.max(0, Math.min(100, relativeHumidity));
  
  // Pressão de saturação do vapor (equação simplificada)
  const pSat = 0.61078 * Math.exp((17.27 * temperature) / (temperature + 237.3)); // kPa
  
  // Pressão parcial de vapor
  const pVapor = (RH / 100) * pSat;
  
  // Razão de umidade (kg de vapor / kg de ar seco)
  const W = 0.622 * pVapor / Math.max(0.1, 101.325 - pVapor);
  
  // Entalpia específica (kJ/kg)
  const hfg = 2501; // Calor latente de vaporização a 0°C (kJ/kg)
  const cpVapor = 1.86; // Calor específico do vapor (kJ/kg·K)
  
  return 1.006 * temperature + W * (hfg + cpVapor * temperature);
}

/**
 * Carga de ventilação usando diferença de entalpia
 * Q = vazão_massa × (h_ext - h_int)
 * Q = (vazão_m³/h / 3600) × ρ × (h_ext - h_int)
 */
export function calculateVentilationLoad(airFlowRate, externalTemp, externalHumidity, internalTemp, internalHumidity) {
  // Validação de entrada
  if (!airFlowRate || airFlowRate === 0 || isNaN(airFlowRate)) return 0;
  if (isNaN(externalTemp) || isNaN(externalHumidity) || isNaN(internalTemp) || isNaN(internalHumidity)) return 0;
  
  // Entalpia externa e interna (kJ/kg)
  const h_ext = calculateEnthalpy(externalTemp, externalHumidity);
  const h_int = calculateEnthalpy(internalTemp, internalHumidity);
  
  // Verificação de entalpias válidas
  if (isNaN(h_ext) || isNaN(h_int)) return 0;
  
  // Diferença de entalpia (kJ/kg)
  const deltaH = h_ext - h_int;
  
  // Vazão mássica (kg/s)
  const massFlowRate = (airFlowRate / 3600) * DENSITY_AIR;
  
  // Carga (W)
  const load = massFlowRate * deltaH * 1000; // multiplicar por 1000 para converter kJ para J
  
  return Math.max(0, load);
}

/**
 * Carga de ocupantes
 */
export function calculatePeopleLoad(numPeople) {
  return {
    sensible: numPeople * 80, // W sensível por pessoa (trabalho leve)
    latent: numPeople * 110, // W latente por pessoa
    total: numPeople * 190
  };
}

/**
 * Carga de iluminação
 */
export function calculateLightingLoad(power) {
  // Em um ambiente condicionado, a potência elétrica da iluminação termina
  // essencialmente como calor interno. O fator 0.8 anterior subestimava a carga.
  return Math.max(0, power);
}

/**
 * Carga de equipamentos
 */
export function calculateEquipmentLoad(power) {
  return power * 1.0; // 100% converte em calor
}

/**
 * Calcula radiação em uma fachada específica usando dados PVGIS
 */
export function calculateFacadeRadiation(pvgisData, orientation, { directBeam = true } = {}) {
  if (!pvgisData) return 0;

  // Séries orientadas podem ser anexadas pelo serviço PVGIS como W/m².
  const oriented = pvgisData.radiation_by_orientation?.[orientation]
    ?? pvgisData.solar_by_orientation?.[orientation];
  // Uma série orientada representa o total na fachada. Ela só é usada quando
  // a parede recebe o feixe direto; para uma parede sombreada não se deve
  // reutilizar esse total como se houvesse sol direto.
  if (directBeam && Number.isFinite(Number(oriented))) return Math.max(0, Number(oriented));

  if (!Number.isFinite(Number(pvgisData.radiation_horizontal))) return 0;
  
  const horizontalRadiation = pvgisData.radiation_horizontal;
  const directRadiation = Number.isFinite(Number(pvgisData.radiation_direct))
    ? Math.max(0, Number(pvgisData.radiation_direct))
    : horizontalRadiation * 0.7;
  const diffuseRadiation = Number.isFinite(Number(pvgisData.radiation_diffuse))
    ? Math.max(0, Number(pvgisData.radiation_diffuse))
    : horizontalRadiation * 0.3;
  
  // Fatores de transposição simplificados por orientação
  const transpositionFactors = {
    'N': { direct: 0.3, diffuse: 0.5 },
    'NE': { direct: 0.6, diffuse: 0.5 },
    'L': { direct: 0.8, diffuse: 0.5 },
    'SE': { direct: 0.7, diffuse: 0.5 },
    'S': { direct: 0.2, diffuse: 0.5 },
    'SO': { direct: 0.7, diffuse: 0.5 },
    'O': { direct: 0.8, diffuse: 0.5 },
    'NO': { direct: 0.6, diffuse: 0.5 }
  };
  
  const factors = transpositionFactors[orientation] || { direct: 0.5, diffuse: 0.5 };
  
  // Ajuste por hora do dia
  const hour = pvgisData.hour;
  let hourFactor = 1.0;
  
  if (orientation === 'L' || orientation === 'SE' || orientation === 'NE') {
    hourFactor = hour < 12 ? 1.2 : 0.5;
  } else if (orientation === 'O' || orientation === 'SO' || orientation === 'NO') {
    hourFactor = hour >= 12 ? 1.2 : 0.5;
  }
  
  // Fallback isotrópico aproximado para TMY horizontal. O resultado é marcado
  // no memorial como aproximação, nunca como irradiância PVGIS orientada.
  // Parede sem incidência direta ainda pode receber parcela difusa do céu.
  // Não atribuímos o feixe direto nesse caso; isso evita tratar sombra como
  // ausência total de radiação e também evita superestimar a carga.
  const beam = directBeam ? directRadiation * factors.direct * hourFactor : 0;
  const diffuse = diffuseRadiation * factors.diffuse;
  return Math.max(0, beam + diffuse);
}

export function calculateVentilationComponents(airFlowRate, externalTemp, externalHumidity, internalTemp, internalHumidity) {
  const flow = Number(airFlowRate);
  if (!Number.isFinite(flow) || flow <= 0) return { sensible: 0, latent: 0, total: 0 };
  const rho = DENSITY_AIR;
  const massFlowRate = (flow / 3600) * rho;
  const sensible = Math.max(0, massFlowRate * CP_AIR * (externalTemp - internalTemp) * 1000);
  const hExt = calculateEnthalpy(externalTemp, externalHumidity);
  const hInt = calculateEnthalpy(internalTemp, internalHumidity);
  const latent = Math.max(0, massFlowRate * Math.max(0, hExt - hInt) * 1000 - sensible);
  return { sensible, latent, total: sensible + latent };
}

/**
 * Calcula carga térmica para uma hora específica usando dados PVGIS
 */
export function calculateHourlyThermalLoad(params) {
  const {
    geometria,
    paredes,
    teto,
    piso,
    janelas,
    ocupacao,
    temperaturaConforto,
    pvgisData
  } = params;

  const volume = geometria.comprimento * geometria.largura * geometria.altura;
  const tempExterna = pvgisData.temperature;
  const deltaT = tempExterna - temperaturaConforto;

    const resultado = {
      hora: pvgisData.hour,
      dia: pvgisData.day,
      mes: pvgisData.month,
      ano: pvgisData.year,
      diaSemana: pvgisData.dayOfWeek,
      temperaturaExterna: tempExterna,
    radiacaoHorizontal: pvgisData.radiation_horizontal,
    deltaT,
    cargas: {
      paredes: [],
      teto: { conducao: 0, tempSolAr: 0, radiacao: 0 },
      piso: { conducao: 0 },
      janelas: [],
      ventilacao: 0,
      pessoas: { sensivel: 0, latente: 0, total: 0 },
      iluminacao: 0,
      equipamentos: 0
    },
    metodo: 'Simplificado baseado em conceitos ASHRAE; não é o método completo ASHRAE RTS/CLTD',
    totais: {
      envelope: 0,
      internas: 0,
      total: 0
    }
  };

  // 1. PAREDES
  paredes.forEach(parede => {
    const material = WALL_MATERIALS[parede.material];
    const finish = WALL_FINISHES[parede.acabamento];
    if (!material || !finish) return;

    const uValue = material.u_value;
    const absorptance = finish.absorptance;
    
    // Radiação na fachada
    const recebeSolDireto = Boolean(parede.incidencia_solar);
    const facadeRadiation = calculateFacadeRadiation(pvgisData, parede.orientacao, { directBeam: recebeSolDireto });
    
    // Temperatura Sol-Ar
    const tempSolAr = calculateSolAirTemperature(tempExterna, facadeRadiation, absorptance);
    
    // Carga por condução
    const deltaTPared = tempSolAr - temperaturaConforto;
    const carga = calculateConductionLoad(parede.area, uValue, deltaTPared);

    resultado.cargas.paredes.push({
      orientacao: parede.orientacao,
      material: material.label,
      acabamento: finish.label,
      uValue,
      absorptance,
      area: parede.area,
      incidenciaSolarDireta: recebeSolDireto,
      radiacaoIncidente: Math.round(facadeRadiation),
      tempSolAr: Math.round(tempSolAr * 10) / 10,
      deltaT: Math.round(deltaTPared * 10) / 10,
      carga: Math.round(carga)
    });
  });

  // 2. TETO
  if (teto && teto.area > 0) {
    const materialTeto = ROOF_MATERIALS[teto.material];
    const finishTeto = ROOF_FINISHES[teto.acabamento];

    if (materialTeto && finishTeto) {
      const uValue = materialTeto.u_value;
      const absorptance = finishTeto.absorptance;

      // Teto só recebe radiação se tiver incidência solar direta
      // Sem série inclinada de cobertura, usa-se G(h) sem multiplicador
      // arbitrário. Uma série roof do PVGIS pode ser fornecida no payload.
      const roofRadiation = teto.incidencia_solar
        ? (pvgisData.radiation_by_orientation?.roof
          ?? pvgisData.solar_by_orientation?.roof
          ?? pvgisData.radiation_horizontal)
        : 0;

      // Sem incidência solar, a cobertura é tratada como sombreada/coberta,
      // sem visão do céu; por isso não se aplica o termo de onda longa horizontal.
      const tempSolArTeto = calculateSolAirTemperature(
        tempExterna,
        roofRadiation,
        absorptance,
        { horizontal: Boolean(teto.incidencia_solar) }
      );

      const deltaTTeto = tempSolArTeto - temperaturaConforto;
      const cargaTeto = calculateConductionLoad(teto.area, uValue, deltaTTeto);

      resultado.cargas.teto = {
        material: materialTeto.label,
        acabamento: finishTeto.label,
        uValue,
        absorptance,
        area: teto.area,
        radiacao: Math.round(roofRadiation),
        tempSolAr: Math.round(tempSolArTeto * 10) / 10,
        deltaT: Math.round(deltaTTeto * 10) / 10,
        conducao: Math.round(cargaTeto)
      };
    }
  }

  // 3. PISO (temperatura do solo mais estável)
  if (piso && piso.area > 0) {
    const materialPiso = FLOOR_MATERIALS[piso.material];
    if (materialPiso) {
      const tempSolo = tempExterna * 0.6 + 18 * 0.4;
      const deltaTSolo = Math.max(0, tempSolo - temperaturaConforto);
      const cargaPiso = calculateConductionLoad(piso.area, materialPiso.u_value, deltaTSolo) * 0.5;
      
      resultado.cargas.piso = {
        material: materialPiso.label,
        uValue: materialPiso.u_value,
        area: piso.area,
        conducao: Math.round(cargaPiso)
      };
    }
  }

  // 4. JANELAS
  janelas.forEach(janela => {
    const vidro = GLASS_TYPES[janela.tipo_vidro];
    if (!vidro) return;

    const area = janela.largura * janela.altura;
    
    // Radiação na orientação da janela
    const windowRadiation = calculateFacadeRadiation(pvgisData, janela.orientacao);
    
    // Condução
    const conducao = calculateConductionLoad(area, vidro.u_value, deltaT);
    
    // Ganho solar com coeficiente de sombreamento
    const shadingCoef = janela.coeficiente_sombreamento !== undefined ? janela.coeficiente_sombreamento : 1.0;
    const solar = calculateWindowSolarGain(area, vidro.shgc, windowRadiation) * shadingCoef;

    resultado.cargas.janelas.push({
      orientacao: janela.orientacao,
      tipoVidro: vidro.label,
      uValue: vidro.u_value,
      shgc: vidro.shgc,
      shadingCoef: janela.coeficiente_sombreamento || 1.0,
      area,
      radiacaoIncidente: Math.round(windowRadiation),
      conducao: Math.round(conducao),
      solar: Math.round(solar),
      total: Math.round(conducao + solar)
    });
  });

  // 5. VENTILAÇÃO (usando diferença de entalpia)
  const externalHumidity = pvgisData.relative_humidity || 60;
  const internalHumidity = ocupacao.umidade_interna ?? 50;
  
  const airFlowRate = ocupacao.vazao_ar || (volume * (ocupacao.renovacoes_ar || 1));
  
  const ventilation = calculateVentilationComponents(
    airFlowRate, tempExterna, externalHumidity, temperaturaConforto, internalHumidity
  );
  resultado.cargas.ventilacao = Math.round(ventilation.total);
  
  resultado.cargas.ventilacaoDetalhes = {
    vazao: airFlowRate,
    sensivel: Math.round(ventilation.sensible),
    latente: Math.round(ventilation.latent),
    h_ext: calculateEnthalpy(tempExterna, externalHumidity).toFixed(2),
    h_int: calculateEnthalpy(temperaturaConforto, internalHumidity).toFixed(2),
    deltaH: (calculateEnthalpy(tempExterna, externalHumidity) - calculateEnthalpy(temperaturaConforto, internalHumidity)).toFixed(2)
  };

  // 6. PESSOAS
  const cargaPessoas = calculatePeopleLoad(ocupacao.numero_pessoas);
  resultado.cargas.pessoas = {
    sensivel: Math.round(cargaPessoas.sensible),
    latente: Math.round(cargaPessoas.latent),
    total: Math.round(cargaPessoas.total)
  };

  // 7. ILUMINAÇÃO
  resultado.cargas.iluminacao = Math.round(
    calculateLightingLoad(ocupacao.potencia_iluminacao)
  );

  // 8. EQUIPAMENTOS
  resultado.cargas.equipamentos = Math.round(
    calculateEquipmentLoad(ocupacao.potencia_equipamentos)
  );

  // TOTAIS
  const totalParedes = resultado.cargas.paredes.reduce((sum, p) => sum + (p.carga || 0), 0);
  const totalJanelas = resultado.cargas.janelas.reduce((sum, j) => sum + (j.total || 0), 0);
  const totalTeto = resultado.cargas.teto.conducao || 0;
  const totalPiso = resultado.cargas.piso.conducao || 0;
  
  resultado.totais.envelope = totalParedes + totalJanelas + totalTeto + totalPiso + resultado.cargas.ventilacao;
  resultado.totais.internas = resultado.cargas.pessoas.total + resultado.cargas.iluminacao + resultado.cargas.equipamentos;
  resultado.totais.total = resultado.totais.envelope + resultado.totais.internas;

  // Validação final - previne NaN e Infinity
  if (!isFinite(resultado.totais.total) || isNaN(resultado.totais.total)) {
    resultado.totais.total = 0;
    resultado.totais.envelope = 0;
    resultado.totais.internas = 0;
  }

  return resultado;
}

/**
 * Calcula carga térmica para um período (array de dados PVGIS)
 */
export function calculatePeriodThermalLoad(params, pvgisDataArray) {
  if (!pvgisDataArray || pvgisDataArray.length === 0) {
    return {
      horario: [],
      resumo: {
        cargaMaxima: 0,
        cargaMedia: 0,
        cargaMaximaBTU: 0,
        cargaMaximaTR: 0,
        horaMaxima: 0
      }
    };
  }

  const resultados = pvgisDataArray.map(pvgisData => 
    calculateHourlyThermalLoad({ ...params, pvgisData })
  );

  const validTotals = resultados.map(r => r.totais.total).filter(t => isFinite(t) && !isNaN(t));
  const maxTotal = validTotals.length > 0 ? Math.max(...validTotals) : 0;
  const avgTotal = validTotals.length > 0 ? validTotals.reduce((sum, t) => sum + t, 0) / validTotals.length : 0;

  return {
    horario: resultados,
    resumo: {
      cargaMaxima: Math.round(maxTotal),
      cargaMedia: Math.round(avgTotal),
      cargaMaximaBTU: Math.round(maxTotal * 3.412),
      cargaMaximaTR: Math.round(maxTotal / 3517 * 100) / 100,
      horaMaxima: resultados.find(r => r.totais.total === maxTotal)?.hora || 14
    }
  };
}
