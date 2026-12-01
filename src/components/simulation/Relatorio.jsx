import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Printer, Gauge, Building2, ThermometerSun, Zap } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import CartaoComodo from './CartaoComodo';
import { estatisticasClima } from '@/lib/clima';

export default function Relatorio({ comodos, resultados, clima }) {
  if (!resultados?.conjunto) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Gauge className="w-14 h-14 text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700 mb-1">Nenhuma simulação executada</h3>
          <p className="text-sm text-gray-500">
            Carregue o clima, adicione os cômodos e clique em Simular.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { conjunto, porComodo } = resultados;
  const stats = estatisticasClima(clima);

  const comparativo = comodos
    .map((c) => ({
      nome: c.nome,
      cargaMaxima: porComodo[c.id]?.cargaMaxima || 0,
      energia: porComodo[c.id]?.energiaAnualKwh || 0
    }))
    .sort((a, b) => b.cargaMaxima - a.cargaMaxima);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-orange-500" />
              Resumo da edificação
            </span>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-1" />
              Imprimir / PDF
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <div className="text-xs text-orange-700 font-medium">Carga simultânea</div>
              <div className="text-xl font-bold text-gray-800">{conjunto.tr} TR</div>
              <div className="text-xs text-gray-500">{conjunto.cargaMaximaSimultanea.toLocaleString('pt-BR')} W</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="text-xs text-amber-700 font-medium flex items-center gap-1">
                <Zap className="w-3 h-3" /> Energia anual
              </div>
              <div className="text-xl font-bold text-gray-800">{conjunto.energiaTotalKwh.toLocaleString('pt-BR')}</div>
              <div className="text-xs text-gray-500">kWh</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-xs text-blue-700 font-medium">Cômodos</div>
              <div className="text-xl font-bold text-gray-800">{conjunto.comodos}</div>
              <div className="text-xs text-gray-500">simulados</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="text-xs text-green-700 font-medium flex items-center gap-1">
                <ThermometerSun className="w-3 h-3" /> Clima
              </div>
              <div className="text-xl font-bold text-gray-800">{stats?.tempMedia ?? '--'} °C</div>
              <div className="text-xs text-gray-500">{stats?.ghiAnual ?? 0} kWh/m²/ano</div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">Carga máxima por cômodo (W)</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparativo} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="nome" tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Bar dataKey="cargaMaxima" name="Carga máxima (W)" radius={[4, 4, 0, 0]}>
                    {comparativo.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? '#dc2626' : '#f97316'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {comparativo.map((c) => (
              <Badge key={c.nome} variant="outline" className="text-xs">
                {c.nome}: {c.energia.toLocaleString('pt-BR')} kWh/ano
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {comodos.map((c) => (
        <CartaoComodo key={c.id} comodo={c} resumo={porComodo[c.id]} />
      ))}
    </div>
  );
}