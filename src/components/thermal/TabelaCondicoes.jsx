import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TabelaCondicoes({ titulo, linhas, form, onChange }) {
  return <div className="rounded-lg border border-slate-200 overflow-hidden">
    <div className="bg-slate-50 px-3 py-2 font-medium text-sm text-slate-700">{titulo}</div>
    <div className="grid grid-cols-[1fr_1fr_1fr] gap-2 p-3 text-xs">
      <span /> <Label className="text-xs">Capacidade (W)</Label> <Label className="text-xs">Potência (W)</Label>
      {linhas.map((linha) => <React.Fragment key={linha.label}>
        <Label className="self-center text-xs">{linha.label}</Label>
        <Input className="h-8" type="number" step="any" value={form[linha.capacidade] ?? ''} onChange={(e) => onChange(linha.capacidade, e.target.value)} />
        <Input className="h-8" type="number" step="any" value={form[linha.potencia] ?? ''} onChange={(e) => onChange(linha.potencia, e.target.value)} />
      </React.Fragment>)}
    </div>
  </div>;
}
