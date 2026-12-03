import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Calculator, Calendar, FileSpreadsheet, TrendingUp, CloudDownload } from "lucide-react";
import ScheduleAndLocation from '../components/thermal/ScheduleAndLocation';
import EnvironmentForm from '../components/thermal/EnvironmentForm';
import ResultsPanel from '../components/thermal/ResultsPanel';
import TimelineChart from '../components/thermal/TimelineChart';
import HourlyReport from '../components/thermal/HourlyReport';
import BinHoursTable from '../components/thermal/BinHoursTable';
import MonthlyChart from '../components/thermal/MonthlyChart';
import { calculatePeriodThermalLoad } from '../components/thermal/ThermalCalculations';
import { calculateAnnualThermalLoad } from '../components/thermal/AnnualCalculation';
import { calculateBinHours, filterOperatingHours } from '../components/thermal/BinHoursCalculator';
import ExportClimateData from '../components/thermal/ExportClimateData';
import CalculationMemorial from '../components/thermal/CalculationMemorial';
import SelecaoEquipamento from '../components/thermal/SelecaoEquipamento';
import ISO16358Calculator from '../components/thermal/ISO16358Calculator';
import RelatorioFinalSimulacao from '../components/thermal/RelatorioFinalSimulacao';
import ExportTabPdfButton from '../components/thermal/ExportTabPdfButton';
import TMYDataUploader from '../components/thermal/TMYDataUploader';
import { Save, Trash2, Eye, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import ExportProjectReport from '../components/thermal/ExportProjectReport';
import { importarPvgis } from '@/lib/clima';
import { ORIENTATIONS } from '../components/thermal/MaterialsData';
import { isLocalPreview, obterProjetoLocal, atualizarProjetoLocal } from '@/lib/localData';

export default function CargaTermica() {
  // Pega ID do projeto da URL
  const urlParams = new URLSearchParams(window.location.search);
  const projetoId = urlParams.get('projeto');
  const localPreview = isLocalPreview();
  const queryClient = useQueryClient();

  const [location, setLocation] = useState({ latitude: -23.55, longitude: -46.63 });
  const [dateRange, setDateRange] = useState({ inicio: '2025-01-15', fim: '2025-01-15' });
  const [timeRange, setTimeRange] = useState({ inicio: '08:00', fim: '18:00' });
  const [selectedFaces, setSelectedFaces] = useState(['N', 'L', 'O']);
  
  const [geometria, setGeometria] = useState({ comprimento: 5, largura: 4, altura: 2.8 });
  const [paredes, setParedes] = useState([
    { orientacao: 'N', material: 'parede_1', acabamento: 'pintura_clara', area: 14, incidencia_solar: true },
    { orientacao: 'S', material: 'parede_1', acabamento: 'pintura_clara', area: 14, incidencia_solar: false },
    { orientacao: 'L', material: 'parede_1', acabamento: 'pintura_clara', area: 11.2, incidencia_solar: true },
    { orientacao: 'O', material: 'parede_1', acabamento: 'pintura_clara', area: 11.2, incidencia_solar: true }
  ]);
  const [teto, setTeto] = useState({ material: 'cobertura_1', acabamento: 'pintura_branca', area: 20, incidencia_solar: true });
  const [piso, setPiso] = useState({ material: 'ceramica', area: 20 });
  const [janelas, setJanelas] = useState([
    { orientacao: 'N', tipo_vidro: 'clear_6mm', largura: 1.5, altura: 1.2, coeficiente_sombreamento: 1.0 }
  ]);
  const [ocupacao, setOcupacao] = useState({
    numero_pessoas: 2,
    renovacoes_ar: 1,
    vazao_ar: 180, // 9 m³/h por m² para área de 20m²
    potencia_iluminacao: 10,
    potencia_equipamentos: 15
  });
  const [temperaturaConforto, setTemperaturaConforto] = useState(24);
  
  // Horário de operação do AC
  const [operatingSchedule, setOperatingSchedule] = useState({
    horaInicio: 8,
    horaFim: 18,
    diasSemana: [1, 2, 3, 4, 5], // Seg a Sex
    mesesAtivos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] // Todos os meses
  });
  
  const [resultados, setResultados] = useState(null);
  const [annualResults, setAnnualResults] = useState(null);
  const [binHoursData, setBinHoursData] = useState(null);
  const [climateData, setClimateData] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isCalculatingAnnual, setIsCalculatingAnnual] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('detalhado');
  const [selectedAirConditioner, setSelectedAirConditioner] = useState(null);
  
  // Cenários salvos
  const [savedScenarios, setSavedScenarios] = useState([]);
  const [savedBinScenarios, setSavedBinScenarios] = useState([]);
  const [scenarioName, setScenarioName] = useState('');
  const [addedEquipments, setAddedEquipments] = useState([]);
  const [tmyUploadedData, setTmyUploadedData] = useState(null);
  const [isImportingPVGIS, setIsImportingPVGIS] = useState(false);
  const [pvgisMessage, setPvgisMessage] = useState('');

  // Carrega dados do projeto
  const { data: projeto } = useQuery({
    queryKey: ['projeto', projetoId],
    queryFn: () => {
      if (localPreview) return Promise.resolve(obterProjetoLocal(projetoId));
      return base44.entities.Projeto.filter({ id: projetoId }).then((data) => data[0] || null);
    },
    enabled: !!projetoId,
    select: (data) => Array.isArray(data) ? data[0] : data
  });

  // Mutation para salvar projeto
  const saveMutation = useMutation({
    mutationFn: (data) => localPreview
      ? Promise.resolve(atualizarProjetoLocal(projetoId, data))
      : base44.entities.Projeto.update(projetoId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projeto', projetoId] });
      alert('Projeto salvo com sucesso!');
    }
  });

  // Carrega dados do projeto quando disponível
  useEffect(() => {
    if (projeto) {
      setLocation(projeto.location || { latitude: -23.55, longitude: -46.63 });
      setGeometria(projeto.geometria || { comprimento: 5, largura: 4, altura: 2.8 });
      setParedes(projeto.paredes || []);
      setTeto(projeto.teto || {});
      setPiso(projeto.piso || {});
      setJanelas(projeto.janelas || []);
      setOcupacao(projeto.ocupacao || {});
      setTemperaturaConforto(projeto.temperaturaConforto || 24);
      setOperatingSchedule(projeto.operatingSchedule || {});
      setSavedScenarios(projeto.savedScenarios || []);
      setSavedBinScenarios(projeto.savedBinScenarios || []);
      setAddedEquipments(projeto.addedEquipments || []);
      if (projeto.resultados) setResultados(projeto.resultados);
      if (projeto.annualResults) setAnnualResults(projeto.annualResults);
      if (projeto.binHoursData) setBinHoursData(projeto.binHoursData);
    }
  }, [projeto?.id]);

  useEffect(() => {
    const area = geometria.comprimento * geometria.largura;
    setTeto(prev => ({ ...prev, area }));
    setPiso(prev => ({ ...prev, area }));
  }, [geometria.comprimento, geometria.largura]);

  const getCalculationParams = () => ({
    geometria,
    // Cada parede controla sua própria exposição solar. O fallback true preserva
    // projetos antigos que ainda não possuíam o campo incidencia_solar.
    paredes: paredes.map(p => ({
      ...p,
      incidencia_solar: p.incidencia_solar !== false
    })),
    teto,
    piso,
    janelas,
    ocupacao: {
      ...ocupacao,
      potencia_iluminacao: ocupacao.potencia_iluminacao * geometria.comprimento * geometria.largura,
      potencia_equipamentos: ocupacao.potencia_equipamentos * geometria.comprimento * geometria.largura
    },
    temperaturaConforto
  });

  const importarTMYPVGIS = async () => {
    setIsImportingPVGIS(true);
    setPvgisMessage('Consultando o TMY e as orientações exatas no PVGIS pelo proxy local...');
    try {
      const valoresOrientados = new Set([
        ...selectedFaces,
        ...paredes.map((parede) => parede.orientacao).filter(Boolean),
        ...janelas.map((janela) => janela.orientacao).filter(Boolean)
      ]);
      const orientacoes = ORIENTATIONS.filter((orientacao) => valoresOrientados.has(orientacao.value));
      const dados = await importarPvgis(location.latitude, location.longitude, {
        orientacoes,
        orientationYear: 2020
      });
      setTmyUploadedData(dados);
      setClimateData(dados);
      setPvgisMessage(`TMY e ${orientacoes.length} orientação(ões) PVGIS importados: ${dados.length.toLocaleString('pt-BR')} horas.`);
    } catch (error) {
      setPvgisMessage(`Erro ao importar o TMY do PVGIS: ${error.message}`);
    } finally {
      setIsImportingPVGIS(false);
    }
  };

  const calcularDiario = () => {
    setIsCalculating(true);
    
    setTimeout(() => {
      const horaInicio = parseInt(timeRange.inicio.split(':')[0]);
      const horaFim = parseInt(timeRange.fim.split(':')[0]);
      
      // Calcula período entre datas (pode cruzar anos)
      const startDate = new Date(dateRange.inicio);
      const endDate = new Date(dateRange.fim);
      
      // Dia do ano para TMY (0-364)
      const getYearDay = (date) => {
        const start = new Date(date.getFullYear(), 0, 0);
        const diff = date - start;
        const oneDay = 1000 * 60 * 60 * 24;
        return Math.floor(diff / oneDay) - 1;
      };
      
      const startDay = getYearDay(startDate);
      const endDay = getYearDay(endDate);
      
      // Calcula número de dias entre as datas
      const daysDiff = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
      
      // Prioridade: arquivo climático carregado > TMY obtido pelo PVGIS.
      let sourceData;
      if (tmyUploadedData && tmyUploadedData.length > 0) {
        sourceData = tmyUploadedData;
      } else if (climateData && climateData.length > 0) {
        sourceData = climateData;
      } else {
        setIsCalculating(false);
        alert('Importe o TMY do PVGIS ou um arquivo climático antes de calcular. Dados sintéticos não são usados.');
        return;
      }
      
      let periodData = [];
      
      // Se período cruza o ano OU é maior que 365 dias, pega todos os dias necessários
      if (daysDiff > 365 || (startDay > endDay && daysDiff > 0)) {
        // Período completo (inclui toda virada de ano)
        for (let i = 0; i <= daysDiff; i++) {
          const currentDay = (startDay + i) % 365;
          const dayData = sourceData.filter(d => 
            d.day === currentDay && 
            d.hour >= horaInicio && 
            d.hour < horaFim
          ).map(d => ({
            ...d,
            day: startDay + i // Mantém sequência de dias real
          }));
          periodData = periodData.concat(dayData);
        }
      } else {
        // Mesmo ano ou período normal
        periodData = sourceData.filter(d => 
          d.day >= startDay && 
          d.day <= endDay && 
          d.hour >= horaInicio && 
          d.hour < horaFim
        );
      }

      const resultado = calculatePeriodThermalLoad(getCalculationParams(), periodData);

      setResultados(resultado);
      setIsCalculating(false);
    }, 500);
  };

  const calcularAnual = async () => {
    // Define automaticamente as datas para o último ano
    setDateRange({ inicio: '2025-01-01', fim: '2025-12-31' });
    
    setIsCalculatingAnnual(true);
    setProgress(0);
    
    try {
      const params = getCalculationParams();
      
      // Calcula carga térmica para todas as 8760 horas usando PVGIS
      const annualData = await calculateAnnualThermalLoad(
        params, 
        location.latitude,
        location.longitude,
        (p) => setProgress(p),
        tmyUploadedData
      );
      
      setAnnualResults(annualData);
      
      // Usa dados PVGIS como dados climáticos
      setClimateData(annualData.pvgisData || []);
      
      // Também define resultados diários com dados completos
      const periodData = filterOperatingHours(annualData.pvgisData, operatingSchedule);
      const resultado = calculatePeriodThermalLoad(getCalculationParams(), periodData);
      setResultados(resultado);
      
      // Usa dados TMY do PVGIS para BIN Hours (já são médias representativas de longo prazo)
      const climateDataForBin = annualData.pvgisData || [];
      
      // Filtra apenas horas de operação do AC
      const operatingHoursData = filterOperatingHours(climateDataForBin, operatingSchedule);
      
      const binHours = calculateBinHours(operatingHoursData, 1, temperaturaConforto);
      setBinHoursData(binHours);
      
      setIsCalculatingAnnual(false);
      setProgress(100);
    } catch (error) {
      console.error('Erro no cálculo anual:', error);
      setIsCalculatingAnnual(false);
    }
  };

  // Salva todo o projeto
  const saveProject = () => {
    if (!projetoId) {
      alert('Este projeto ainda não foi criado!');
      return;
    }

    saveMutation.mutate({
      location,
      geometria,
      paredes,
      teto,
      piso,
      janelas,
      ocupacao,
      temperaturaConforto,
      operatingSchedule,
      savedScenarios,
      savedBinScenarios,
      addedEquipments,
      savedPerformanceCalculations: savedCalculations,
      resultados,
      annualResults,
      binHoursData
    });
  };

  // Sincroniza savedCalculations do ISO16358Calculator
  const [savedCalculations, setSavedCalculations] = React.useState(projeto?.savedPerformanceCalculations || []);

  const saveScenario = () => {
    if (!scenarioName.trim()) {
      alert('Digite um nome para o cenário!');
      return;
    }
    if (!resultados) {
      alert('Calcule primeiro para salvar um cenário!');
      return;
    }
    
      const scenario = {
        id: Date.now(),
        name: scenarioName,
        timestamp: new Date().toLocaleString('pt-BR'),
        location,
        geometria,
        paredes,
        teto,
        piso,
        janelas,
        ocupacao,
        temperaturaConforto,
        operatingSchedule,
        resultados
    };
    
    const newScenarios = [...savedScenarios, scenario];
    setSavedScenarios(newScenarios);
    setScenarioName('');
    alert('Cenário salvo! Não esqueça de clicar em "Salvar Projeto" para persistir as alterações.');
  };

  const loadScenario = (scenario) => {
    setLocation(scenario.location);
    setGeometria(scenario.geometria);
    setParedes(scenario.paredes);
    setTeto(scenario.teto);
    setPiso(scenario.piso);
    setJanelas(scenario.janelas);
    setOcupacao(scenario.ocupacao);
    setTemperaturaConforto(scenario.temperaturaConforto);
    setOperatingSchedule(scenario.operatingSchedule);
    setResultados(scenario.resultados);
  };

  const deleteScenario = (id) => {
    if (confirm('Deseja realmente excluir este cenário?')) {
      setSavedScenarios(savedScenarios.filter(s => s.id !== id));
      alert('Cenário excluído! Não esqueça de clicar em "Salvar Projeto" para persistir as alterações.');
    }
  };

  const saveBinScenario = () => {
    if (!scenarioName.trim()) {
      alert('Digite um nome para o cenário BIN!');
      return;
    }
    if (!binHoursData) {
      alert('Gere a tabela BIN primeiro!');
      return;
    }
    
      const scenario = {
        id: Date.now(),
        name: scenarioName,
        timestamp: new Date().toLocaleString('pt-BR'),
        location,
        operatingSchedule,
        temperaturaConforto,
        binHoursData,
        annualResults
    };
    
    const newBinScenarios = [...savedBinScenarios, scenario];
    setSavedBinScenarios(newBinScenarios);
    setScenarioName('');
    alert('Cenário BIN salvo! Não esqueça de clicar em "Salvar Projeto" para persistir as alterações.');
  };

  const loadBinScenario = (scenario) => {
    setLocation(scenario.location);
    setOperatingSchedule(scenario.operatingSchedule);
    setBinHoursData(scenario.binHoursData);
    setAnnualResults(scenario.annualResults);
  };

  const deleteBinScenario = (id) => {
    if (confirm('Deseja realmente excluir este cenário BIN?')) {
      setSavedBinScenarios(savedBinScenarios.filter(s => s.id !== id));
      alert('Cenário BIN excluído! Não esqueça de clicar em "Salvar Projeto" para persistir as alterações.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 shadow-md">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <Link to={createPageUrl('Projetos')}>
                  <Button variant="ghost" size="sm" className="text-white hover:bg-orange-600">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold">{projeto?.nome || 'Calculadora de Carga Térmica'}</h1>
                  <p className="text-orange-100 text-sm">
                    {projeto?.descricao || 'Análise detalhada para dimensionamento de ar condicionado'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <ExportProjectReport projeto={projeto} />
              <Button 
                onClick={saveProject}
                disabled={!projetoId || saveMutation.isPending}
                className="bg-white text-orange-600 hover:bg-orange-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {saveMutation.isPending ? 'Salvando...' : 'Salvar Projeto'}
              </Button>
            </div>
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-orange-400/30">
              <TabsTrigger value="detalhado" className="data-[state=active]:bg-white data-[state=active]:text-orange-600">
                <Calculator className="w-4 h-4 mr-2" />
                Cálculo Detalhado
              </TabsTrigger>
              <TabsTrigger value="bin" className="data-[state=active]:bg-white data-[state=active]:text-orange-600">
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                BIN Hours (ISO 16358)
              </TabsTrigger>
              <TabsTrigger value="equipamento" className="data-[state=active]:bg-white data-[state=active]:text-orange-600">
                <Calendar className="w-4 h-4 mr-2" />
                Seleção de Equipamento
              </TabsTrigger>
              <TabsTrigger value="performance" className="data-[state=active]:bg-white data-[state=active]:text-orange-600">
                <TrendingUp className="w-4 h-4 mr-2" />
                Performance Sazonal
              </TabsTrigger>
              <TabsTrigger value="relatorio" className="data-[state=active]:bg-white data-[state=active]:text-orange-600">
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Relatório Final
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Upload de banco de dados TMY */}
        <Card className="mb-4 border-blue-200 bg-blue-50/30">
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-blue-900">Importar clima real do PVGIS</div>
              <div className="text-sm text-blue-700">Usa a latitude e longitude informadas e carrega o TMY de 8.760 horas pelo proxy local.</div>
            </div>
            <Button onClick={importarTMYPVGIS} disabled={isImportingPVGIS} className="bg-blue-600 hover:bg-blue-700">
              <CloudDownload className="w-4 h-4 mr-2" />
              {isImportingPVGIS ? 'Importando PVGIS...' : 'Importar TMY do PVGIS'}
            </Button>
            {pvgisMessage && (
              <div className={`w-full text-sm ${pvgisMessage.startsWith('Erro') ? 'text-red-700' : 'text-blue-700'}`}>
                {pvgisMessage}
              </div>
            )}
          </CardContent>
        </Card>

        <TMYDataUploader 
          onDataLoaded={setTmyUploadedData}
          tmyData={tmyUploadedData}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* CÁLCULO DETALHADO (UNIFICADO) */}
          <TabsContent value="detalhado" className="space-y-4 mt-0">
            <div className="flex justify-end print:hidden"><ExportTabPdfButton tabName="Cálculo detalhado" /></div>
            {/* Cenários Salvos */}
            {savedScenarios.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cenários Salvos ({savedScenarios.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {savedScenarios.map((scenario) => (
                    <div key={scenario.id} className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">{scenario.name}</div>
                        <div className="text-xs text-gray-600">
                          {scenario.timestamp} • Lat: {scenario.location.latitude.toFixed(2)}, Long: {scenario.location.longitude.toFixed(2)} • 
                          {scenario.geometria.comprimento}x{scenario.geometria.largura}x{scenario.geometria.altura}m • 
                          Carga Máx: {scenario.resultados?.cargaMaxima || 0} W
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => loadScenario(scenario)}>
                          <Eye className="w-4 h-4 mr-1" />
                          Carregar
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteScenario(scenario.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between items-center mb-2">
              <div className="flex gap-2 items-center flex-1 mr-4">
                <Input
                  placeholder="Nome do cenário (ex: Sala 101)"
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                  className="max-w-xs"
                />
                <Button 
                  onClick={saveScenario}
                  variant="outline"
                  className="border-green-500 text-green-600 hover:bg-green-50"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Cenário
                </Button>
              </div>
              <div className="flex gap-2">
                {annualResults && (
                  <ExportClimateData 
                    climateData={climateData} 
                    latitude={location.latitude} 
                    longitude={location.longitude}
                    selectedFaces={selectedFaces}
                    disabled={isCalculatingAnnual}
                  />
                )}
                <Button 
                  onClick={calcularDiario} 
                  disabled={isCalculating}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  {isCalculating ? 'Calculando...' : 'Calcular'}
                </Button>
                <Button 
                  onClick={calcularAnual} 
                  disabled={isCalculatingAnnual}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {isCalculatingAnnual ? 'Calculando...' : 'Calcular Ano'}
                </Button>
              </div>
            </div>

            {isCalculatingAnnual && (
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center gap-4">
                  <Progress value={progress} className="flex-1" />
                  <span className="text-sm text-gray-600">{Math.round(progress)}%</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">Processando 8.760 horas...</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-4">
                <ScheduleAndLocation
                  location={location}
                  onLocationChange={setLocation}
                  dateRange={dateRange}
                  onDateRangeChange={setDateRange}
                  operatingSchedule={operatingSchedule}
                  onOperatingScheduleChange={setOperatingSchedule}
                  selectedFaces={selectedFaces}
                  onFacesChange={setSelectedFaces}
                />
                <ResultsPanel resultados={resultados} isLoading={isCalculating} />
                {annualResults && (
                  <div className="bg-white p-4 rounded-lg shadow space-y-3">
                    <h3 className="font-semibold text-gray-700">Resumo Anual</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-orange-50 p-2 rounded">
                        <div className="text-xs text-gray-500">Carga Máxima</div>
                        <div className="font-bold text-orange-600">{annualResults.stats.maxLoad} W</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded">
                        <div className="text-xs text-gray-500">Carga Média</div>
                        <div className="font-bold text-blue-600">{Math.round(annualResults.stats.avgLoad)} W</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded">
                        <div className="text-xs text-gray-500">Energia Total</div>
                        <div className="font-bold text-green-600">{Math.round(annualResults.stats.totalEnergy)} kWh</div>
                      </div>
                      <div className="bg-purple-50 p-2 rounded">
                        <div className="text-xs text-gray-500">Horas Resf.</div>
                        <div className="font-bold text-purple-600">{annualResults.stats.coolingHours}h</div>
                      </div>
                    </div>
                    {annualResults.stats.peakHour && (
                      <div className="text-xs text-gray-500">
                        Pico: Dia {annualResults.stats.peakHour.day + 1}, {annualResults.stats.peakHour.hour}:00
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="lg:col-span-2">
                <EnvironmentForm
                  geometria={geometria}
                  onGeometriaChange={setGeometria}
                  paredes={paredes}
                  onParedesChange={setParedes}
                  teto={teto}
                  onTetoChange={setTeto}
                  piso={piso}
                  onPisoChange={setPiso}
                  janelas={janelas}
                  onJanelasChange={setJanelas}
                  ocupacao={ocupacao}
                  onOcupacaoChange={setOcupacao}
                  temperaturaConforto={temperaturaConforto}
                  onTemperaturaConfortoChange={setTemperaturaConforto}
                />
              </div>
            </div>

            {resultados && (
              <div className="space-y-4">
                <TimelineChart 
                  data={resultados.horario} 
                  isLoading={isCalculating}
                  title="Evolução da Carga Térmica"
                />
                <CalculationMemorial 
                  resultados={resultados} 
                  params={{
                    geometria,
                    ocupacao,
                    temperaturaConforto,
                    climaData: { tempMin: 22, tempMax: 32, radiacaoMedia: 800 }
                  }}
                />
                <HourlyReport resultados={resultados} />
              </div>
              )}

              {annualResults && (
              <div className="space-y-4">
                <MonthlyChart stats={annualResults.stats} isLoading={isCalculatingAnnual} />
              </div>
              )}
          </TabsContent>

          {/* SELEÇÃO DE EQUIPAMENTO */}
          <TabsContent value="equipamento" className="space-y-4 mt-0">
            <div className="flex justify-end print:hidden"><ExportTabPdfButton tabName="Seleção de equipamento" /></div>
            <SelecaoEquipamento 
              onSelectEquipment={setSelectedAirConditioner}
              addedEquipments={addedEquipments}
              setAddedEquipments={setAddedEquipments}
            />
          </TabsContent>

          {/* PERFORMANCE SAZONAL */}
          <TabsContent value="performance" className="space-y-4 mt-0">
            <div className="flex justify-end print:hidden"><ExportTabPdfButton tabName="Performance sazonal" /></div>
            <ISO16358Calculator
              addedEquipments={addedEquipments}
              savedBinScenarios={savedBinScenarios}
              savedScenarios={savedScenarios}
              projetoId={projetoId}
              projeto={projeto}
              savedCalculations={savedCalculations}
              setSavedCalculations={setSavedCalculations}
            />
          </TabsContent>

          {/* RELATÓRIO FINAL */}
          <TabsContent value="relatorio" className="space-y-4 mt-0">
            <RelatorioFinalSimulacao
              projeto={projeto}
              location={location}
              geometria={geometria}
              paredes={paredes}
              teto={teto}
              piso={piso}
              janelas={janelas}
              ocupacao={ocupacao}
              temperaturaConforto={temperaturaConforto}
              operatingSchedule={operatingSchedule}
              resultados={resultados}
              annualResults={annualResults}
              binHoursData={binHoursData}
              addedEquipments={addedEquipments}
              savedCalculations={savedCalculations}
              climateData={climateData}
            />
          </TabsContent>

          {/* BIN HOURS */}
          <TabsContent value="bin" className="space-y-4 mt-0">
            <div className="flex justify-end print:hidden"><ExportTabPdfButton tabName="BIN Hours" /></div>
            {/* Cenários BIN Salvos */}
            {savedBinScenarios.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cenários BIN Salvos ({savedBinScenarios.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {savedBinScenarios.map((scenario) => (
                    <div key={scenario.id} className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">{scenario.name}</div>
                        <div className="text-xs text-gray-600">
                          {scenario.timestamp} • Lat: {scenario.location.latitude.toFixed(2)}, Long: {scenario.location.longitude.toFixed(2)} • 
                          {scenario.binHoursData?.bins?.length || 0} faixas de temperatura
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => loadBinScenario(scenario)}>
                          <Eye className="w-4 h-4 mr-1" />
                          Carregar
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteBinScenario(scenario.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between items-center mb-2">
              <div className="flex gap-2 items-center">
                <Input
                  placeholder="Nome do cenário BIN (ex: São Paulo - Centro)"
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                  className="max-w-xs"
                />
                <Button 
                  onClick={saveBinScenario}
                  variant="outline"
                  className="border-green-500 text-green-600 hover:bg-green-50"
                  disabled={!binHoursData}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Cenário BIN
                </Button>
              </div>
              <Button 
                onClick={calcularAnual} 
                disabled={isCalculatingAnnual}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                {isCalculatingAnnual ? 'Gerando...' : 'Gerar Tabela BIN'}
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <ScheduleAndLocation
                location={location}
                onLocationChange={setLocation}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                operatingSchedule={operatingSchedule}
                onOperatingScheduleChange={setOperatingSchedule}
                selectedFaces={selectedFaces}
                onFacesChange={setSelectedFaces}
              />
              
              <div className="lg:col-span-2">
                <BinHoursTable binData={binHoursData} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
