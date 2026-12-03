import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, TrendingUp, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ExportHourlyReport from './ExportHourlyReport';

export default function HourlyReport({ resultados }) {
  const [selectedDay, setSelectedDay] = useState('todos');

  if (!resultados?.horario) {
    return null;
  }

  // Identifica dias únicos
  const uniqueDays = [...new Set(resultados.horario.map(h => h.dia))].sort((a, b) => a - b);
  const isMultipleDays = uniqueDays.length > 1;

  // Filtra dados por dia
  const filteredHorario = selectedDay === 'todos'
    ? resultados.horario
    : resultados.horario.filter(h => h.dia === parseInt(selectedDay));

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-500" />
            Relatório Horário Detalhado (Dados PVGIS)
          </div>
          <div className="flex items-center gap-3">
            {isMultipleDays && (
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
            )}
            <Badge variant="outline" className="bg-blue-50">
              <TrendingUp className="w-3 h-3 mr-1" />
              {filteredHorario.length} horas
            </Badge>
            <ExportHourlyReport resultados={{...resultados, horario: filteredHorario}} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="print-expand overflow-x-auto max-h-96 overflow-y-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                {isMultipleDays && <TableHead className="text-xs">Dia</TableHead>}
                <TableHead className="text-xs">Hora</TableHead>
                <TableHead className="text-xs">Temp (°C)</TableHead>
                <TableHead className="text-xs">Rad (W/m²)</TableHead>
                <TableHead className="text-xs">Paredes (W)</TableHead>
                <TableHead className="text-xs">Teto (W)</TableHead>
                <TableHead className="text-xs">Janelas (W)</TableHead>
                <TableHead className="text-xs">Vent (W)</TableHead>
                <TableHead className="text-xs">Pessoas (W)</TableHead>
                <TableHead className="text-xs">Ilum+Equip (W)</TableHead>
                <TableHead className="text-xs font-semibold">Total (W)</TableHead>
                <TableHead className="text-xs font-semibold">BTU/h</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredHorario.map((h, idx) => {
                const totalParedes = h.cargas.paredes.reduce((s, p) => s + (p.carga || p.total || 0), 0);
                const totalJanelas = h.cargas.janelas.reduce((s, j) => s + (j.total || 0), 0);
                const totalTeto = h.cargas.teto?.conducao || h.cargas.teto?.total || 0;
                const totalPiso = h.cargas.piso?.conducao || h.cargas.piso?.total || 0;
                const isMaxHour = h.totais.total === resultados.resumo.cargaMaxima;

                return (
                  <TableRow 
                    key={idx} 
                    className={isMaxHour ? 'bg-orange-50 font-medium' : ''}
                  >
                    {isMultipleDays && <TableCell className="text-xs font-semibold">Dia {h.dia + 1}</TableCell>}
                    <TableCell className="text-xs">{String(h.hora).padStart(2, '0')}:00</TableCell>
                    <TableCell className="text-xs">{h.temperaturaExterna?.toFixed(1)}</TableCell>
                    <TableCell className="text-xs">{h.radiacaoHorizontal || 0}</TableCell>
                    <TableCell className="text-xs">{totalParedes.toFixed(0)}</TableCell>
                    <TableCell className="text-xs">{totalTeto.toFixed(0)}</TableCell>
                    <TableCell className="text-xs">{totalJanelas.toFixed(0)}</TableCell>
                    <TableCell className="text-xs">{(h.cargas.ventilacao || 0).toFixed(0)}</TableCell>
                    <TableCell className="text-xs">{(h.cargas.pessoas.total || 0).toFixed(0)}</TableCell>
                    <TableCell className="text-xs">{((h.cargas.iluminacao || 0) + (h.cargas.equipamentos || 0)).toFixed(0)}</TableCell>
                    <TableCell className="text-xs font-semibold text-orange-600">
                      {h.totais.total.toFixed(0)}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-blue-600">
                      {(h.totais.total * 3.412).toFixed(0)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
