import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Thermometer, Wind, Sun } from "lucide-react";

export default function ResultsPanel({ resultados, isLoading }) {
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

  if (!resultados) {
    return (
      <Card className="shadow-md">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">Configure o ambiente e clique em calcular</p>
        </CardContent>
      </Card>
    );
  }

  const { resumo } = resultados;

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Zap className="w-5 h-5 text-orange-500" />
          Resultados do Cálculo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-orange-600" />
              <span className="text-xs text-orange-700 font-medium">Carga Máxima</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">
              {resumo.cargaMaxima?.toFixed(0)} <span className="text-sm font-normal">W</span>
            </p>
            <p className="text-xs text-orange-500 mt-1">
              {resumo.cargaMaximaBTU?.toFixed(0)} BTU/h
            </p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Wind className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-blue-700 font-medium">Carga em TR</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {resumo.cargaMaximaTR?.toFixed(2)} <span className="text-sm font-normal">TR</span>
            </p>
            <p className="text-xs text-blue-500 mt-1">
              Hora pico: {String(resumo.horaMaxima).padStart(2, '0')}:00
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <Thermometer className="w-4 h-4 text-green-600" />
              <span className="text-xs text-green-700 font-medium">Carga Média</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {resumo.cargaMedia?.toFixed(0)} <span className="text-sm font-normal">W</span>
            </p>
            <p className="text-xs text-green-500 mt-1">
              {(resumo.cargaMedia * 3.412)?.toFixed(0)} BTU/h
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <Sun className="w-4 h-4 text-purple-600" />
              <span className="text-xs text-purple-700 font-medium">Fator de Carga</span>
            </div>
            <p className="text-2xl font-bold text-purple-600">
              {((resumo.cargaMedia / resumo.cargaMaxima) * 100).toFixed(0)} <span className="text-sm font-normal">%</span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}