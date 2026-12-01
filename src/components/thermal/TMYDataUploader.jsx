import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Download, CheckCircle, AlertTriangle, Trash2, ChevronDown, ChevronUp, Calculator, BarChart3 } from "lucide-react";
import { calculateTMY } from './TMYCalculator';

/**
 * Componente para upload de banco de dados meteorológico multi-anos e cálculo automático de TMY
 * Suporta CSV com dados de 1 a 30+ anos
 * Quando múltiplos anos são detectados, calcula automaticamente o Ano Meteorológico Típico
 */
export default function TMYDataUploader({ onDataLoaded, tmyData }) {
  const [expanded, setExpanded] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [rawMultiYearData, setRawMultiYearData] = useState(null); // Dados multi-anos brutos
  const [tmyResult, setTmyResult] = useState(null); // Resultado do cálculo TMY
  const [calculatingTMY, setCalculatingTMY] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setParsing(true);
    setParseResult(null);
    setRawMultiYearData(null);
    setTmyResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const delimiter = detectDelimiter(text);
        const { headers, data, isRadiationKj, metadata } = parseCSV(text, delimiter);

        // Extrai metadados da estação (INMET)
        const stationMeta = metadata || {};

        if (data.length === 0) {
          setParseResult({ success: false, message: 'Arquivo vazio ou sem dados.' });
          setParsing(false);
          return;
        }

        if (data.length < 24) {
          setParseResult({ success: false, message: 'Arquivo precisa ter pelo menos 24 horas de dados.' });
          setParsing(false);
          return;
        }

        // Mapeia colunas do CSV para formato interno (inclui ano)
        const mapped = mapToInternalFormat(data, headers, isRadiationKj);

        // Detecta anos presentes nos dados
        const years = [...new Set(mapped.map(d => d.year))].sort();
        const isMultiYear = years.length > 1;

        // Estatísticas
        const temps = mapped.map(d => d.temperature).filter(t => !isNaN(t));
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);
        const avgTemp = Math.round(temps.reduce((s, t) => s + t, 0) / temps.length * 10) / 10;
        const rads = mapped.map(d => d.radiation_horizontal).filter(r => !isNaN(r));
        const maxRad = Math.max(...rads);

        setParseResult({
          success: true,
          isMultiYear,
          isInmet: isRadiationKj || (stationMeta && stationMeta.name),
          stationMeta: Object.keys(stationMeta).length > 0 ? stationMeta : null,
          stats: {
            totalRows: mapped.length,
            years,
            yearRange: years.length === 1 ? String(years[0]) : `${years[0]}-${years[years.length - 1]}`,
            tempRange: `${minTemp.toFixed(1)}°C a ${maxTemp.toFixed(1)}°C`,
            tempAvg: `${avgTemp}°C`,
            maxRadiation: `${Math.round(maxRad)} W/m²`,
            hoursPerYear: years.map(y => ({
              year: y,
              hours: mapped.filter(d => d.year === y).length
            }))
          }
        });

        setPreviewRows(mapped.slice(0, 8));

        if (isMultiYear) {
          // Armazena dados multi-anos para cálculo TMY
          setRawMultiYearData(mapped);
          // Não aplica ainda - espera o cálculo TMY
        } else {
          // Dados de ano único: aplica diretamente
          onDataLoaded(mapped);
        }
      } catch (error) {
        console.error('Erro ao processar arquivo:', error);
        setParseResult({ success: false, message: `Erro no processamento: ${error.message}` });
      }
      setParsing(false);
    };

    reader.onerror = () => {
      setParseResult({ success: false, message: 'Erro ao ler o arquivo.' });
      setParsing(false);
    };

    reader.readAsText(file);
  };

  const handleCalculateTMY = () => {
    if (!rawMultiYearData || rawMultiYearData.length === 0) return;

    setCalculatingTMY(true);
    
    // Pequeno delay para UI
    setTimeout(() => {
      try {
        const result = calculateTMY(rawMultiYearData);
        setTmyResult(result);
        // Aplica o TMY calculado
        onDataLoaded(result.tmyData);
      } catch (error) {
        setParseResult({
          ...parseResult,
          success: false,
          message: `Erro no cálculo TMY: ${error.message}`
        });
      }
      setCalculatingTMY(false);
    }, 100);
  };

  const handleClearData = () => {
    onDataLoaded(null);
    setParseResult(null);
    setPreviewRows([]);
    setRawMultiYearData(null);
    setTmyResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadTemplate = () => {
    const headers = 'data,hora,temperatura,radiacao_horizontal,radiacao_direta,radiacao_difusa,velocidade_vento,umidade_relativa';
    const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
    const rows = [];

    years.forEach(year => {
      rows.push(`# Ano ${year}`);
      for (let day = 0; day < 3; day++) { // 3 dias de exemplo por ano
        for (let hour = 0; hour < 24; hour++) {
          const month = 1; // Janeiro
          const dateStr = `${year}-01-${String(day + 1).padStart(2, '0')}`;
          const temp = 22 + 6 * Math.cos((hour - 14) * Math.PI / 12) + Math.random() * 2;
          const rad = hour >= 6 && hour <= 18 ? Math.round(800 * Math.cos((hour - 12) * Math.PI / 12)) : 0;
          rows.push(`${dateStr},${hour},${temp.toFixed(1)},${rad},${Math.round(rad*0.7)},${Math.round(rad*0.3)},2.5,65`);
        }
      }
    });

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dados_multi_anos_tmy.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const dataLoaded = !!(tmyData && tmyData.length > 0);

  return (
    <Card className={`border-2 transition-colors ${dataLoaded ? 'border-green-400 bg-green-50/30' : 'border-blue-300 bg-blue-50/20'}`}>
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Banco de Dados Meteorológico TMY
            {tmyResult && (
              <Badge className="bg-purple-100 text-purple-700 ml-2">TMY Calculado</Badge>
            )}
            {dataLoaded && !tmyResult && (
              <Badge className="bg-green-100 text-green-700 ml-2">Carregado</Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            {dataLoaded && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleClearData(); }}
                className="text-red-500 hover:text-red-700 h-7"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Limpar
              </Button>
            )}
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          {/* Instruções */}
          <div className="bg-white border rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-gray-700">Como usar</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                  <div>
                    <strong className="text-gray-700">Monte seu arquivo CSV</strong>
                    <p className="text-gray-500 text-xs mt-0.5">
                      Coloque todos os anos em um único arquivo. A coluna <code className="bg-gray-100 px-1 rounded">data</code> (YYYY-MM-DD) 
                      identifica automaticamente o ano de cada registro.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                  <div>
                    <strong className="text-gray-700">Faça o upload</strong>
                    <p className="text-gray-500 text-xs mt-0.5">
                      O sistema detecta automaticamente quantos anos estão no arquivo.
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="bg-purple-100 text-purple-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                  <div>
                    <strong className="text-gray-700">Calcule o TMY</strong>
                    <p className="text-gray-500 text-xs mt-0.5">
                      Com múltiplos anos detectados, clique em <strong>"Calcular TMY"</strong>. 
                      O algoritmo Finkelstein-Schafer seleciona o mês mais representativo de cada ano.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="bg-green-100 text-green-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5">4</span>
                  <div>
                    <strong className="text-gray-700">Use nos cálculos</strong>
                    <p className="text-gray-500 text-xs mt-0.5">
                      O TMY calculado (8.760h) é aplicado automaticamente a todos os cálculos de carga térmica e BIN Hours.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-1.5 text-left">Coluna</th>
                    <th className="border p-1.5 text-left">Descrição</th>
                    <th className="border p-1.5 text-left">Formato</th>
                    <th className="border p-1.5 text-center">Obrigatório</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-1.5 font-mono">data</td>
                    <td className="border p-1.5">Data completa (identifica o ano automaticamente)</td>
                    <td className="border p-1.5">YYYY-MM-DD</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-red-50 text-red-600 text-xs">Sim</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">hora</td>
                    <td className="border p-1.5">Hora do dia</td>
                    <td className="border p-1.5">0-23</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-red-50 text-red-600 text-xs">Sim</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">temperatura</td>
                    <td className="border p-1.5">Temperatura externa (bulbo seco)</td>
                    <td className="border p-1.5">°C</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-red-50 text-red-600 text-xs">Sim</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">radiacao_horizontal</td>
                    <td className="border p-1.5">Radiação solar global horizontal (GHI)</td>
                    <td className="border p-1.5">W/m²</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-600 text-xs">Recomendado</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">radiacao_direta</td>
                    <td className="border p-1.5">Radiação direta normal (DNI)</td>
                    <td className="border p-1.5">W/m²</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-gray-50 text-gray-500 text-xs">Opcional</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">radiacao_difusa</td>
                    <td className="border p-1.5">Radiação difusa horizontal (DHI)</td>
                    <td className="border p-1.5">W/m²</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-gray-50 text-gray-500 text-xs">Opcional</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">velocidade_vento</td>
                    <td className="border p-1.5">Velocidade do vento a 10m</td>
                    <td className="border p-1.5">m/s</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-gray-50 text-gray-500 text-xs">Opcional</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="border p-1.5 font-mono">umidade_relativa</td>
                    <td className="border p-1.5">Umidade relativa do ar</td>
                    <td className="border p-1.5">%</td>
                    <td className="border p-1.5 text-center">
                      <Badge variant="outline" className="bg-gray-50 text-gray-500 text-xs">Opcional</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="w-4 h-4 mr-1" />
                Baixar Template Multi-Anos
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-700 space-y-1">
              <div><strong>Formatos aceitos:</strong></div>
              <div>• <strong>INMET</strong> — Dados horários do INMET com colunas: Data Medicao, Hora Medicao, RADIACAO GLOBAL(Kj/m²), TEMPERATURA DO AR - BULBO SECO, etc. A radiação é convertida automaticamente de Kj/m² para W/m².</div>
              <div>• <strong>CSV Genérico</strong> — Colunas: data (YYYY-MM-DD ou DD/MM/YYYY), hora, temperatura, radiacao_horizontal (W/m²), etc. Nomes em português ou inglês.</div>
              <div className="mt-1">O sistema detecta automaticamente o formato e os anos presentes no arquivo.</div>
            </div>
          </div>

          {/* Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
              id="tmy-file-input"
            />
            <label htmlFor="tmy-file-input" className="cursor-pointer">
              <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-1">
                {parsing ? 'Processando...' : 'Clique para selecionar o arquivo CSV com todos os anos'}
              </p>
              <p className="text-xs text-gray-400">.csv ou .txt (dados de 1 a 30+ anos)</p>
            </label>
          </div>

          {/* Resultado do Parse */}
          {parseResult && parseResult.success && (
            <div className="border border-green-200 rounded-lg p-4 bg-green-50 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-green-700">
                  {parseResult.isMultiYear 
                    ? `${parseResult.stats.years.length} anos detectados` 
                    : 'Arquivo carregado com sucesso'}
                </span>
                {parseResult.isInmet && (
                  <Badge className="bg-blue-100 text-blue-700 text-xs">Formato INMET</Badge>
                )}
              </div>

              {/* Metadados da estação INMET */}
              {parseResult.stationMeta && (
                <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs space-y-1">
                  <span className="font-semibold text-blue-800">Estação Meteorológica</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {parseResult.stationMeta.name && (
                      <div><span className="text-gray-500">Nome:</span> <strong>{parseResult.stationMeta.name}</strong></div>
                    )}
                    {parseResult.stationMeta.code && (
                      <div><span className="text-gray-500">Código:</span> <strong>{parseResult.stationMeta.code}</strong></div>
                    )}
                    {parseResult.stationMeta.latitude !== undefined && (
                      <div><span className="text-gray-500">Lat:</span> <strong>{parseResult.stationMeta.latitude.toFixed(4)}</strong></div>
                    )}
                    {parseResult.stationMeta.longitude !== undefined && (
                      <div><span className="text-gray-500">Lon:</span> <strong>{parseResult.stationMeta.longitude.toFixed(4)}</strong></div>
                    )}
                    {parseResult.stationMeta.altitude !== undefined && (
                      <div><span className="text-gray-500">Altitude:</span> <strong>{parseResult.stationMeta.altitude} m</strong></div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Total de Registros</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.totalRows.toLocaleString()}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Período</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.yearRange}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Anos</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.years.length}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Temp. Média</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.tempAvg}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Faixa Temp.</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.tempRange}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <span className="text-gray-500">Rad. Máx.</span>
                  <div className="font-bold text-gray-800">{parseResult.stats.maxRadiation}</div>
                </div>
              </div>

              {/* Distribuição por ano */}
              {parseResult.isMultiYear && (
                <div className="bg-white rounded p-3 border">
                  <div className="text-xs font-semibold text-gray-600 mb-2">Horas por ano:</div>
                  <div className="flex flex-wrap gap-2">
                    {parseResult.stats.hoursPerYear.map(({ year, hours }) => (
                      <Badge key={year} variant="outline" className="text-xs">
                        {year}: {hours.toLocaleString()}h
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Botão Calcular TMY */}
              {parseResult.isMultiYear && !tmyResult && (
                <Button 
                  onClick={handleCalculateTMY}
                  disabled={calculatingTMY}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  {calculatingTMY ? 'Calculando TMY...' : 'Calcular TMY (Ano Meteorológico Típico)'}
                </Button>
              )}

              {/* Resultado TMY */}
              {tmyResult && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold text-purple-700">TMY Calculado</span>
                    <Badge className="bg-purple-100 text-purple-700">
                      {tmyResult.stats.yearsAnalyzed} anos analisados
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div className="bg-purple-50 rounded p-2 border border-purple-200">
                      <span className="text-gray-500">Horas TMY</span>
                      <div className="font-bold text-purple-700">{tmyResult.stats.totalHours}</div>
                    </div>
                    <div className="bg-purple-50 rounded p-2 border border-purple-200">
                      <span className="text-gray-500">Temp. Média</span>
                      <div className="font-bold text-purple-700">{tmyResult.stats.meanTemp}°C</div>
                    </div>
                    <div className="bg-purple-50 rounded p-2 border border-purple-200">
                      <span className="text-gray-500">Rad. Média</span>
                      <div className="font-bold text-purple-700">{tmyResult.stats.meanRadiation} W/m²</div>
                    </div>
                    <div className="bg-purple-50 rounded p-2 border border-purple-200">
                      <span className="text-gray-500">Faixa Temp.</span>
                      <div className="font-bold text-purple-700">{tmyResult.stats.minTemp} a {tmyResult.stats.maxTemp}°C</div>
                    </div>
                  </div>

                  {/* Tabela de meses selecionados */}
                  <div className="bg-white rounded border overflow-hidden">
                    <div className="px-3 py-2 bg-purple-50 border-b text-xs font-semibold text-purple-700">
                      Meses Selecionados para o TMY (Finkelstein-Schafer)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="p-1.5 text-left">Mês</th>
                            <th className="p-1.5 text-center">Ano Selecionado</th>
                            <th className="p-1.5 text-center">Temp. Média (°C)</th>
                            <th className="p-1.5 text-center">Média LP (°C)</th>
                            <th className="p-1.5 text-center">Score FS</th>
                            <th className="p-1.5 text-center">Horas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tmyResult.stats.selectedMonths.map((sel) => (
                            <tr key={sel.month} className="border-b hover:bg-purple-50/50">
                              <td className="p-1.5 font-medium">{sel.monthName}</td>
                              <td className="p-1.5 text-center">
                                <Badge variant="outline" className="text-xs bg-purple-50">{sel.selectedYear}</Badge>
                              </td>
                              <td className="p-1.5 text-center">{sel.meanTemp}</td>
                              <td className="p-1.5 text-center text-gray-500">{sel.avgTemp}</td>
                              <td className="p-1.5 text-center text-gray-500">{sel.finkelsteinScore}</td>
                              <td className="p-1.5 text-center">{sel.hours}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500">
                    O algoritmo seleciona, para cada mês, o ano cujos dados mais se aproximam 
                    da média de longo prazo, usando a estatística de Finkelstein-Schafer (60% temperatura, 40% radiação).
                  </p>
                </div>
              )}

              {/* Preview (primeiras linhas) */}
              {previewRows.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1">Pré-visualização:</p>
                  <div className="overflow-x-auto max-h-48">
                    <table className="w-full text-xs border-collapse bg-white">
                      <thead>
                        <tr className="bg-gray-50 sticky top-0">
                          <th className="border p-1">Ano</th>
                          <th className="border p-1">Data</th>
                          <th className="border p-1">Hora</th>
                          <th className="border p-1">Temp (°C)</th>
                          <th className="border p-1">GHI (W/m²)</th>
                          <th className="border p-1">DNI (W/m²)</th>
                          <th className="border p-1">DHI (W/m²)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewRows.map((row, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50/50' : ''}>
                            <td className="border p-1">{row.year || '-'}</td>
                            <td className="border p-1">{row.day !== undefined ? `Dia ${row.day + 1}` : '-'}</td>
                            <td className="border p-1">{row.hour}:00</td>
                            <td className="border p-1 font-medium">{row.temperature.toFixed(1)}</td>
                            <td className="border p-1">{Math.round(row.radiation_horizontal)}</td>
                            <td className="border p-1">{Math.round(row.radiation_direct)}</td>
                            <td className="border p-1">{Math.round(row.radiation_diffuse)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Erro no parse */}
          {parseResult && !parseResult.success && (
            <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded-lg p-4">
              <AlertTriangle className="w-5 h-5" />
              <span>{parseResult.message}</span>
            </div>
          )}
        </CardContent>
      )}

      {/* Estado colapsado */}
      {!expanded && dataLoaded && (
        <CardContent className="pt-0">
          <div className="flex items-center gap-4 text-sm">
            <Badge className={tmyResult ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}>
              {tmyResult ? `TMY: ${tmyResult.stats.totalHours}h` : `${tmyData.length.toLocaleString()} registros`}
            </Badge>
            <span className="text-gray-500 text-xs">
              {tmyResult 
                ? `${tmyResult.stats.yearsAnalyzed} anos → TMY` 
                : 'Dados aplicados aos cálculos'}
            </span>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ==================== Funções utilitárias ====================

function detectDelimiter(text) {
  const firstLine = text.split('\n')[0];
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  if (tabCount > commaCount && tabCount > semiCount) return '\t';
  if (semiCount > commaCount && semiCount > tabCount) return ';';
  return ',';
}

function parseCSV(text, delimiter = ',') {
  const rawLines = text.trim().split('\n');
  
  // Encontra a linha de cabeçalho (a que contém nomes de colunas conhecidos)
  const headerKeywords = [
    'data', 'date', 'medicao',
    'hora', 'hour',
    'temperatura', 'temperature', 'bulbo', 'seco',
    'radiacao', 'radiation', 'global', 'ghi', 'kj',
    'umidade', 'humidity', 'relativa', 'rh',
    'vento', 'wind', 'velocidade', 'velocidade', 'ws'
  ];
  
  let headerLineIdx = -1;
  let maxScore = 0;
  
  for (let i = 0; i < Math.min(rawLines.length, 30); i++) {
    const line = rawLines[i].trim();
    if (!line || line.startsWith('#')) continue;
    
    const cells = line.split(delimiter).map(c => 
      c.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    );
    
    let score = 0;
    cells.forEach(cell => {
      headerKeywords.forEach(kw => {
        if (cell.includes(kw)) score++;
      });
    });
    
    if (score > maxScore && score >= 3) {
      maxScore = score;
      headerLineIdx = i;
    }
  }
  
  if (headerLineIdx === -1) {
    // Fallback: assume primeira linha é o cabeçalho
    headerLineIdx = 0;
  }
  
  const headers = rawLines[headerLineIdx].split(delimiter).map(h => 
    h.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  );
  
  // Detecta se radiação está em Kj/m² (INMET) para converter depois
  const isRadiationKj = headers.some(h => h.includes('kj'));
  
  // Extrai metadados da estação (linhas antes do cabeçalho)
  const metadata = {};
  for (let i = 0; i < headerLineIdx; i++) {
    const line = rawLines[i].trim();
    if (!line) continue;
    const cells = line.split(delimiter).map(c => c.trim());
    
    // Procura padrões como "Nome: VALOR" ou "Latitude: VALOR"
    const joined = cells.join(' ').replace(/["']/g, '');
    
    const nameMatch = joined.match(/(?:nome|name|estação|estacao|station)[:\s]+(.+)/i);
    if (nameMatch && !metadata.name) metadata.name = nameMatch[1].trim();
    
    const latMatch = joined.match(/(?:latitude|lat)[:\s]+([\-\d.,]+)/i);
    if (latMatch && !metadata.latitude) {
      const lat = parseFloat(latMatch[1].replace(',', '.'));
      if (!isNaN(lat)) metadata.latitude = lat;
    }
    
    const lonMatch = joined.match(/(?:longitude|long|lon)[:\s]+([\-\d.,]+)/i);
    if (lonMatch && !metadata.longitude) {
      const lon = parseFloat(lonMatch[1].replace(',', '.'));
      if (!isNaN(lon)) metadata.longitude = lon;
    }
    
    const altMatch = joined.match(/(?:altitude|alt)[:\s]+([\-\d.,]+)/i);
    if (altMatch && !metadata.altitude) {
      const alt = parseFloat(altMatch[1].replace(',', '.'));
      if (!isNaN(alt)) metadata.altitude = alt;
    }
    
    const codeMatch = joined.match(/(?:codigo|código|code)[:\s]+([A-Za-z0-9]+)/i);
    if (codeMatch && !metadata.code) metadata.code = codeMatch[1].trim();
  }

  const data = [];
  
  for (let i = headerLineIdx + 1; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line || line.startsWith('#')) continue;
    
    const values = line.split(delimiter);
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx]?.trim() || '';
    });
    
    // Pula linhas que parecem ser metadados (poucas colunas ou texto não-numérico)
    const numericCount = Object.values(row).filter(v => v && !isNaN(parseFloat(v.replace(',', '.')))).length;
    if (numericCount < 1) continue;
    
    data.push(row);
  }
  
  return { headers, data, isRadiationKj, metadata };
}

function mapToInternalFormat(csvData, headers, isRadiationKj = false) {
  // Busca coluna por palavra-chave (correspondência parcial)
  const findColByKeyword = (keywords) => {
    for (let i = 0; i < headers.length; i++) {
      const h = headers[i];
      for (const kw of keywords) {
        if (h.includes(kw)) return i;
      }
    }
    return -1;
  };

  const idxData = findColByKeyword(['data', 'date']);
  const idxHora = findColByKeyword(['hora', 'hour']);
  const idxTemp = findColByKeyword(['temperatura', 'temperature', 'bulbo', 'seco']);
  const idxGhi = findColByKeyword(['radiacao', 'radiation', 'global', 'ghi']);
  const idxDni = findColByKeyword(['direta', 'direct', 'dni']);
  const idxDhi = findColByKeyword(['difusa', 'diffuse', 'dhi']);
  const idxWs = findColByKeyword(['vento', 'wind', 'velocidade']);
  const idxRh = findColByKeyword(['umidade', 'humidity', 'relativa', 'rh']);

  // Se idxDni for igual ao idxGhi (mesma coluna detectada), desconsidera
  const realIdxDni = (idxDni >= 0 && idxDni !== idxGhi) ? idxDni : -1;
  const realIdxDhi = (idxDhi >= 0 && idxDhi !== idxGhi && idxDhi !== realIdxDni) ? idxDhi : -1;

  // Fator de conversão: Kj/m² → W/m² (1 Kj/m²/h = 1000/3600 W/m² ≈ 0.2778)
  const KJ_TO_W = 1000 / 3600;

  return csvData.map((row, idx) => {
    const rowValues = Object.values(row);
    let year, day, month;

    // Parse da data (aceita DD/MM/YYYY e YYYY-MM-DD)
    if (idxData >= 0 && rowValues[idxData]) {
      const dateStr = rowValues[idxData].trim();
      let parsedDate = null;
      
      // Tenta DD/MM/YYYY
      const ddmmyyyy = dateStr.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
      if (ddmmyyyy) {
        parsedDate = new Date(`${ddmmyyyy[3]}-${ddmmyyyy[2].padStart(2,'0')}-${ddmmyyyy[1].padStart(2,'0')}T12:00:00`);
      } else {
        // Tenta YYYY-MM-DD
        parsedDate = new Date(dateStr.split(' ')[0] + 'T12:00:00');
      }
      
      if (parsedDate && !isNaN(parsedDate.getTime())) {
        year = parsedDate.getFullYear();
        const start = new Date(year, 0, 0);
        day = Math.floor((parsedDate - start) / (1000 * 60 * 60 * 24)) - 1;
        month = parsedDate.getMonth();
      }
    }

    if (day === undefined || isNaN(day)) {
      day = Math.floor(idx / 24);
      month = Math.floor(day / 30.44);
      year = 2000;
    }

    // Parse da hora (aceita 0-23 e 0000-2300)
    let hour = idx % 24;
    if (idxHora >= 0 && rowValues[idxHora]) {
      const horaStr = rowValues[idxHora].trim();
      if (horaStr.length >= 4) {
        hour = parseInt(horaStr.substring(0, 2));
      } else {
        hour = parseInt(horaStr);
      }
    }

    // Temperatura - com validação de faixa razoável (-50°C a 60°C)
    let temperature = 25;
    if (idxTemp >= 0 && rowValues[idxTemp]) {
      const val = parseFloat(rowValues[idxTemp].replace(',', '.'));
      if (!isNaN(val) && val >= -50 && val <= 60) {
        temperature = val;
      }
    }

    // Radiação horizontal
    let radiation_horizontal = 0;
    if (idxGhi >= 0 && rowValues[idxGhi]) {
      const val = parseFloat(rowValues[idxGhi].replace(',', '.'));
      if (!isNaN(val)) {
        radiation_horizontal = Math.max(0, val); // Remove negativos noturnos
        if (isRadiationKj) {
          radiation_horizontal = Math.round(radiation_horizontal * KJ_TO_W);
        }
      }
    }

    // Radiação direta
    let radiation_direct = 0;
    if (realIdxDni >= 0 && rowValues[realIdxDni]) {
      const val = parseFloat(rowValues[realIdxDni].replace(',', '.'));
      if (!isNaN(val)) {
        radiation_direct = Math.max(0, val);
        if (isRadiationKj) radiation_direct = Math.round(radiation_direct * KJ_TO_W);
      }
    }

    // Radiação difusa
    let radiation_diffuse = 0;
    if (realIdxDhi >= 0 && rowValues[realIdxDhi]) {
      const val = parseFloat(rowValues[realIdxDhi].replace(',', '.'));
      if (!isNaN(val)) {
        radiation_diffuse = Math.max(0, val);
        if (isRadiationKj) radiation_diffuse = Math.round(radiation_diffuse * KJ_TO_W);
      }
    }

    // Velocidade do vento
    let wind_speed = 3;
    if (idxWs >= 0 && rowValues[idxWs]) {
      const val = parseFloat(rowValues[idxWs].replace(',', '.'));
      if (!isNaN(val) && val >= 0 && val <= 50) wind_speed = val;
    }

    // Umidade relativa
    let relative_humidity = 60;
    if (idxRh >= 0 && rowValues[idxRh]) {
      const val = parseFloat(rowValues[idxRh].replace(',', '.'));
      if (!isNaN(val) && val >= 0 && val <= 100) relative_humidity = val;
    }

    return {
      index: idx,
      year: year || 2000,
      day: Math.max(0, Math.min(364, day)),
      hour: Math.max(0, Math.min(23, hour)),
      month: Math.max(0, Math.min(11, month)),
      temperature: isNaN(temperature) ? 25 : temperature,
      temperaturaExterna: isNaN(temperature) ? 25 : temperature,
      radiation_horizontal: isNaN(radiation_horizontal) ? 0 : radiation_horizontal,
      radiation_direct: isNaN(radiation_direct) ? 0 : radiation_direct,
      radiation_diffuse: isNaN(radiation_diffuse) ? 0 : radiation_diffuse,
      wind_speed: isNaN(wind_speed) ? 3 : wind_speed,
      relative_humidity: isNaN(relative_humidity) ? 60 : relative_humidity
    };
  });
}