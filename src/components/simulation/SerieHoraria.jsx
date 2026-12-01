import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Download, Clock, ThermometerSun } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { NOMES_MESES } from '@/lib/clima';
import { serieHorariaComodo } from '@/lib/simulacao';

const COLUNAS = [
  { chave: 'temperatura', rotulo: 'T. ext (°C)' },
  { chave: 'radiacao', rotulo: 'GHI (W/m²)' },
  { chave: 'paredes', rotulo: 'Paredes' },
  { chave: 'janelas', rotulo: 'Janelas' },
  { chave: 'teto', rotulo: 'Cobertura' },
  { chave: 'piso', rotulo: 'Piso' },
  { chave: 'ventilacao', rotulo: 'Ventil.' },
  { chave: 'pessoas', rotulo: 'Pessoas' },
  { chave: 'iluminacao', rotulo: 'Ilum.' },
  { chave: 'equipamentos', rotulo: 'Equip.' }
];

export default function SerieHoraria({ comodos, clima }) {
  const [comodoId, setComodoId] = useState(comodos?.[0]?.id || '');
  const [mes, setMes] = useState(0);
  const [dia, setDia] = useState(0);
  const [linhas, setLinhas] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const comodo = comodos?.find((c) => c.id === comodoId);

  useEffect(() => {
    if (comodos?.length && !comodos.some((c) => c.id === comodoId)) {
      setComodoId(comodos[0].id);
    }
  }, [comodos, comodoId]);

  useEffect(() => {
    if (!comodo || !clima?.length) {
      setLinhas([]);
      return;
    }
    setCarregando(true);
    const timer = setTimeout(() => {
      setLinhas(serieHorariaComodo(comodo, clima));
      setCarregando(false);
    }, 30);
    return () => clearTimeout(timer);
  }, [comodo, clima]);

  const doMes = useMemo(
    () => linhas.filter((l) => l.mes === mes).map((l, pos) => ({ ...l, pos })),
    [linhas, mes]
  );

  const dias = useMemo(
    () => [...new Set(doMes.map((l) => l.dia))].sort((a, b) => a - b),
    [doMes]
  );
  const diaAtual = dias.includes(dia) ? dia : dias[0];
  const doDia = doMes.filter((l) => l.dia === diaAtual);

  const resumoMes = useMemo(() => {
    if (doMes.length === 0) return { maxima: 0, media: 0, energia: 0, horas: 0 };
    const maxima = doMes.reduce((m, l) => Math.max(m, l.total), 0);
    const soma = doMes.reduce((s, l) => s + l.total, 0);
    return {
      maxima: Math.round(maxima),
      media: Math.round(soma / doMes.length),
      energia: Math.round(soma / 1000),
      horas: doMes.filter((l) => l.total > 0).length
    };
  }, [doMes]);

  const exportarCsv = () => {
    if (!linhas.length || !comodo) return;
    const cabecalho = [
      'mes', 'dia', 'hora', 'temperatura_externa', 'radiacao_ghi',
      'paredes_w', 'janelas_w', 'cobertura_w', 'piso_w', 'ventilacao_w',
      'pessoas_w', 'iluminacao_w', 'equipamentos_w', 'total_w'
    ].join(';');

    const corpo = linhas.map((l) =>
      [
        NOMES_MESES[l.mes], l.dia + 1, l.hora, l.temperatura, l.radiacao,
        l.paredes, l.janelas, l.teto, l.piso, l.ventilacao,
        l.pessoas, l.iluminacao, l.equipamentos, l.total
      ].join(';')
    );

    const blob = new Blob(['\ufeff' + [cabecalho, ...corpo].join('\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carga-horaria-${comodo.nome.replace(/\s+/g, '-').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!clima?.length || !comodos?.length) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Clock className="w-14 h-14 text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700 mb-1">Série horária indisponível</h3>
          <p className="text-sm text-gray-500">
            Importe o banco meteorológico e adicione ao menos um cômodo.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-500" />
            Carga térmica hora a hora
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <Label className="text-xs text-gray-500">Cômodo</Label>
              <Select value={comodoId} onValueChange={setComodoId}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {comodos.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Mês</Label>
              <Select value={String(mes)} onValueChange={(v) => { setMes(Number(v)); setDia(0); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {NOMES_MESES.map((nome, i) => (
                    <SelectItem key={nome} value={String(i)}>{nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={exportarCsv} disabled={!linhas.length}>
              <Download className="w-4 h-4 mr-1" />
              Exportar 8760 h (CSV)
            </Button>
          </div>

          {carregando ? (
            <div className="flex items-center justify-center py-16 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Calculando as horas do ano...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div className="bg-red-50 rounded p-2">
                  <span className="text-red-700">Máxima do mês</span>
                  <div className="font-bold text-gray-800">{resumoMes.maxima.toLocaleString('pt-BR')} W</div>
                </div>
                <div className="bg-blue-50 rounded p-2">
                  <span className="text-blue-700">Média do mês</span>
                  <div className="font-bold text-gray-800">{resumoMes.media.toLocaleString('pt-BR')} W</div>
                </div>
                <div className="bg-amber-50 rounded p-2">
                  <span className="text-amber-700">Energia do mês</span>
                  <div className="font-bold text-gray-800">{resumoMes.energia.toLocaleString('pt-BR')} kWh</div>
                </div>
                <div className="bg-green-50 rounded p-2">
                  <span className="text-green-700">Horas com carga</span>
                  <div className="font-bold text-gray-800">{resumoMes.horas} h</div>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={doMes} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="grad-horaria" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.75} />
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="pos"
                      tick={{ fontSize: 10 }}
                      interval={71}
                      tickFormatter={(pos) => `Dia ${Math.floor(pos / 24) + 1}`}
                    />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ fontSize: 11, borderRadius: 8 }}
                      labelFormatter={(pos) => `Dia ${Math.floor(pos / 24) + 1}, ${String(pos % 24).padStart(2, '0')}:00`}
                      formatter={(v, nome) => [`${Number(v).toLocaleString('pt-BR')} W`, nome]}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="total" name="Carga total" stroke="#f97316" strokeWidth={1.5} fill="url(#grad-horaria)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                    <ThermometerSun className="w-3.5 h-3.5 text-orange-500" />
                    Detalhe hora a hora
                  </p>
                  <Select value={String(diaAtual ?? 0)} onValueChange={(v) => setDia(Number(v))}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {dias.map((d, idx) => (
                        <SelectItem key={d} value={String(d)}>Dia {idx + 1}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="overflow-auto max-h-96 border rounded">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="p-1.5 text-left font-medium text-gray-600">Hora</th>
                        {COLUNAS.map((c) => (
                          <th key={c.chave} className="p-1.5 text-right font-medium text-gray-600 whitespace-nowrap">
                            {c.rotulo}
                          </th>
                        ))}
                        <th className="p-1.5 text-right font-semibold text-gray-700">Total (W)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doDia.map((l) => (
                        <tr key={l.index} className={`border-t ${l.total > 0 ? '' : 'text-gray-400'}`}>
                          <td className="p-1.5 font-medium">{String(l.hora).padStart(2, '0')}:00</td>
                          {COLUNAS.map((c) => (
                            <td key={c.chave} className="p-1.5 text-right">
                              {Number(l[c.chave]).toLocaleString('pt-BR')}
                            </td>
                          ))}
                          <td className="p-1.5 text-right font-semibold text-orange-600">
                            {l.total.toLocaleString('pt-BR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}