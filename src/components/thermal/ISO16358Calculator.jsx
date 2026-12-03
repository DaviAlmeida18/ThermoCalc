import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calculator, FileText } from 'lucide-react';
import { criarModelo, calcularBins, calcularHorario, PADROES } from '@/lib/iso16358';
import ResultadoSazonal from './ResultadoSazonal';

const cdPresets = [
  { value: '0', label: '0,00 — sem degradação' },
  { value: '0.15', label: '0,15 — baixa degradação' },
  { value: '0.25', label: '0,25 — padrão ISO/modelo' },
  { value: '0.35', label: '0,35 — degradação moderada' },
  { value: '0.5', label: '0,50 — alta degradação' }
];

const boundedNumber = (raw, max) => {
  const parsed = Number(String(raw).replace(',', '.'));
  return Number.isFinite(parsed) ? Math.min(max, Math.max(0, parsed)) : 0;
};

export default function ISO16358Calculator({ addedEquipments = [], savedBinScenarios = [], savedScenarios = [], savedCalculations = [], setSavedCalculations = () => {} }) {
  const [tipo, setTipo] = useState('bin');
  const [eqId, setEqId] = useState('');
  const [cenarioId, setCenarioId] = useState('');
  const [resultado, setResultado] = useState(null);
  const [nome, setNome] = useState('');
  const [coefDegradacao, setCoefDegradacao] = useState(PADROES.CD);
  const [percentualCarga, setPercentualCarga] = useState(100);
  const equipamento = useMemo(() => addedEquipments.find((e, i) => String(e.id || i) === eqId) || addedEquipments[0], [addedEquipments, eqId]);
  const cenarios = tipo === 'bin' ? savedBinScenarios : savedScenarios;
  const cenario = cenarios.find((s, i) => String(s.id || i) === cenarioId) || cenarios[0];

  const calcular = () => {
    if (!equipamento || !cenario) { window.alert('Selecione um equipamento e um cenário.'); return; }
    const cd = boundedNumber(coefDegradacao, 1);
    const participacao = boundedNumber(percentualCarga, 100);
    const temperaturaConforto = Number(cenario.temperaturaConforto ?? PADROES.t0);
    const modelo = criarModelo(equipamento, { ...PADROES, CD: cd, t0: Number.isFinite(temperaturaConforto) ? temperaturaConforto : PADROES.t0 });
    if (!modelo) { window.alert('Dados insuficientes: informe capacidade e potência a 35 °C e as condições requeridas.'); return; }
    const bins = cenario.binHoursData?.bins || cenario.bins || [];
    const horas = cenario.resultados?.horario || cenario.horario || [];
    const operatingSchedule = cenario.operatingSchedule || {};
    const options = { loadFactor: participacao / 100, operatingSchedule };
    const calc = tipo === 'bin' ? calcularBins(modelo, bins, options) : calcularHorario(modelo, horas, options);
    setResultado({ modelo, ...calc, equipamento, cenario: cenario.name || 'Cenário', temperaturaConforto, operatingSchedule, coefDegradacao: cd, percentualCarga: participacao });
  };

  const salvar = () => {
    if (!resultado || !nome.trim()) { window.alert('Informe um nome para salvar o cálculo.'); return; }
    const calculation = {
      id: Date.now(), name: nome.trim(), timestamp: new Date().toLocaleString('pt-BR'),
      tipo: resultado.modelo.variavel ? 'Rotação Variável' : 'Rotação Fixa',
      metodo: tipo === 'bin' ? 'BIN Hours (ISO 16358)' : 'Hora a hora (ISO 16358)',
      ...resultado, coefDegradacao: resultado.coefDegradacao ?? resultado.modelo.CD,
      percentualCarga: resultado.percentualCarga ?? 100,
      CSPF: resultado.resumo.CSPF, consumoAnualKWh: resultado.resumo.CSEC
    };
    setSavedCalculations([...savedCalculations, calculation]);
    setNome('');
  };

  const carregar = (calc) => {
    const cd = boundedNumber(calc.coefDegradacao ?? calc.modelo?.CD ?? PADROES.CD, 1);
    const participacao = boundedNumber(calc.percentualCarga ?? 100, 100);
    setCoefDegradacao(cd);
    setPercentualCarga(participacao);
    setResultado({ modelo: calc.modelo, linhas: calc.linhas || [], resumo: calc.resumo || { CSPF: calc.CSPF, CSEC: calc.consumoAnualKWh }, equipamento: calc.equipamento, cenario: calc.cenario, temperaturaConforto: calc.temperaturaConforto, operatingSchedule: calc.operatingSchedule, coefDegradacao: cd, percentualCarga: participacao });
  };

  const excluir = (id) => { if (window.confirm('Excluir este cálculo salvo?')) setSavedCalculations(savedCalculations.filter(c => c.id !== id)); };

  return <div className="space-y-4">
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Calculator className="h-5 w-5 text-purple-500" />Estimativa de Consumo e Eficiência Energética (ISO 16358-1)</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <div><Label className="mb-2 block text-sm">Tipo de cálculo</Label><Select value={tipo} onValueChange={setTipo}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bin">Simplificado por BIN</SelectItem><SelectItem value="horario">Detalhado hora a hora</SelectItem></SelectContent></Select></div>
          <div><Label className="mb-2 block text-sm">Equipamento</Label><Select value={eqId} onValueChange={setEqId}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{addedEquipments.map((e, i) => <SelectItem key={e.id || i} value={String(e.id || i)}>{e.marca ? `${e.marca} - ` : ''}{e.modelo}</SelectItem>)}</SelectContent></Select></div>
          <div><Label className="mb-2 block text-sm">Cenário</Label><Select value={cenarioId} onValueChange={setCenarioId}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{cenarios.map((s, i) => <SelectItem key={s.id || i} value={String(s.id || i)}>{s.name || `Cenário ${i + 1}`}</SelectItem>)}</SelectContent></Select></div>
          <div><Label className="mb-2 block text-sm">Coeficiente de degradação (CD)</Label><Select value={String(coefDegradacao)} onValueChange={setCoefDegradacao}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{cdPresets.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent></Select><input aria-label="CD personalizado" type="number" min="0" max="1" step="0.01" value={coefDegradacao} onChange={e => setCoefDegradacao(boundedNumber(e.target.value, 1))} className="mt-2 w-full rounded-md border px-3 py-2 text-sm" /><p className="mt-1 text-xs text-slate-500">Valor entre 0 e 1. Atual: {Number(coefDegradacao).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</p></div>
          <div><Label className="mb-2 block text-sm">Participação da carga</Label><input aria-label="Percentual da carga atendida pelo equipamento" type="number" min="0" max="100" step="1" value={percentualCarga} onChange={e => setPercentualCarga(boundedNumber(e.target.value, 100))} className="w-full rounded-md border px-3 py-2 text-sm" /><p className="mt-1 text-xs text-slate-500">Parte da carga do cenário atribuída a esta máquina: {Number(percentualCarga).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</p></div>
        </div>
        <Button onClick={calcular} className="w-full bg-purple-500 hover:bg-purple-600">Calcular Performance Sazonal</Button>
        {resultado && <div className="flex gap-2"><input className="flex-1 rounded border px-3 py-2 text-sm" placeholder="Nome do cálculo" value={nome} onChange={e => setNome(e.target.value)} /><Button onClick={salvar}>Salvar cálculo</Button></div>}
      </CardContent>
    </Card>
    <ResultadoSazonal modelo={resultado?.modelo} linhas={resultado?.linhas} resumo={resultado?.resumo} percentualCarga={resultado?.percentualCarga} temperaturaConforto={resultado?.temperaturaConforto} />
    {savedCalculations.length > 0 && <Card><CardHeader><CardTitle className="flex items-center gap-2 text-lg"><FileText className="h-5 w-5 text-blue-500" />Cálculos salvos ({savedCalculations.length})</CardTitle></CardHeader><CardContent className="space-y-2">{savedCalculations.map(c => <div key={c.id} className="flex items-center justify-between gap-3 rounded border p-3"><button type="button" className="flex-1 text-left" onClick={() => carregar(c)}><strong>{c.name}</strong><div className="text-xs text-slate-500">{c.timestamp} · {c.metodo} · Carga {Number(c.percentualCarga ?? 100).toFixed(0)}% · CD {Number(c.coefDegradacao ?? c.modelo?.CD ?? PADROES.CD).toFixed(2)} · CSPF {Number(c.CSPF || 0).toFixed(2)}</div></button><Button variant="ghost" size="sm" className="text-red-500" onClick={() => excluir(c.id)}>Excluir</Button></div>)}</CardContent></Card>}
  </div>;
}
