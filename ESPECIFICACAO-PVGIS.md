# Especificação — Importação automática do PVGIS

Este documento deixa a integração **pronta para outra IA (ou desenvolvedor) concluir**.
Todo o resto do estúdio de simulação funciona sem ela: Open-Meteo (direto no navegador),
importação de arquivo CSV/TXT e edição manual das 8760 horas.

---

## 1. Por que não funciona hoje

| Fato | Consequência |
|---|---|
| `https://re.jrc.ec.europa.eu/api/v5_2/*` **não envia** `Access-Control-Allow-Origin` | O navegador bloqueia a leitura da resposta (CORS) |
| As Backend Functions da app **não estão ativas** no plano atual | Não há intermediário no servidor para contornar o CORS |

A API em si está operacional: `GET /tmy?lat=-23.55&lon=-46.63&outputformat=json` devolve
HTTP 200 com **8760 registros horários** (~1,2 MB).

---

## 2. O que já está implementado

- `base44/functions/fetchPVGISData/entry.ts` — proxy server-side pronto (usa `type: 'tmy'`).
- `src/lib/clima.js` → `importarPvgis(lat, lon)`:
  1. tenta `base44.functions.invoke('fetchPVGISData', { latitude, longitude, type: 'tmy' })`;
  2. se falhar, tenta `fetch` direto;
  3. se falhar, lança erro explicativo.
- `parsePvgisTmy(payload)` — conversor do JSON do PVGIS para o formato interno (`ClimateHour`).
- `src/components/simulation/FonteClima.jsx` — botão "Importar PVGIS" (desativado).

**Falta apenas um caminho de rede com servidor.** Nenhum código de UI ou de cálculo precisa mudar.

---

## 3. O que fazer para habilitar

### Opção A — Ativar as Backend Functions
1. Habilitar Backend Functions no painel da app.
2. Publicar `base44/functions/fetchPVGISData/entry.ts` (o código já está correto).
3. Em `FonteClima.jsx`, remover `disabled` do botão PVGIS.

Nada mais é necessário: `importarPvgis()` já prefere o caminho do backend.

### Opção B — Backend próprio (fora da Base44)
Criar um endpoint `GET /api/clima/pvgis?lat=..&lon=..` que apenas repassa a chamada ao PVGIS
e devolve o JSON. Em `src/lib/clima.js`, trocar a primeira tentativa de `importarPvgis` por:

```js
const r = await fetch(`/api/clima/pvgis?lat=${latitude}&lon=${longitude}`);
if (!r.ok) throw new Error(`Proxy HTTP ${r.status}`);
return parsePvgisTmy(await r.json());
```

### Opção C — Proxy CORS público
Não recomendado (disponibilidade e privacidade). Preferir A ou B.

---

## 4. Contrato da API do PVGIS

```
GET https://re.jrc.ec.europa.eu/api/v5_2/tmy
    ?lat={latitude}&lon={longitude}&outputformat=json&browser=0
```

Resposta (resumida):

```json
{
  "outputs": {
    "tmy_hourly": [
      { "time(UTC)": "20110101:0000", "T2m": 18.84, "RH": 93.1,
        "G(h)": 0, "Gb(n)": 0, "Gd(h)": 0,
        "IR(h)": 384.35, "WS10m": 2.36, "WD10m": 138, "SP": 92382 }
    ]
  },
  "meta": { "inputs": { "location": { "latitude": -23.55, "longitude": -46.63, "elevation": 760 } } }
}
```

Mapeamento já aplicado em `parsePvgisTmy`:

| Campo PVGIS | Campo interno | Unidade |
|---|---|---|
| `time(UTC)` | `year`, `month`, `day`, `hour` | `"YYYYMMDD:HHMM"` |
| `T2m` | `temperature` | °C |
| `RH` | `relative_humidity` | % |
| `G(h)` | `radiation_horizontal` | W/m² (GHI) |
| `Gb(n)` | `radiation_direct` | W/m² (DNI) |
| `Gd(h)` | `radiation_diffuse` | W/m² (DHI) |
| `WS10m` | `wind_speed` | m/s |
| `SP` | — | **Pa** (não hPa) |

Série de vários anos (para TMY próprio por Finkelstein-Schafer):

```
GET /seriescalc?lat={lat}&lon={lon}&startyear=2005&endyear=2024
    &raddatabase=PVGIS-SARAH2&outputformat=json&browser=0
```

Fallback de base de dados: `PVGIS-SARAH2` → `PVGIS-ERA5` → `ERA5`.

### 4.1 Irradiância orientada por fachada

O endpoint `tmy` não aceita orientação de superfície. Para paredes e janelas, o
aplicativo mantém o TMY como fonte de temperatura e umidade e consulta também o
endpoint `seriescalc`, que calcula a irradiância no plano vertical solicitado:

```
GET /seriescalc?lat={lat}&lon={lon}&startyear=2020&endyear=2020
    &angle=90&aspect={aspect}&components=1&outputformat=json&browser=0
```

O campo `angle=90` representa uma superfície vertical. O `aspect` do PVGIS é
medido a partir do sul, com valores positivos para oeste. A interface converte
seus azimutes medidos a partir do norte no sentido horário para essa convenção:

| Interface | PVGIS `aspect` |
|---|---:|
| Norte | ±180° |
| Nordeste | −135° |
| Leste | −90° |
| Sudeste | −45° |
| Sul | 0° |
| Sudoeste | +45° |
| Oeste | +90° |
| Noroeste | +135° |

A resposta orientada fornece `Gb(i)`, `Gd(i)` e `Gr(i)`. O campo interno
`radiation_by_orientation[orientacao]` é a soma dessas três parcelas. Assim,
uma parede selecionada como sudoeste deixa de usar os fatores aproximados de
`calculateFacadeRadiation()` e passa a usar a série calculada pelo PVGIS.

---

## 5. Armadilhas

1. As chaves `G(h)`, `Gb(n)`, `Gd(h)`, `IR(h)` têm parênteses → acesso só por colchetes.
2. O carimbo de tempo é o **início** da hora (`"0000"` = 00:00).
3. Sempre fatiar para 8760 linhas (anos bissextos geram 8784).
4. `SP` vem em Pascal.
5. Cache obrigatório: 1 chamada por par (lat, lon) arredondado a 2 casas, validade ≥ 30 dias.
6. Nunca chamar o PVGIS do navegador.

---

## 6. Critérios de aceitação

- `importarPvgis(-23.55, -46.63)` devolve exatamente 8760 registros.
- `estatisticasClima()` retorna `ghiAnual` entre 1500 e 2100 kWh/m² para São Paulo.
- `tempMedia` entre 17 e 22 °C para São Paulo.
- Nenhum `NaN`, `Infinity` ou radiação negativa.
- A simulação de um cômodo de 5×4×2,8 m produz carga máxima entre 1.200 e 2.400 W.
