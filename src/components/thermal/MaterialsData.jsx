// Base de dados de materiais conforme anexo do Inmetro
// URLs das imagens no GitHub

const GITHUB_BASE_URL = "https://raw.githubusercontent.com/davialm/C-lculo-de-carga-t-rmica/main";

// 42 tipos de paredes do Inmetro
export const WALL_MATERIALS = {
  parede_1: { label: "Parede 1", u_value: 2.46, thermal_capacity: 159, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%201.png` },
  parede_2: { label: "Parede 2", u_value: 2.43, thermal_capacity: 159, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%202.png` },
  parede_3: { label: "Parede 3", u_value: 2.02, thermal_capacity: 167, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%203.png` },
  parede_4: { label: "Parede 4", u_value: 2.00, thermal_capacity: 167, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%204.png` },
  parede_5: { label: "Parede 5", u_value: 2.49, thermal_capacity: 161, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%205.png` },
  parede_6: { label: "Parede 6", u_value: 2.46, thermal_capacity: 161, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%206.png` },
  parede_7: { label: "Parede 7", u_value: 2.06, thermal_capacity: 169, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%207.png` },
  parede_8: { label: "Parede 8", u_value: 2.03, thermal_capacity: 169, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%208.png` },
  parede_9: { label: "Parede 9", u_value: 3.13, thermal_capacity: 150, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%209.png` },
  parede_10: { label: "Parede 10", u_value: 3.08, thermal_capacity: 150, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2010.png` },
  parede_11: { label: "Parede 11", u_value: 2.43, thermal_capacity: 158, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2011.png` },
  parede_12: { label: "Parede 12", u_value: 2.40, thermal_capacity: 158, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2012.png` },
  parede_13: { label: "Parede 13", u_value: 3.70, thermal_capacity: 99, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2013.png` },
  parede_14: { label: "Parede 14", u_value: 3.60, thermal_capacity: 99, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2014.png` },
  parede_15: { label: "Parede 15", u_value: 2.74, thermal_capacity: 107, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2015.png` },
  parede_16: { label: "Parede 16", u_value: 2.68, thermal_capacity: 107, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2016.png` },
  parede_17: { label: "Parede 17", u_value: 2.47, thermal_capacity: 213, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2017.png` },
  parede_18: { label: "Parede 18", u_value: 2.44, thermal_capacity: 213, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2018.png` },
  parede_19: { label: "Parede 19", u_value: 2.04, thermal_capacity: 221, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2019.png` },
  parede_20: { label: "Parede 20", u_value: 2.01, thermal_capacity: 221, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2020.png` },
  parede_21: { label: "Parede 21", u_value: 2.09, thermal_capacity: 187, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2021.png` },
  parede_22: { label: "Parede 22", u_value: 2.06, thermal_capacity: 187, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2022.png` },
  parede_23: { label: "Parede 23", u_value: 1.80, thermal_capacity: 195, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2023.png` },
  parede_24: { label: "Parede 24", u_value: 1.78, thermal_capacity: 195, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2024.png` },
  parede_25: { label: "Parede 25", u_value: 2.46, thermal_capacity: 200, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2025.png` },
  parede_26: { label: "Parede 26", u_value: 2.43, thermal_capacity: 200, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2026.png` },
  parede_27: { label: "Parede 27", u_value: 2.03, thermal_capacity: 208, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2027.png` },
  parede_28: { label: "Parede 28", u_value: 2.00, thermal_capacity: 208, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2028.png` },
  parede_29: { label: "Parede 29", u_value: 3.48, thermal_capacity: 238, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2029.png` },
  parede_30: { label: "Parede 30", u_value: 3.42, thermal_capacity: 238, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2030.png` },
  parede_31: { label: "Parede 31", u_value: 2.62, thermal_capacity: 246, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2031.png` },
  parede_32: { label: "Parede 32", u_value: 2.57, thermal_capacity: 246, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2032.png` },
  parede_33: { label: "Parede 33", u_value: 2.28, thermal_capacity: 300, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2033.png` },
  parede_34: { label: "Parede 34", u_value: 2.26, thermal_capacity: 300, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2034.png` },
  parede_35: { label: "Parede 35", u_value: 1.92, thermal_capacity: 308, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2035.png` },
  parede_36: { label: "Parede 36", u_value: 1.90, thermal_capacity: 308, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2036.png` },
  parede_37: { label: "Parede 37", u_value: 2.46, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2037.png` },
  parede_38: { label: "Parede 38", u_value: 2.43, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2038.png` },
  parede_39: { label: "Parede 39", u_value: 2.03, thermal_capacity: 241, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2039.png` },
  parede_40: { label: "Parede 40", u_value: 2.00, thermal_capacity: 241, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2040.png` },
  parede_41: { label: "Parede 41", u_value: 2.46, thermal_capacity: 186, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2041.png` },
  parede_42: { label: "Parede 42", u_value: 2.43, thermal_capacity: 186, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Parede%2042.png` },
};

export const WALL_FINISHES = {
  pintura_clara: { label: "Pintura clara (α=0.3)", absorptance: 0.3 },
  pintura_media: { label: "Pintura média (α=0.5)", absorptance: 0.5 },
  pintura_escura: { label: "Pintura escura (α=0.7)", absorptance: 0.7 },
  textura_clara: { label: "Textura clara (α=0.4)", absorptance: 0.4 },
  textura_escura: { label: "Textura escura (α=0.7)", absorptance: 0.7 },
  ceramica: { label: "Cerâmica/Porcelanato (α=0.4)", absorptance: 0.4 },
};

// 31 tipos de coberturas do Inmetro
export const ROOF_MATERIALS = {
  cobertura_1: { label: "Cobertura 1", u_value: 2.06, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%201.png` },
  cobertura_2: { label: "Cobertura 2", u_value: 2.00, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%202.png` },
  cobertura_3: { label: "Cobertura 3", u_value: 2.00, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%203.png` },
  cobertura_4: { label: "Cobertura 4", u_value: 1.93, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%204.png` },
  cobertura_5: { label: "Cobertura 5", u_value: 1.88, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%205.png` },
  cobertura_6: { label: "Cobertura 6", u_value: 1.88, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%206.png` },
  cobertura_7: { label: "Cobertura 7", u_value: 2.02, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%207.png` },
  cobertura_8: { label: "Cobertura 8", u_value: 1.97, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%208.png` },
  cobertura_9: { label: "Cobertura 9", u_value: 1.97, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%209.png` },
  cobertura_10: { label: "Cobertura 10", u_value: 1.72, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2010.png` },
  cobertura_11: { label: "Cobertura 11", u_value: 1.68, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2011.png` },
  cobertura_12: { label: "Cobertura 12", u_value: 1.68, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2012.png` },
  cobertura_13: { label: "Cobertura 13", u_value: 1.63, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2013.png` },
  cobertura_14: { label: "Cobertura 14", u_value: 1.59, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2014.png` },
  cobertura_15: { label: "Cobertura 15", u_value: 1.59, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2015.png` },
  cobertura_16: { label: "Cobertura 16", u_value: 1.61, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2016.png` },
  cobertura_17: { label: "Cobertura 17", u_value: 1.57, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2017.png` },
  cobertura_18: { label: "Cobertura 18", u_value: 1.57, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2018.png` },
  cobertura_19: { label: "Cobertura 19", u_value: 1.40, thermal_capacity: 22, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2019.png` },
  cobertura_20: { label: "Cobertura 20", u_value: 1.37, thermal_capacity: 27, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2020.png` },
  cobertura_21: { label: "Cobertura 21", u_value: 1.37, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2021.png` },
  cobertura_22: { label: "Cobertura 22", u_value: 2.38, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2022.png` },
  cobertura_23: { label: "Cobertura 23", u_value: 2.20, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2023.png` },
  cobertura_24: { label: "Cobertura 24", u_value: 2.31, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2024.png` },
  cobertura_25: { label: "Cobertura 25", u_value: 1.92, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2025.png` },
  cobertura_26: { label: "Cobertura 26", u_value: 1.80, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2026.png` },
  cobertura_27: { label: "Cobertura 27", u_value: 1.78, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2027.png` },
  cobertura_28: { label: "Cobertura 28", u_value: 1.56, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2028.png` },
  cobertura_29: { label: "Cobertura 29", u_value: 1.49, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2029.png` },
  cobertura_30: { label: "Cobertura 30", u_value: 1.47, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2030.png` },
  cobertura_31: { label: "Cobertura 31", u_value: 1.30, thermal_capacity: 233, absorptance: 0.7, image: `${GITHUB_BASE_URL}/Cobertura%2031.png` },
};

export const ROOF_FINISHES = {
  pintura_branca: { label: "Pintura branca (α=0.2)", absorptance: 0.2 },
  pintura_clara: { label: "Pintura clara (α=0.3)", absorptance: 0.3 },
  pintura_media: { label: "Pintura média (α=0.5)", absorptance: 0.5 },
  telha_natural: { label: "Telha natural (α=0.7)", absorptance: 0.7 },
  manta_aluminizada: { label: "Manta aluminizada (α=0.1)", absorptance: 0.1 },
};

export const FLOOR_MATERIALS = {
  concreto: { label: "Concreto", u_value: 3.5, thermal_capacity: 200 },
  ceramica: { label: "Piso cerâmico", u_value: 3.0, thermal_capacity: 150 },
  porcelanato: { label: "Porcelanato", u_value: 3.2, thermal_capacity: 160 },
  madeira: { label: "Piso de madeira", u_value: 1.5, thermal_capacity: 80 },
  vinilico: { label: "Piso vinílico", u_value: 2.0, thermal_capacity: 50 },
};

export const GLASS_TYPES = {
  clear_3mm: { label: "Incolor 3 mm", u_value: 5.8, shgc: 0.87 },
  clear_4mm: { label: "Incolor 4 mm", u_value: 5.8, shgc: 0.86 },
  clear_5mm: { label: "Incolor 5 mm", u_value: 5.7, shgc: 0.85 },
  clear_6mm: { label: "Incolor 6 mm", u_value: 5.7, shgc: 0.83 },
  clear_8mm: { label: "Incolor 8 mm", u_value: 5.6, shgc: 0.79 },
  clear_10mm: { label: "Incolor 10 mm", u_value: 5.5, shgc: 0.75 },
  green_6mm: { label: "Verde 6 mm", u_value: 5.7, shgc: 0.60 },
  bronze_6mm: { label: "Bronze 6 mm", u_value: 5.7, shgc: 0.62 },
  grey_6mm: { label: "Cinza 6 mm", u_value: 5.7, shgc: 0.58 },
  reflective_6mm: { label: "Refletivo 6 mm", u_value: 5.7, shgc: 0.35 },
  double_clear: { label: "Duplo incolor", u_value: 2.8, shgc: 0.70 },
  double_low_e: { label: "Duplo Low-E", u_value: 1.8, shgc: 0.42 },
  low_e: { label: "Low-E simples", u_value: 3.5, shgc: 0.50 },
};

export const ORIENTATIONS = [
  { value: "N", label: "Norte", angle: 0 },
  { value: "NE", label: "Nordeste", angle: 45 },
  { value: "L", label: "Leste", angle: 90 },
  { value: "SE", label: "Sudeste", angle: 135 },
  { value: "S", label: "Sul", angle: 180 },
  { value: "SO", label: "Sudoeste", angle: 225 },
  { value: "O", label: "Oeste", angle: 270 },
  { value: "NO", label: "Noroeste", angle: 315 }
];

// Fator de radiação solar por orientação e hora (simplificado para hemisfério sul)
export const SOLAR_FACTORS = {
  N: { 6: 0.1, 7: 0.15, 8: 0.2, 9: 0.4, 10: 0.6, 11: 0.8, 12: 1.0, 13: 0.8, 14: 0.6, 15: 0.4, 16: 0.2, 17: 0.15, 18: 0.1 },
  NE: { 6: 0.6, 7: 0.8, 8: 0.9, 9: 0.7, 10: 0.4, 11: 0.2, 12: 0.15, 13: 0.1, 14: 0.05, 15: 0.02, 16: 0.01, 17: 0.01, 18: 0.01 },
  L: { 6: 0.8, 7: 1.0, 8: 0.95, 9: 0.8, 10: 0.5, 11: 0.2, 12: 0.1, 13: 0.05, 14: 0.02, 15: 0.01, 16: 0.01, 17: 0.01, 18: 0.01 },
  SE: { 6: 0.5, 7: 0.7, 8: 0.85, 9: 0.9, 10: 0.8, 11: 0.5, 12: 0.2, 13: 0.1, 14: 0.05, 15: 0.02, 16: 0.01, 17: 0.01, 18: 0.01 },
  S: { 6: 0.05, 7: 0.05, 8: 0.1, 9: 0.15, 10: 0.2, 11: 0.25, 12: 0.3, 13: 0.25, 14: 0.2, 15: 0.15, 16: 0.1, 17: 0.05, 18: 0.05 },
  SO: { 6: 0.01, 7: 0.01, 8: 0.02, 9: 0.05, 10: 0.1, 11: 0.2, 12: 0.5, 13: 0.8, 14: 0.9, 15: 0.85, 16: 0.7, 17: 0.5, 18: 0.3 },
  O: { 6: 0.01, 7: 0.01, 8: 0.02, 9: 0.05, 10: 0.1, 11: 0.2, 12: 0.5, 13: 0.8, 14: 0.95, 15: 1.0, 16: 0.8, 17: 0.6, 18: 0.4 },
  NO: { 6: 0.01, 7: 0.02, 8: 0.05, 9: 0.1, 10: 0.2, 11: 0.4, 12: 0.6, 13: 0.7, 14: 0.8, 15: 0.9, 16: 0.8, 17: 0.6, 18: 0.4 }
};

// Perfil típico de temperatura ao longo do dia (fator multiplicador)
export const TEMPERATURE_PROFILE = {
  0: 0.85, 1: 0.83, 2: 0.82, 3: 0.80, 4: 0.79, 5: 0.78,
  6: 0.80, 7: 0.83, 8: 0.87, 9: 0.91, 10: 0.94, 11: 0.97,
  12: 0.99, 13: 1.00, 14: 1.00, 15: 0.99, 16: 0.97, 17: 0.94,
  18: 0.91, 19: 0.89, 20: 0.88, 21: 0.87, 22: 0.86, 23: 0.85
};