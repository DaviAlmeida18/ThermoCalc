import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Line, ComposedChart } from 'recharts';
import { Calendar } from "lucide-react";

export default function MonthlyChart({ stats, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-md">
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats?.monthly) {
    return (
      <Card className="shadow-md">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">Execute o cálculo anual para visualizar dados mensais</p>
        </CardContent>
      </Card>
    );
  }

  const chartData = stats.monthly.map(m => ({
    month: m.monthName,
    cargaMedia: m.avgLoad,
    cargaMaxima: m.maxLoad,
    energiaTotal: m.totalEnergy,
    horasResfriamento: m.coolingHours
  }));

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="w-5 h-5 text-orange-500" />
          Análise Mensal
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value, name) => {
                  const labels = {
                    cargaMedia: 'Carga Média (W)',
                    cargaMaxima: 'Carga Máxima (W)',
                    energiaTotal: 'Energia Total (kWh)',
                    horasResfriamento: 'Horas Resfriamento'
                  };
                  return [value, labels[name] || name];
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '11px' }}
                formatter={(value) => {
                  const labels = {
                    cargaMedia: 'Carga Média',
                    cargaMaxima: 'Carga Máxima',
                    energiaTotal: 'Energia (kWh)'
                  };
                  return labels[value] || value;
                }}
              />
              <Bar yAxisId="left" dataKey="cargaMedia" fill="#60a5fa" name="cargaMedia" />
              <Bar yAxisId="left" dataKey="cargaMaxima" fill="#f97316" name="cargaMaxima" />
              <Line yAxisId="right" type="monotone" dataKey="energiaTotal" stroke="#10b981" strokeWidth={2} name="energiaTotal" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}