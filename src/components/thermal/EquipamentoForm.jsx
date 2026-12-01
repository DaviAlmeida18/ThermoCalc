import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Snowflake, Plus, Save, X } from 'lucide-react';
import TabelaCondicoes from './TabelaCondicoes';
import { formParaEquipamento } from '@/lib/equipamentos';

export default function EquipamentoForm({ form, setForm, onAdicionar, onSalvarModelo, editando, onCancelarEdicao, salvando }) {
  const [erro, setErro] = useState(''); const variavel = form.rotacao === 'Variável';
  const set = (campo, valor) => setForm({ ...form, [campo]: valor });
  const validar = () => { if (!form.modelo.trim()) return 'Informe o modelo do ar-condicionado.'; if (!form.capacidade_btu) return 'Informe a potência nominal em BTU/h.'; if (!form.cap35T || !form.pot35T) return 'Informe capacidade e potência em plena carga a 35 °C.'; if (variavel && (!form.cap35P || !form.pot35P)) return 'Informe capacidade e potência em carga parcial a 35 °C.'; if (variavel && (!form.cap29P || !form.pot29P)) return 'Informe capacidade e potência em carga parcial a 29 °C.'; if (!variavel && (!form.cap29T || !form.pot29T)) return 'Informe capacidade e potência em plena carga a 29 °C.'; return ''; };
  const confirmar = (acao) => { const mensagem = validar(); setErro(mensagem); if (!mensagem) acao(formParaEquipamento(form)); };
  const linhas35 = variavel ? [{ label: 'Plena Carga', capacidade: 'cap35T', potencia: 'pot35T' }, { label: 'Carga Parcial', capacidade: 'cap35P', potencia: 'pot35P' }] : [{ label: 'Plena Carga', capacidade: 'cap35T', potencia: 'pot35T' }];
  const linhas29 = variavel ? [{ label: 'Carga Parcial', capacidade: 'cap29P', potencia: 'pot29P' }] : [{ label: 'Plena Carga', capacidade: 'cap29T', potencia: 'pot29T' }];
  return <Card><CardHeader><CardTitle className="text-lg flex items-center justify-between gap-2"><span className="flex items-center gap-2"><Snowflake className="w-5 h-5 text-orange-500" />Especificações do ar-condicionado</span>{editando && <Badge variant="outline" className="text-xs border-blue-300 text-blue-700">Editando modelo salvo</Badge>}</CardTitle></CardHeader><CardContent className="space-y-4">
    <div><Label className="text-xs mb-2 block">Rotação do compressor</Label><div className="grid grid-cols-2 gap-2">{['Fixa', 'Variável'].map(tipo => <button key={tipo} type="button" onClick={() => set('rotacao', tipo)} className={`py-2 rounded-md border text-sm font-medium transition-colors ${form.rotacao === tipo ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300'}`}>Rotação {tipo}</button>)}</div></div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3"><div><Label className="text-xs">Marca (opcional)</Label><Input value={form.marca} onChange={e => set('marca', e.target.value)} placeholder="Ex: LG" className="h-9" /></div><div><Label className="text-xs">Modelo *</Label><Input value={form.modelo} onChange={e => set('modelo', e.target.value)} placeholder="Ex: ASBG12KMBA" className="h-9" /></div><div><Label className="text-xs">Potência nominal (BTU/h) *</Label><Input type="number" value={form.capacidade_btu} onChange={e => set('capacidade_btu', e.target.value)} placeholder="Ex: 12000" className="h-9" /></div></div>
    <TabelaCondicoes titulo="Condições padrão (35 °C)" linhas={linhas35} form={form} onChange={set} /><TabelaCondicoes titulo="Condição de temperatura parcial (29 °C)" linhas={linhas29} form={form} onChange={set} />
    {erro && <p className="text-sm text-red-600">{erro}</p>}<div className="flex flex-wrap gap-2"><Button onClick={() => confirmar(onAdicionar)} className="bg-green-500 hover:bg-green-600"><Plus className="w-4 h-4 mr-2" />Adicionar ao projeto</Button><Button variant="outline" onClick={() => confirmar(onSalvarModelo)} disabled={salvando} className="border-blue-300 text-blue-700 hover:bg-blue-50"><Save className="w-4 h-4 mr-2" />{salvando ? 'Salvando...' : editando ? 'Atualizar modelo salvo' : 'Salvar modelo'}</Button>{editando && <Button variant="ghost" onClick={onCancelarEdicao}><X className="w-4 h-4 mr-2" />Cancelar edição</Button>}</div>
  </CardContent></Card>;
}
