import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Library, Pencil, Plus, Trash2 } from 'lucide-react';
import { eer } from '@/lib/equipamentos';
export default function ModelosSalvos({ modelos, onCarregar, onAdicionar, onExcluir }) {
  if (modelos.length === 0) return null;
  return <Card><CardHeader><CardTitle className="text-lg flex items-center gap-2"><Library className="w-5 h-5 text-blue-500" />Modelos salvos ({modelos.length})</CardTitle></CardHeader><CardContent className="space-y-2 max-h-96 overflow-y-auto">{modelos.map(modelo => <div key={modelo.id} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg"><div className="min-w-0"><div className="font-semibold text-slate-800 truncate">{modelo.marca ? `${modelo.marca} - ` : ''}{modelo.modelo}</div><div className="text-xs text-slate-600 flex flex-wrap gap-3 mt-1"><Badge variant="outline" className="text-xs">{modelo.rotacao || 'Fixa'}</Badge><span>{modelo.capacidade_btu || '—'} BTU/h</span><span>EER 35 °C: {eer(modelo.capacidade_35c_carga_total, modelo.potencia_35c_carga_total)}</span></div></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => onCarregar(modelo)}><Pencil className="w-4 h-4 mr-1" />Carregar</Button><Button size="sm" onClick={() => onAdicionar(modelo)} className="bg-green-500 hover:bg-green-600"><Plus className="w-4 h-4 mr-1" />Usar</Button><Button variant="ghost" size="sm" onClick={() => onExcluir(modelo)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></Button></div></div>)}</CardContent></Card>;
}
