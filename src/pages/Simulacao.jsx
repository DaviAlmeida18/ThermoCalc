import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, ArrowLeft, Check, Loader2, Play, Save } from 'lucide-react';
import FonteClima from '@/components/simulation/FonteClima';
import Comodos from '@/components/simulation/Comodos';
import Relatorio from '@/components/simulation/Relatorio';
import SerieHoraria from '@/components/simulation/SerieHoraria';
import {
  estatisticasClima, salvarClimaEmArquivo, carregarClimaDeArquivo
} from '@/lib/clima';
import { simularSimulacao } from '@/lib/simulacao';
import { isLocalPreview, obterSimulacaoLocal, salvarSimulacaoLocal } from '@/lib/localData';

export default function Simulacao() {
  const localPreview = isLocalPreview();
  const [simulacaoId, setSimulacaoId] = useState(null);
  const [nome, setNome] = useState('Nova simulação');
  const [latitude, setLatitude] = useState(-23.55);
  const [longitude, setLongitude] = useState(-46.63);
  const [fonte, setFonte] = useState('pvgis');
  const [clima, setClima] = useState(null);
  const [climaFileUri, setClimaFileUri] = useState(null);
  const [comodos, setComodos] = useState([]);
  const [resultados, setResultados] = useState(null);
  const [aba, setAba] = useState('clima');
  const [carregando, setCarregando] = useState(true);
  const [simulando, setSimulando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    const iniciar = async () => {
      try {
        if (localPreview) {
          const simId = new URLSearchParams(window.location.search).get('sim');
          const registro = simId ? obterSimulacaoLocal(simId) : null;
          if (registro) {
            setSimulacaoId(registro.id);
            setNome(registro.nome || 'Simulação local');
            setLatitude(registro.location?.latitude ?? -23.55);
            setLongitude(registro.location?.longitude ?? -46.63);
            setFonte(registro.climaFonte || 'pvgis');
            setComodos(registro.comodos || []);
            setClima(registro.clima || []);
            if (registro.resultados && Object.keys(registro.resultados).length > 0 && registro.resumoConjunto?.comodos) {
              setResultados({ porComodo: registro.resultados, conjunto: registro.resumoConjunto });
            }
          }
          return;
        }

        const usuario = await base44.auth.me();
        if (!ativo || !usuario) return;

        const simId = new URLSearchParams(window.location.search).get('sim');
        if (!simId) return;

        const registro = await base44.entities.Simulacao.get(simId);
        if (!ativo || !registro) return;

        setSimulacaoId(registro.id);
        setNome(registro.nome || 'Simulação');
        setLatitude(registro.location?.latitude ?? -23.55);
        setLongitude(registro.location?.longitude ?? -46.63);
        setFonte(registro.climaFonte || 'pvgis');
        setComodos(registro.comodos || []);
        setClimaFileUri(registro.climaFileUri || null);

        if (registro.climaFileUri) {
          const dados = await carregarClimaDeArquivo(registro.climaFileUri);
          if (ativo) setClima(dados);
        }
        if (registro.resultados && Object.keys(registro.resultados).length > 0 && registro.resumoConjunto?.comodos) {
          setResultados({ porComodo: registro.resultados, conjunto: registro.resumoConjunto });
        }
      } catch (e) {
        const status = e?.status || e?.response?.status;
        if (status === 401) {
          base44.auth.redirectToLogin(window.location.href);
          return;
        }
        if (ativo) setErro('Não foi possível abrir a simulação salva.');
      } finally {
        if (ativo) setCarregando(false);
      }
    };

    iniciar();
    return () => { ativo = false; };
  }, []);

  const alterarClima = (dados) => {
    setClima(dados);
    setClimaFileUri(null);
    setResultados(null);
  };

  const alterarComodos = (lista) => {
    setComodos(lista);
    setResultados(null);
  };

  const simular = () => {
    if (!clima?.length) {
      setErro('Importe um banco meteorológico antes de simular.');
      setAba('clima');
      return;
    }
    if (comodos.length === 0) {
      setErro('Adicione pelo menos um cômodo antes de simular.');
      setAba('comodos');
      return;
    }

    setErro('');
    setSimulando(true);
    setTimeout(() => {
      try {
        setResultados(simularSimulacao(comodos, clima));
        setAba('relatorio');
      } catch (e) {
        setErro('Falha na simulação: ' + e.message);
      }
      setSimulando(false);
    }, 60);
  };

  const salvar = async () => {
    setSalvando(true);
    setErro('');
    try {
      let uri = climaFileUri;
      if (clima?.length && !uri && !localPreview) {
        uri = await salvarClimaEmArquivo(clima);
      }

      const dados = {
        nome,
        location: { latitude, longitude },
        climaFonte: fonte,
        climaMeta: clima?.length
          ? { ...estatisticasClima(clima), fonte, atualizadoEm: new Date().toISOString() }
          : {},
        climaFileUri: uri || '',
        clima: localPreview ? clima || [] : undefined,
        comodos,
        resultados: resultados?.porComodo || {},
        resumoConjunto: resultados?.conjunto || {},
        status: resultados ? 'simulado' : 'rascunho'
      };

      if (localPreview) {
        const salva = salvarSimulacaoLocal({ ...dados, id: simulacaoId || undefined });
        setSimulacaoId(salva.id);
      } else if (simulacaoId) {
        await base44.entities.Simulacao.update(simulacaoId, dados);
      } else {
        const criada = await base44.entities.Simulacao.create(dados);
        setSimulacaoId(criada.id);
      }

      setClimaFileUri(uri);
      setSalvo(true);
      setTimeout(() => setSalvo(false), 2500);
    } catch (e) {
      setErro('Não foi possível salvar: ' + e.message);
    }
    setSalvando(false);
  };

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white px-6 py-5 shadow-md">
        <div className="max-w-7xl mx-auto space-y-3">
          <Link to="/Projetos" className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white">
            <ArrowLeft className="w-3 h-3" />
            Voltar aos projetos
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[260px]">
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="bg-slate-900/40 border-slate-600 text-white text-xl font-semibold h-11 max-w-md placeholder:text-slate-400"
                placeholder="Nome da simulação"
              />
              <p className="text-xs text-slate-400 mt-1">
                Estúdio de simulação multi-cômodos · {comodos.length} cômodos ·{' '}
                {clima?.length ? `${clima.length.toLocaleString('pt-BR')} horas de clima` : 'sem clima'}
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={salvar} disabled={salvando}
                className="bg-transparent border-slate-500 text-white hover:bg-slate-600 hover:text-white">
                {salvando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : salvo ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {salvo ? 'Salvo' : 'Salvar'}
              </Button>
              <Button onClick={simular} disabled={simulando} className="bg-orange-500 hover:bg-orange-600">
                {simulando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                {simulando ? 'Simulando...' : 'Simular'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-4">
        {erro && (
          <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <Tabs value={aba} onValueChange={setAba}>
          <TabsList className="grid grid-cols-4 w-full max-w-xl">
            <TabsTrigger value="clima">1. Clima</TabsTrigger>
            <TabsTrigger value="comodos">2. Cômodos</TabsTrigger>
            <TabsTrigger value="relatorio">3. Relatório</TabsTrigger>
            <TabsTrigger value="horaria">4. Hora a hora</TabsTrigger>
          </TabsList>

          <TabsContent value="clima" className="mt-4">
            <FonteClima
              latitude={latitude}
              longitude={longitude}
              onLocalChange={({ latitude: lat, longitude: lon }) => { setLatitude(lat); setLongitude(lon); }}
              clima={clima}
              onClimaChange={alterarClima}
              fonte={fonte}
              onFonteChange={setFonte}
            />
          </TabsContent>

          <TabsContent value="comodos" className="mt-4">
            <Comodos comodos={comodos} onChange={alterarComodos} resultados={resultados?.porComodo} />
          </TabsContent>

          <TabsContent value="relatorio" className="mt-4">
            <Relatorio comodos={comodos} resultados={resultados} clima={clima} />
          </TabsContent>

          <TabsContent value="horaria" className="mt-4">
            <SerieHoraria comodos={comodos} clima={clima} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
