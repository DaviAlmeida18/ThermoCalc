import React from 'react';
import { FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Abre a impressão da aba atualmente visível.
 * No diálogo do navegador, o usuário pode escolher "Salvar como PDF".
 * A impressão nativa preserva gráficos SVG, tabelas e o layout responsivo.
 */
export default function ExportTabPdfButton({ tabName = 'ThermoCalc' }) {
  const exportPdf = () => {
    const previousTitle = document.title;
    document.title = `ThermoCalc - ${tabName}`;
    window.print();
    document.title = previousTitle;
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={exportPdf}
      className="print:hidden border-slate-300 text-slate-700 hover:bg-slate-50"
      title="Abra a impressão e escolha Salvar como PDF"
    >
      <FileDown className="mr-2 h-4 w-4" />
      Exportar PDF
    </Button>
  );
}
