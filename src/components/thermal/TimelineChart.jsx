import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TimelineChart({ data, isLoading, title }) {
  const [selectedDay, setSelectedDay] = useState('todos');
  const [viewMode, setViewMode] = useState('total'); // 'total', 'envelope', 'internas', 'todas'

  // Identifica dias únicos
  const uniqueDays = data ? [...new Set(data.map(h => h.dia))].sort((a, b) => a - b) : [];
  const isMultipleDays = uniqueDays.length > 1;

  // Filtra dados por dia selecionado
  const filteredData = selectedDay === 'todos' 
    ? data 
    : data?.filter(h => h.dia === parseInt(selectedDay));

  const chartData = filteredData?.map((h, idx) => ({
    label: isMultipleDays && selectedDay === 'todos' 
      ? `Dia ${h.dia + 1} ${String(h.hora).padStart(2, '0')}h`
      : `${String(h.hora).padStart(2, '0')}:00`,
    index: idx,
    total: Math.round(h.totais.total),
    envelope: Math.round(h.totais.envelope),
    internas: Math.round(h.totais.internas),
    temperatura: h.temperaturaExterna?.toFixed(1)
  })) || [];

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            {title || 'Timeline de Carga Térmica'}
          </div>
          {isMultipleDays && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={selectedDay} onValueChange={setSelectedDay}>
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os Dias</SelectItem>
                    {uniqueDays.map(day => (
                      <SelectItem key={day} value={String(day)}>Dia {day + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Select value={viewMode} onValueChange={setViewMode}>
                <SelectTrigger className="w-32 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="total">Carga Total</SelectItem>
                  <SelectItem value="envelope">Envelope</SelectItem>
                  <SelectItem value="internas">Internas</SelectItem>
                  <SelectItem value="todas">Todas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent"></div>
          </div>
        ) : chartData.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: selectedDay === 'todos' && isMultipleDays ? 60 : 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="label" 
                  tick={{ fontSize: 10 }}
                  interval={selectedDay === 'todos' && isMultipleDays ? Math.floor(chartData.length / 20) : 'preserveStartEnd'}
                  angle={selectedDay === 'todos' && isMultipleDays ? -45 : 0}
                  textAnchor={selectedDay === 'todos' && isMultipleDays ? 'end' : 'middle'}
                  height={selectedDay === 'todos' && isMultipleDays ? 80 : 30}
                />
                <YAxis tick={{ fontSize: 11 }} label={{ value: 'Carga (W)', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value, name) => [
                    `${value} W`,
                    name === 'total' ? 'Total' : name === 'envelope' ? 'Envelope' : 'Internas'
                  ]}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(value) => value === 'total' ? 'Total' : value === 'envelope' ? 'Envelope' : 'Internas'}
                />
                {(viewMode === 'total' || viewMode === 'todas') && (
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    dot={chartData.length < 50}
                  />
                )}
                {(viewMode === 'envelope' || viewMode === 'todas') && (
                  <Line 
                    type="monotone" 
                    dataKey="envelope" 
                    stroke="#3b82f6" 
                    strokeWidth={1.5}
                    dot={chartData.length < 50}
                  />
                )}
                {(viewMode === 'internas' || viewMode === 'todas') && (
                  <Line 
                    type="monotone" 
                    dataKey="internas" 
                    stroke="#10b981" 
                    strokeWidth={1.5}
                    dot={chartData.length < 50}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">
            <p>Execute o cálculo para visualizar o gráfico</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}