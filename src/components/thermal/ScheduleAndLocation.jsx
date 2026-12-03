import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Calendar, Clock } from "lucide-react";

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dom' },
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sáb' }
];

const MONTHS = [
  { value: 1, label: 'Jan' },
  { value: 2, label: 'Fev' },
  { value: 3, label: 'Mar' },
  { value: 4, label: 'Abr' },
  { value: 5, label: 'Mai' },
  { value: 6, label: 'Jun' },
  { value: 7, label: 'Jul' },
  { value: 8, label: 'Ago' },
  { value: 9, label: 'Set' },
  { value: 10, label: 'Out' },
  { value: 11, label: 'Nov' },
  { value: 12, label: 'Dez' }
];

export default function ScheduleAndLocation({
  location,
  onLocationChange,
  dateRange,
  onDateRangeChange,
  operatingSchedule,
  onOperatingScheduleChange,
  selectedFaces,
  onFacesChange
}) {
  const faces = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];

  const toggleFace = (face) => {
    if (selectedFaces.includes(face)) {
      onFacesChange(selectedFaces.filter(f => f !== face));
    } else {
      onFacesChange([...selectedFaces, face]);
    }
  };

  const toggleDay = (dayValue) => {
    const newDias = operatingSchedule.diasSemana.includes(dayValue)
      ? operatingSchedule.diasSemana.filter(d => d !== dayValue)
      : [...operatingSchedule.diasSemana, dayValue].sort((a, b) => a - b);
    onOperatingScheduleChange({ ...operatingSchedule, diasSemana: newDias });
  };

  const toggleMonth = (monthValue) => {
    const mesesAtivos = operatingSchedule.mesesAtivos || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const newMeses = mesesAtivos.includes(monthValue)
      ? mesesAtivos.filter(m => m !== monthValue)
      : [...mesesAtivos, monthValue].sort((a, b) => a - b);
    onOperatingScheduleChange({ ...operatingSchedule, mesesAtivos: newMeses });
  };

  const selectWeekdays = () => {
    onOperatingScheduleChange({ ...operatingSchedule, diasSemana: [1, 2, 3, 4, 5] });
  };

  const selectAllDays = () => {
    onOperatingScheduleChange({ ...operatingSchedule, diasSemana: [0, 1, 2, 3, 4, 5, 6] });
  };

  const selectAllMonths = () => {
    onOperatingScheduleChange({ ...operatingSchedule, mesesAtivos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] });
  };

  const hoursPerDay = operatingSchedule.horaInicio <= operatingSchedule.horaFim
    ? operatingSchedule.horaFim - operatingSchedule.horaInicio
    : (24 - operatingSchedule.horaInicio) + operatingSchedule.horaFim;
  const daysPerWeek = operatingSchedule.diasSemana.length;
  const hoursPerWeek = daysPerWeek * hoursPerDay;

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          Localização e Período
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Localização */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block flex items-center gap-1">
            <MapPin className="w-3 h-3" /> Localização
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-400">Latitude</Label>
              <Input
                type="number"
                step="0.001"
                value={location.latitude}
                onChange={(e) => onLocationChange({ ...location, latitude: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Longitude</Label>
              <Input
                type="number"
                step="0.001"
                value={location.longitude}
                onChange={(e) => onLocationChange({ ...location, longitude: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Período de Cálculo */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Período de Cálculo
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-400">Data Início</Label>
              <Input
                type="date"
                value={dateRange.inicio}
                onChange={(e) => onDateRangeChange({ ...dateRange, inicio: e.target.value })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Data Fim</Label>
              <Input
                type="date"
                value={dateRange.fim}
                onChange={(e) => onDateRangeChange({ ...dateRange, fim: e.target.value })}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Horário de Funcionamento */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block flex items-center gap-1">
            <Clock className="w-3 h-3" /> Horário de Funcionamento
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-400">Hora Início</Label>
              <Input
                type="number"
                min="0"
                max="23"
                value={operatingSchedule.horaInicio}
                onChange={(e) => onOperatingScheduleChange({ ...operatingSchedule, horaInicio: parseInt(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Hora Fim</Label>
              <Input
                type="number"
                min="0"
                max="23"
                value={operatingSchedule.horaFim}
                onChange={(e) => onOperatingScheduleChange({ ...operatingSchedule, horaFim: parseInt(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Dias da Semana */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block">Dias da Semana</Label>
          <div className="flex gap-2 mb-2 flex-wrap">
            {DAYS_OF_WEEK.map(day => (
              <button
                key={day.value}
                onClick={() => toggleDay(day.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${
                  operatingSchedule.diasSemana.includes(day.value)
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={selectWeekdays} className="text-xs text-blue-600 hover:underline">
              Dias úteis
            </button>
            <button onClick={selectAllDays} className="text-xs text-blue-600 hover:underline">
              Todos os dias
            </button>
          </div>
        </div>

        {/* Meses do Ano */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block">Meses do Ano</Label>
          <div className="flex gap-2 mb-2 flex-wrap">
            {MONTHS.map(month => (
              <button
                key={month.value}
                onClick={() => toggleMonth(month.value)}
                className={`px-2 py-1 text-xs font-medium rounded transition-all ${
                  (operatingSchedule.mesesAtivos || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).includes(month.value)
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {month.label}
              </button>
            ))}
          </div>
          <button onClick={selectAllMonths} className="text-xs text-blue-600 hover:underline">
            Todos os meses
          </button>
        </div>

        {/* Fachadas com Incidência Solar */}
        <div>
          <Label className="text-xs text-gray-500 mb-2 block">Fachadas com Incidência Solar</Label>
          <div className="flex flex-wrap gap-2">
            {faces.map(face => (
              <button
                key={face}
                onClick={() => toggleFace(face)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                  selectedFaces.includes(face)
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-orange-300'
                }`}
              >
                {face}
              </button>
            ))}
          </div>
        </div>

        {/* Resumo */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-500">Horas/dia:</span>
              <span className="ml-2 font-medium">{hoursPerDay}h</span>
            </div>
            <div>
              <span className="text-gray-500">Dias/semana:</span>
              <span className="ml-2 font-medium">{daysPerWeek}</span>
            </div>
            <div>
              <span className="text-gray-500">Horas/semana:</span>
              <span className="ml-2 font-medium">{hoursPerWeek}h</span>
            </div>
            <div>
              <span className="text-gray-500">Horas/ano:</span>
              <span className="ml-2 font-medium text-orange-600">{Math.round(hoursPerWeek * 52)}h</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
