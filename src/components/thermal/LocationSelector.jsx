import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Calendar, Clock } from "lucide-react";

export default function LocationSelector({
  location,
  onLocationChange,
  dateRange,
  onDateRangeChange,
  timeRange,
  onTimeRangeChange,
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

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <MapPin className="w-5 h-5 text-orange-500" />
          Localização e Período
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500">Latitude</Label>
            <Input
              type="number"
              step="0.001"
              value={location.latitude}
              onChange={(e) => onLocationChange({ ...location, latitude: parseFloat(e.target.value) })}
              className="h-9"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500">Longitude</Label>
            <Input
              type="number"
              step="0.001"
              value={location.longitude}
              onChange={(e) => onLocationChange({ ...location, longitude: parseFloat(e.target.value) })}
              className="h-9"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Data Início
            </Label>
            <Input
              type="date"
              value={dateRange.inicio}
              onChange={(e) => onDateRangeChange({ ...dateRange, inicio: e.target.value })}
              className="h-9"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Data Fim
            </Label>
            <Input
              type="date"
              value={dateRange.fim}
              onChange={(e) => onDateRangeChange({ ...dateRange, fim: e.target.value })}
              className="h-9"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Hora Início
            </Label>
            <Input
              type="time"
              value={timeRange.inicio}
              onChange={(e) => onTimeRangeChange({ ...timeRange, inicio: e.target.value })}
              className="h-9"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Hora Fim
            </Label>
            <Input
              type="time"
              value={timeRange.fim}
              onChange={(e) => onTimeRangeChange({ ...timeRange, fim: e.target.value })}
              className="h-9"
            />
          </div>
        </div>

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
      </CardContent>
    </Card>
  );
}