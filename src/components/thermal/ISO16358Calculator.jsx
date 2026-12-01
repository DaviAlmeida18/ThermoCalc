import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calculator, FileText } from 'lucide-react';
import { criarModelo, calcularBins, calcularHorario } from '@/lib/iso16358';
import ResultadoSazonal from './ResultadoSazonal';

export default function ISO16358Calculator({ addedEquipments = [], savedBinScenarios = [], savedScenarios = [], savedCalculations = [], setSavedCalculations = () => {} }) {
  const [tipo, setTipo] = useState('bin'); const [eqId, setEqId] = useState(''); const [cenarioId, setCenarioId] = useState(''); const [resultado, setResultado] = useState(null); const [nome, setNome] = useState('');
  const equipamento = useMemo(() => addedEquipments.find((e, i) => String(e.id || i) === eqId) || addedEquipments[0], [addedEquipments, eqId]);
  const cenarios = tipo === 'bin' ? savedBinScenarios : savedScenarios;
  const cenario = cenarios.find((s, i) => String(s.id || i) === cenarioId) || cenarios[0];
  const calcular = () => {
    if (!equipamento || !cenario) { window.alert('Selecione um equipamento e um cenário.'); return; }
    const modelo = criarModelo(equipamento); if (!modelo) { window.alert('Dados insuficientes: informe capacidade e potência a 35 °C e as condições requeridas.'); return; }
    const bins = cenario.binHoursData?.bins || cenario.bins || [];
    const horas = cenario.resultados?.horario || cenario.horario || [];
    const calc = tipo === 'bin' ? calcularBins(modelo, bins) : calcularHorario(modelo, horas);
    setResultado({ modelo, ...calc, equipamento, cenario: cenario.name || 'Cenário' });
  };
  const salvar = () => { if (!resultado || !nome.trim()) { window.alert('Informe um nome para salvar o cálculo.'); return; } setSavedCalculations([...savedCalculations, { id: Date.now(), name: nome.trim(), timestamp: new Date().toLocaleString('pt-BR'), tipo: resultado.modelo.variavel ? 'Rotação Variável' : 'Rotação Fixa', metodo: tipo === 'bin' ? 'BIN Hours (ISO 16358)' : 'Hora a hora (ISO 16358)', ...resultado, CSPF: resultado.resumo.CSPF, consumoAnualKWh: resultado.resumo.CSEC }]); setNome(''); };
  const carregar = (calc) => setResultado({ modelo: calc.modelo, linhas: calc.linhas || [], resumo: calc.resumo || { CSPF: calc.CSPF, CSEC: calc.consumoAnualKWh }, equipamento: calc.equipamento, cenario: calc.cenario });
  const excluir = (id) => { if (window.confirm('Excluir este cálculo salvo?')) setSavedCalculations(savedCalculations.filter(c => c.id !== id)); };
  return <div className="space-y-4"><Card><CardHeader><CardTitle className="text-lg flex items-center gap-2"><Calculator className="w-5 h-5 text-purple-500" />Estimativa de Consumo e Eficiência Energética (ISO 16358-1)</CardTitle></CardHeader><CardContent className="space-y-4"><div className="grid grid-cols-1 md:grid-cols-3 gap-3"><div><Label className="text-sm mb-2 block">Tipo de cálculo</Label><Select value={tipo} onValueChange={setTipo}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bin">Simplificado por BIN</SelectItem><SelectItem value="horario">Detalhado hora a hora</SelectItem></SelectContent></Select></div><div><Label className="text-sm mb-2 block">Equipamento</Label><Select value={eqId} onValueChange={setEqId}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{addedEquipments.map((e, i) => <SelectItem key={e.id || i} value={String(e.id || i)}>{e.marca ? `${e.marca} - ` : ''}{e.modelo}</SelectItem>)}</SelectContent></Select></div><div><Label className="text-sm mb-2 block">Cenário</Label><Select value={cenarioId} onValueChange={setCenarioId}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{cenarios.map((s, i) => <SelectItem key={s.id || i} value={String(s.id || i)}>{s.name || `Cenário ${i + 1}`}</SelectItem>)}</SelectContent></Select></div></div><Button onClick={calcular} className="w-full bg-purple-500 hover:bg-purple-600">Calcular Performance Sazonal</Button>{resultado && <div className="flex gap-2"><input className="flex-1 px-3 py-2 border rounded text-sm" placeholder="Nome do cálculo" value={nome} onChange={e => setNome(e.target.value)} /><Button onClick={salvar}>Salvar cálculo</Button></div>}</CardContent></Card><ResultadoSazonal modelo={resultado?.modelo} linhas={resultado?.linhas} resumo={resultado?.resumo} />{savedCalculations.length > 0 && <Card><CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-blue-500" />Cálculos salvos ({savedCalculations.length})</CardTitle></CardHeader><CardContent className="space-y-2">{savedCalculations.map(c => <div key={c.id} className="p-3 border rounded flex items-center justify-between gap-3"><button type="button" className="text-left flex-1" onClick={() => carregar(c)}><strong>{c.name}</strong><div className="text-xs text-slate-500">{c.timestamp} · {c.metodo} · CSPF {Number(c.CSPF || 0).toFixed(2)}</div></button><Button variant="ghost" size="sm" className="text-red-500" onClick={() => excluir(c.id)}>Excluir</Button></div>)}</CardContent></Card>}</div>;
}
