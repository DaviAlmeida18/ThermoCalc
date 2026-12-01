import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wind, Trash2 } from 'lucide-react';
import EquipamentoForm from './EquipamentoForm';
import ModelosSalvos from './ModelosSalvos';
import { MODELO_VAZIO, equipamentoParaForm, eer } from '@/lib/equipamentos';
const KEY = 'thermocalc.local.equipamentos.v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));
export default function SelecaoEquipamento({ onSelectEquipment, addedEquipments = [], setAddedEquipments }) {
  const [form, setForm] = useState(MODELO_VAZIO); const [editandoId, setEditandoId] = useState(null); const [modelos, setModelos] = useState([]); const [salvando, setSalvando] = useState(false);
  useEffect(() => setModelos(read()), []);
  const adicionarAoProjeto = (equipamento) => { const item = { ...equipamento, id: equipamento.id || `eq-${Date.now()}` }; setAddedEquipments([...addedEquipments, item]); onSelectEquipment?.(item); };
  const salvarModelo = (equipamento) => { setSalvando(true); const item = { ...equipamento, id: editandoId || `modelo-${Date.now()}`, updated_date: new Date().toISOString() }; const next = editandoId ? modelos.map(m => m.id === editandoId ? item : m) : [item, ...modelos]; write(next); setModelos(next); setEditandoId(null); setForm(MODELO_VAZIO); setSalvando(false); };
  const carregarModelo = (modelo) => { setForm(equipamentoParaForm(modelo)); setEditandoId(modelo.id); };
  const cancelarEdicao = () => { setEditandoId(null); setForm(MODELO_VAZIO); };
  const excluirModelo = (modelo) => { if (!window.confirm(`Excluir o modelo ${modelo.modelo}?`)) return; const next = modelos.filter(m => m.id !== modelo.id); write(next); setModelos(next); if (editandoId === modelo.id) cancelarEdicao(); };
  return <div className="space-y-4">{addedEquipments.length > 0 && <Card><CardHeader><CardTitle className="text-lg flex items-center gap-2"><Wind className="w-5 h-5 text-green-500" />Equipamentos do projeto ({addedEquipments.length})</CardTitle></CardHeader><CardContent className="space-y-2">{addedEquipments.map((equipamento, index) => <div key={equipamento.id || index} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-green-50 border border-green-200 rounded-lg"><div className="min-w-0"><div className="font-semibold text-slate-800 truncate">{equipamento.marca ? `${equipamento.marca} - ` : ''}{equipamento.modelo}</div><div className="text-xs text-slate-600 flex flex-wrap gap-3 mt-1"><Badge variant="outline" className="text-xs">{equipamento.rotacao || 'Fixa'}</Badge><span>{equipamento.capacidade_btu || '—'} BTU/h</span><span>EER 35 °C: {eer(equipamento.capacidade_35c_carga_total, equipamento.potencia_35c_carga_total)}</span></div></div><Button variant="destructive" size="sm" onClick={() => setAddedEquipments(addedEquipments.filter((_, i) => i !== index))}><Trash2 className="w-4 h-4 mr-1" />Remover</Button></div>)}</CardContent></Card>}
    <EquipamentoForm form={form} setForm={setForm} onAdicionar={adicionarAoProjeto} onSalvarModelo={salvarModelo} editando={Boolean(editandoId)} onCancelarEdicao={cancelarEdicao} salvando={salvando} />
    <ModelosSalvos modelos={modelos} onCarregar={carregarModelo} onAdicionar={adicionarAoProjeto} onExcluir={excluirModelo} />
  </div>;
}
