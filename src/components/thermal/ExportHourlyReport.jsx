import React from 'react';
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function ExportHourlyReport({ resultados }) {
  const exportToCSV = () => {
    if (!resultados?.horario || resultados.horario.length === 0) return;

    // Cabeçalho do CSV
    const headers = [
      'Dia',
      'Hora',
      'Temp Externa (°C)',
      'Radiação Horiz (W/m²)',
      'Umidade Externa (%)',
      'Paredes (W)',
      'Teto (W)',
      'Piso (W)',
      'Janelas Condução (W)',
      'Janelas Solar (W)',
      'Janelas Total (W)',
      'Ventilação (W)',
      'Pessoas (W)',
      'Iluminação (W)',
      'Equipamentos (W)',
      'Total Envelope (W)',
      'Total Internas (W)',
      'Carga Total (W)',
      'Carga Total (BTU/h)'
    ];

    // Gera linhas do CSV
    const rows = resultados.horario.map(h => {
      const totalParedes = h.cargas.paredes.reduce((s, p) => s + (p.carga || 0), 0);
      const totalJanelas = h.cargas.janelas.reduce((s, j) => s + (j.total || 0), 0);
      const totalJanelasConducao = h.cargas.janelas.reduce((s, j) => s + (j.conducao || 0), 0);
      const totalJanelasSolar = h.cargas.janelas.reduce((s, j) => s + (j.solar || 0), 0);
      const totalTeto = h.cargas.teto?.conducao || 0;
      const totalPiso = h.cargas.piso?.conducao || 0;

      return [
        h.dia + 1,
        String(h.hora).padStart(2, '0') + ':00',
        h.temperaturaExterna?.toFixed(1) || '0',
        h.radiacaoHorizontal || 0,
        h.cargas.ventilacaoDetalhes?.h_ext ? 
          ((Math.exp((17.27 * h.temperaturaExterna) / (h.temperaturaExterna + 237.3)) * 0.61078 / 
          (parseFloat(h.cargas.ventilacaoDetalhes.h_ext) - 1.006 * h.temperaturaExterna)) * 100).toFixed(1) 
          : '60',
        totalParedes.toFixed(0),
        totalTeto.toFixed(0),
        totalPiso.toFixed(0),
        totalJanelasConducao.toFixed(0),
        totalJanelasSolar.toFixed(0),
        totalJanelas.toFixed(0),
        (h.cargas.ventilacao || 0).toFixed(0),
        (h.cargas.pessoas.total || 0).toFixed(0),
        (h.cargas.iluminacao || 0).toFixed(0),
        (h.cargas.equipamentos || 0).toFixed(0),
        h.totais.envelope.toFixed(0),
        h.totais.internas.toFixed(0),
        h.totais.total.toFixed(0),
        (h.totais.total * 3.412).toFixed(0)
      ];
    });

    // Adiciona metadados
    const metadata = [
      ['# Relatório Horário Detalhado - Carga Térmica'],
      [`# Total de horas calculadas: ${resultados.horario.length}`],
      [`# Carga máxima: ${resultados.resumo.cargaMaxima} W (${resultados.resumo.cargaMaximaBTU} BTU/h)`],
      [`# Gerado em: ${new Date().toLocaleString('pt-BR')}`],
      []
    ];

    // Monta o CSV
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
    link.setAttribute('download', `relatorio_horario_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Button 
      onClick={exportToCSV} 
      disabled={!resultados || !resultados.horario}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <Download className="w-4 h-4" />
      Exportar CSV
    </Button>
  );
}