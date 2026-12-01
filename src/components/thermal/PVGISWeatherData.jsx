// Dados meteorológicos reais do PVGIS através do proxy local do Vite.
import { importarPvgis } from '../../lib/clima';

/** Busca o TMY real do PVGIS (normalmente 8760 horas). */
export async function fetchPVGISData(latitude, longitude) {
  return importarPvgis(latitude, longitude);
}

/** Compatibilidade com o nome antigo: não é uma média sintética de dez anos. */
export async function fetchPVGIS10YearAverage(latitude, longitude, progressCallback) {
  const data = await importarPvgis(latitude, longitude);
  if (progressCallback) progressCallback(100);
  return data;
}
