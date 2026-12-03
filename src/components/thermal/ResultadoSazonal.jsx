import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Table2 } from 'lucide-react';
import { adaptacaoPROPEE } from '@/lib/iso16358';

const f = (v, d = 2) => Number.isFinite(Number(v))
  ? Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d })
  : '—';

export default function ResultadoSazonal({ modelo, linhas = [], resumo = {}, percentualCarga = 100, temperaturaConforto }) {
  if (!modelo || !resumo) return null;
  const propee = adaptacaoPROPEE(modelo, resumo);
  return <div className="space-y-4">
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><TrendingUp className="h-5 w-5 text-green-500" />Resultados da Performance Sazonal</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap gap-2"><Badge variant="outline">{modelo.variavel ? 'Rotação Variável' : 'Rotação Fixa'}</Badge><Badge variant="outline">ISO 16358-1:2013</Badge><Badge variant="outline">CD = {f(modelo.CD, 3)}</Badge><Badge variant="outline">Carga atendida = {f(percentualCarga, 1)}%</Badge></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-7">
          <div className="rounded bg-indigo-50 p-3"><div className="text-xs text-slate-600">COP nominal</div><strong className="text-xl text-indigo-700">{f(propee.cop)}</strong><div className="text-xs">W/W a 35 °C</div></div>
          <div className="rounded bg-purple-50 p-3"><div className="text-xs text-slate-600">CSPF</div><strong className="text-xl text-purple-700">{f(resumo.CSPF)}</strong><div className="text-xs">W/W</div></div>
          <div className="rounded bg-blue-50 p-3"><div className="text-xs text-slate-600">CSEC</div><strong className="text-xl text-blue-700">{f(resumo.CSEC)}</strong><div className="text-xs">kWh/ano</div></div>
          <div className="rounded bg-green-50 p-3"><div className="text-xs text-slate-600">CSTL</div><strong className="text-xl text-green-700">{f(resumo.CSTL)}</strong><div className="text-xs">kWh/ano</div></div>
          <div className="rounded bg-orange-50 p-3"><div className="text-xs text-slate-600">Horas de funcionamento</div><strong className="text-xl text-orange-700">{f(resumo.horasFuncionamento, 0)}</strong><div className="text-xs">h/ano</div></div>
          <div className="rounded bg-cyan-50 p-3"><div className="text-xs text-slate-600">Temperatura de corte</div><strong className="text-xl text-cyan-700">{f(temperaturaConforto, 1)} °C</strong><div className="text-xs">≤ corte: desligado</div></div>
          <div className="rounded bg-slate-50 p-3"><div className="text-xs text-slate-600">FU PROPEE</div><strong className="text-xl text-slate-700">{f(propee.fu * 100, 1)}%</strong><div className="text-xs">potência média {f(propee.potMedia, 2)} kW</div></div>
        </div>
        <div className="rounded border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-slate-600">
          <strong className="text-slate-800">Como interpretar:</strong> o COP nominal é a capacidade de refrigeração dividida pela potência elétrica de referência a 35 °C. O CSPF é a eficiência média de toda a estação, calculada pela carga atendida dividida pelo consumo. O FU PROPEE mede a utilização média da potência elétrica instalada durante as horas de funcionamento; ele não é o COP nem o CSPF. O cronograma é aplicado antes do cálculo, e temperaturas externas menores ou iguais ao conforto não geram consumo.
        </div>
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Table2 className="h-5 w-5 text-slate-500" />Detalhamento por BIN/faixa de temperatura</CardTitle></CardHeader>
      <CardContent><div className="max-h-96 overflow-y-auto"><table className="w-full text-xs"><thead className="sticky top-0 bg-slate-50"><tr><th className="p-2 text-left">Temperatura</th><th className="p-2 text-right">Horas</th><th className="p-2 text-right">Carga atendida (kWh)</th><th className="p-2 text-right">Capacidade (W)</th><th className="p-2 text-right">Consumo (kWh)</th><th className="p-2 text-left">Regime</th></tr></thead><tbody>{linhas.map((r, i) => <tr key={i} className="border-b"><td className="p-2">{f(r.tj, 1)} °C</td><td className="p-2 text-right">{f(r.nj, 0)}</td><td className="p-2 text-right">{f(r.carga / 1000)}</td><td className="p-2 text-right">{f(r.phi, 0)}</td><td className="p-2 text-right">{f(r.energia / 1000)}</td><td className="p-2">{r.regime || 'agrupado'}</td></tr>)}</tbody></table></div></CardContent>
    </Card>
  </div>;
}
