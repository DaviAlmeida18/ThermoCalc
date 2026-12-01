import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Flame, Snowflake, Zap, Clock } from 'lucide-react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';
import DiagramaTermico from './DiagramaTermico';
import GaugeCarga from './GaugeCarga';

const CORES = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6', '#6b7280'];

export default function CartaoComodo({ comodo, resumo }) {
  const [detalhado, setDetalhado] = useState(false);
  if (!resumo) return null;

  const area = (comodo.geometria?.comprimento || 0) * (comodo.geometria?.largura || 0);
  const totalComposicao = resumo.composicao.reduce((s, c) => s + c.energiaKwh, 0) || 1;
  const escalaGauge = Math.max(2000, Math.ceil(resumo.cargaMaxima / 1000) * 1000);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2 bg-gradient-to-r from-orange-50 to-amber-50">
        <CardTitle className="text-base flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            {resumo.nome}
          </span>
          <div className="flex gap-1">
            <Badge className="bg-orange-100 text-orange-700">{resumo.tr} TR</Badge>
            <Badge variant="outline">{area.toFixed(0)} m²</Badge>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="flex justify-center">
            <DiagramaTermico
              energiaOrientacao={resumo.energiaOrientacao}
              temperaturaConforto={comodo.temperaturaConforto}
              temperaturaExterna={resumo.pico?.temperaturaExterna}
            />
          </div>

          <div className="flex justify-center">
            <GaugeCarga valor={resumo.cargaMaxima} max={escalaGauge} unidade="W" rotulo="Carga máxima" />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-red-50 rounded-lg p-2">
              <div className="flex items-center gap-1 text-red-600 font-medium"><Flame className="w-3 h-3" /> Máxima</div>
              <div className="font-bold text-gray-800 text-sm">{resumo.cargaMaxima.toLocaleString('pt-BR')} W</div>
              <div className="text-gray-500">{resumo.btu.toLocaleString('pt-BR')} BTU/h</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-2">
              <div className="flex items-center gap-1 text-blue-600 font-medium"><Snowflake className="w-3 h-3" /> Média</div>
              <div className="font-bold text-gray-800 text-sm">{resumo.cargaMedia.toLocaleString('pt-BR')} W</div>
              <div className="text-gray-500">{resumo.horaMaxima}:00 no pico</div>
            </div>
            <div className="bg-amber-50 rounded-lg p-2">
              <div className="flex items-center gap-1 text-amber-600 font-medium"><Zap className="w-3 h-3" /> Energia</div>
              <div className="font-bold text-gray-800 text-sm">{resumo.energiaAnualKwh.toLocaleString('pt-BR')} kWh</div>
              <div className="text-gray-500">no ano</div>
            </div>
            <div className="bg-green-50 rounded-lg p-2">
              <div className="flex items-center gap-1 text-green-600 font-medium"><Clock className="w-3 h-3" /> Horas</div>
              <div className="font-bold text-gray-800 text-sm">{resumo.horasResfriamento.toLocaleString('pt-BR')} h</div>
              <div className="text-gray-500">com resfriamento</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">Carga por mês</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={resumo.mensal} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="mes" tick={{ fontSize: 9 }} interval={0} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="cargaMaxima" name="Máx (W)" fill="#f97316" radius={[3, 3, 0, 0]} />
                  <Line type="monotone" dataKey="cargaMedia" name="Média (W)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">Perfil médio por hora do dia</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={resumo.perfilHorario} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${resumo.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="hora" tick={{ fontSize: 9 }} tickFormatter={(h) => `${h}h`} interval={2} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} labelFormatter={(h) => `${h}:00`} />
                  <Area type="monotone" dataKey="cargaMedia" name="Carga (W)"
                    stroke="#f97316" strokeWidth={2} fill={`url(#grad-${resumo.id})`} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-600 mb-2">De onde vem o calor</p>
          <div className="space-y-1.5">
            {resumo.composicao.map((c, i) => {
              const pct = (c.energiaKwh / totalComposicao) * 100;
              return (
                <div key={c.chave} className="flex items-center gap-2 text-xs">
                  <span className="w-24 text-gray-600 shrink-0">{c.componente}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(2, pct)}%`, backgroundColor: CORES[i % CORES.length] }} />
                  </div>
                  <span className="w-24 text-right text-gray-500 shrink-0">
                    {c.energiaKwh.toLocaleString('pt-BR')} kWh
                  </span>
                  <span className="w-10 text-right font-medium text-gray-700 shrink-0">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <Button variant="ghost" size="sm" className="w-full text-gray-600" onClick={() => setDetalhado(!detalhado)}>
            {detalhado ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
            {detalhado ? 'Ocultar memorial da hora crítica' : 'Ver memorial da hora crítica'}
          </Button>

          {detalhado && resumo.pico && (
            <div className="mt-2 overflow-auto border rounded">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-1.5 font-medium text-gray-600">Elemento</th>
                    <th className="text-right p-1.5 font-medium text-gray-600">Carga (W)</th>
                  </tr>
                </thead>
                <tbody>
                  {resumo.pico.paredes.map((p, i) => (
                    <tr key={`p${i}`} className="border-t">
                      <td className="p-1.5">Parede {p.orientacao} — {p.material} ({p.radiacaoIncidente} W/m²)</td>
                      <td className="p-1.5 text-right">{p.carga}</td>
                    </tr>
                  ))}
                  {resumo.pico.janelas.map((j, i) => (
                    <tr key={`j${i}`} className="border-t">
                      <td className="p-1.5">Janela {j.orientacao} — {j.tipoVidro} ({j.radiacaoIncidente} W/m²)</td>
                      <td className="p-1.5 text-right">{j.total}</td>
                    </tr>
                  ))}
                  <tr className="border-t">
                    <td className="p-1.5">Cobertura</td>
                    <td className="p-1.5 text-right">{resumo.pico.teto?.conducao || 0}</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-1.5">Piso</td>
                    <td className="p-1.5 text-right">{resumo.pico.piso?.conducao || 0}</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-1.5">Ventilação</td>
                    <td className="p-1.5 text-right">{resumo.pico.ventilacao}</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-1.5">Pessoas</td>
                    <td className="p-1.5 text-right">{resumo.pico.pessoas?.total || 0}</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-1.5">Iluminação</td>
                    <td className="p-1.5 text-right">{resumo.pico.iluminacao}</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-1.5">Equipamentos</td>
                    <td className="p-1.5 text-right">{resumo.pico.equipamentos}</td>
                  </tr>
                  <tr className="border-t bg-orange-50 font-semibold">
                    <td className="p-1.5">Total às {resumo.pico.hora}:00 — {resumo.pico.temperaturaExterna} °C externos</td>
                    <td className="p-1.5 text-right">{resumo.cargaMaxima}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}