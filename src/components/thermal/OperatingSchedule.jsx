import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Clock } from "lucide-react";

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dom', short: 'D' },
  { value: 1, label: 'Seg', short: 'S' },
  { value: 2, label: 'Ter', short: 'T' },
  { value: 3, label: 'Qua', short: 'Q' },
  { value: 4, label: 'Qui', short: 'Q' },
  { value: 5, label: 'Sex', short: 'S' },
  { value: 6, label: 'Sáb', short: 'S' }
];

export default function OperatingSchedule({ schedule, onScheduleChange }) {
  const { horaInicio, horaFim, diasSemana } = schedule;

  const toggleDay = (dayValue) => {
    const newDias = diasSemana.includes(dayValue)
      ? diasSemana.filter(d => d !== dayValue)
      : [...diasSemana, dayValue].sort((a, b) => a - b);
    onScheduleChange({ ...schedule, diasSemana: newDias });
  };

  const selectWeekdays = () => {
    onScheduleChange({ ...schedule, diasSemana: [1, 2, 3, 4, 5] });
  };

  const selectAll = () => {
    onScheduleChange({ ...schedule, diasSemana: [0, 1, 2, 3, 4, 5, 6] });
  };

  const hoursPerWeek = diasSemana.length * (horaFim - horaInicio + 1);
  const hoursPerYear = Math.round(hoursPerWeek * 52);

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          Horário de Operação do Ar-Condicionado
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-gray-500">Hora Início</Label>
            <Input
              type="number"
              min="0"
              max="23"
              value={horaInicio}
              onChange={(e) => onScheduleChange({ ...schedule, horaInicio: parseInt(e.target.value) })}
              className="h-9"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500">Hora Fim</Label>
            <Input
              type="number"
              min="0"
              max="23"
              value={horaFim}
              onChange={(e) => onScheduleChange({ ...schedule, horaFim: parseInt(e.target.value) })}
              className="h-9"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-gray-500 mb-2 block">Dias da Semana</Label>
          <div className="flex gap-2 mb-2">
            {DAYS_OF_WEEK.map(day => (
              <button
                key={day.value}
                onClick={() => toggleDay(day.value)}
                className={`w-10 h-10 rounded-full text-xs font-medium transition-all ${
                  diasSemana.includes(day.value)
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={selectWeekdays}
              className="text-xs text-blue-600 hover:underline"
            >
              Dias úteis
            </button>
            <button
              onClick={selectAll}
              className="text-xs text-blue-600 hover:underline"
            >
              Todos os dias
            </button>
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Horas/dia:</span>
              <span className="ml-2 font-medium">{horaFim - horaInicio + 1}h</span>
            </div>
            <div>
              <span className="text-gray-500">Dias/semana:</span>
              <span className="ml-2 font-medium">{diasSemana.length}</span>
            </div>
            <div>
              <span className="text-gray-500">Horas/semana:</span>
              <span className="ml-2 font-medium">{hoursPerWeek}h</span>
            </div>
            <div>
              <span className="text-gray-500">Horas/ano:</span>
              <span className="ml-2 font-medium text-orange-600">{hoursPerYear}h</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}