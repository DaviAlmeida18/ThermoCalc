import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Thermometer, Clock, FileSpreadsheet, Download } from "lucide-react";

export default function BinHoursTable({ binData, title }) {
  if (!binData || !binData.bins || binData.bins.length === 0) {
    return (
      <Card className="shadow-md">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">Execute o cálculo anual para gerar a tabela BIN</p>
        </CardContent>
      </Card>
    );
  }

  const { bins, totalOperatingHours, totalCoolingHours, coolingSetpoint } = binData;

  // Dados para o gráfico
  const chartData = bins.map(bin => ({
    temp: `${bin.tempMin}-${bin.tempMax}`,
    hours: bin.hours,
    percentual: bin.percentual
  }));

  // Cores baseadas na temperatura
  const getBarColor = (temp) => {
    if (temp < 26) return '#60a5fa'; // azul claro
    if (temp < 30) return '#fbbf24'; // amarelo
    if (temp < 34) return '#f97316'; // laranja
    return '#ef4444'; // vermelho
  };

  const exportToCSV = () => {
    // Cabeçalho
    const headers = [
      'Faixa Temperatura (°C)',
      'Temperatura Média (°C)',
      'Horas (h)',
      'Frequência (%)',
      'Frequência Acumulada (%)',
      'Radiação Média (W/m²)'
    ];
    
    // Linhas de dados
    const rows = bins.map(bin => [
      `${bin.tempMin}-${bin.tempMax}`,
      bin.tempMedia.toFixed(1),
      bin.hours,
      bin.percentual.toFixed(2),
      bin.percentualAcumulado.toFixed(1),
      bin.avgRadiation
    ]);
    
    // Metadados no início
    const metadata = [
      ['# Tabela BIN Hours - ISO 16358-1:2013'],
      [`# Total de Horas de Operação: ${totalOperatingHours}h`],
      [`# Total de Horas de Resfriamento: ${totalCoolingHours}h`],
      [`# Temperatura de Setpoint: ${coolingSetpoint}°C`],
      [`# Gerado em: ${new Date().toLocaleString('pt-BR')}`],
      []
    ];
    
    // Monta CSV
    const csvContent = [
      ...metadata.map(row => row.join(',')),
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `bin_hours_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-orange-500" />
              {title || 'Tabela BIN Hours - ISO 16358-1:2013'}
            </CardTitle>
            <Button 
              onClick={exportToCSV} 
              variant="outline"
              className="gap-2"
              size="sm"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </Button>
          </div>
          <div className="flex gap-4 mt-2">
            <Badge variant="outline" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              Total Operação: {totalOperatingHours}h
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Thermometer className="w-3 h-3 mr-1" />
              Horas Resfriamento: {totalCoolingHours}h
            </Badge>
            <Badge className="bg-blue-100 text-blue-700 text-xs">
              Setpoint: {coolingSetpoint}°C
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Gráfico de distribuição */}
          <div className="h-48 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="temp" 
                  tick={{ fontSize: 10 }} 
                  angle={-45}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value, name) => [
                    name === 'hours' ? `${value} horas` : `${value.toFixed(1)}%`,
                    name === 'hours' ? 'Horas' : 'Frequência'
                  ]}
                />
                <Bar dataKey="hours" name="hours">
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={getBarColor(bins[index]?.tempMin || 25)} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tabela detalhada */}
          <div className="overflow-x-auto max-h-64">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs text-center">Faixa (°C)</TableHead>
                  <TableHead className="text-xs text-center">Temp. Média (°C)</TableHead>
                  <TableHead className="text-xs text-right">Horas (h)</TableHead>
                  <TableHead className="text-xs text-right">Frequência (%)</TableHead>
                  <TableHead className="text-xs text-right">Freq. Acum. (%)</TableHead>
                  <TableHead className="text-xs text-right">Rad. Média (W/m²)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bins.map((bin, idx) => (
                  <TableRow key={idx} className={bin.hours > totalCoolingHours * 0.1 ? 'bg-orange-50' : ''}>
                    <TableCell className="text-xs text-center font-medium">
                      {bin.tempMin} - {bin.tempMax}
                    </TableCell>
                    <TableCell className="text-xs text-center">{bin.tempMedia.toFixed(1)}</TableCell>
                    <TableCell className="text-xs text-right font-semibold">{bin.hours}</TableCell>
                    <TableCell className="text-xs text-right">{bin.percentual.toFixed(2)}%</TableCell>
                    <TableCell className="text-xs text-right">{bin.percentualAcumulado.toFixed(1)}%</TableCell>
                    <TableCell className="text-xs text-right">{bin.avgRadiation}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}