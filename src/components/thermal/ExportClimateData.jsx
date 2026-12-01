import React from 'react';
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { SOLAR_FACTORS } from './MaterialsData';

// Calcula radiação em uma fachada baseado na radiação horizontal
function calculateFacadeRadiation(horizontalRadiation, hour, orientation) {
  const solarFactors = SOLAR_FACTORS[orientation] || SOLAR_FACTORS['N'];
  const factor = solarFactors[hour] || 0;
  return Math.round(horizontalRadiation * factor);
}

export default function ExportClimateData({ climateData, latitude, longitude, selectedFaces = [], disabled }) {
  
  const exportToCSV = () => {
    if (!climateData || climateData.length === 0) return;
    
    // Fachadas a incluir (usa todas se nenhuma selecionada)
    const faces = selectedFaces.length > 0 ? selectedFaces : ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
    
    // Cabeçalho do CSV
    const headers = [
      'Dia do Ano',
      'Mês',
      'Hora',
      'Temperatura (°C)',
      'Umidade Relativa (%)',
      'Radiação Horizontal (W/m²)',
      'Radiação Direta (W/m²)',
      'Radiação Difusa (W/m²)',
      'Velocidade Vento (m/s)',
      ...faces.map(f => `Rad. ${f} (W/m²)`)
    ];
    
    // Gera linhas do CSV
    const rows = climateData.map(d => {
      const horizontalRad = d.radiation_horizontal || d.radiation || 0;
      const directRad = d.radiation_direct || 0;
      const diffuseRad = d.radiation_diffuse || 0;
      const windSpeed = d.wind_speed || 0;
      const humidity = d.relative_humidity || 60;
      
      const facadeRadiations = faces.map(face => 
        calculateFacadeRadiation(horizontalRad, d.hour, face)
      );
      
      return [
        d.day + 1,
        d.month + 1,
        d.hour,
        d.temperature?.toFixed(1) || '0',
        humidity.toFixed(1),
        horizontalRad,
        directRad,
        diffuseRad,
        windSpeed.toFixed(1),
        ...facadeRadiations
      ];
    });
    
    // Adiciona metadados no início
    const metadata = [
      ['# Dados Meteorológicos - PVGIS'],
      [`# Latitude: ${latitude}`],
      [`# Longitude: ${longitude}`],
      [`# Fachadas incluídas: ${faces.join(', ')}`],
      [`# Total de registros: ${climateData.length}`],
      [`# Gerado em: ${new Date().toLocaleString('pt-BR')}`],
      []
    ];
    
    // Monta o CSV
    const csvContent = [
      ...metadata.map(row => row.join(',')),
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Cria e dispara download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `dados_meteorologicos_${latitude.toFixed(2)}_${longitude.toFixed(2)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Button 
      onClick={exportToCSV} 
      disabled={disabled || !climateData || climateData.length === 0}
      variant="outline"
      className="gap-2"
    >
      <Download className="w-4 h-4" />
      Exportar Dados Climáticos (CSV)
    </Button>
  );
}