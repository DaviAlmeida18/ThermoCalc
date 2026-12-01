import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, Download, Code, FolderTree } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CodeExporter() {
  const [downloading, setDownloading] = useState(false);

  const projectFiles = [
    // Pages
    { path: 'pages/CargaTermica.jsx', category: 'Pages' },
    { path: 'pages/Projetos.jsx', category: 'Pages' },
    
    // Components - Thermal
    { path: 'components/thermal/ScheduleAndLocation.jsx', category: 'Components' },
    { path: 'components/thermal/EnvironmentForm.jsx', category: 'Components' },
    { path: 'components/thermal/ResultsPanel.jsx', category: 'Components' },
    { path: 'components/thermal/TimelineChart.jsx', category: 'Components' },
    { path: 'components/thermal/HourlyReport.jsx', category: 'Components' },
    { path: 'components/thermal/BinHoursTable.jsx', category: 'Components' },
    { path: 'components/thermal/MonthlyChart.jsx', category: 'Components' },
    { path: 'components/thermal/ThermalCalculations.jsx', category: 'Components' },
    { path: 'components/thermal/AnnualCalculation.jsx', category: 'Components' },
    { path: 'components/thermal/PVGISWeatherData.jsx', category: 'Components' },
    { path: 'components/thermal/BinHoursCalculator.jsx', category: 'Components' },
    { path: 'components/thermal/ExportClimateData.jsx', category: 'Components' },
    { path: 'components/thermal/CalculationMemorial.jsx', category: 'Components' },
    { path: 'components/thermal/AirConditionerSelector.jsx', category: 'Components' },
    { path: 'components/thermal/ISO16358Calculator.jsx', category: 'Components' },
    { path: 'components/thermal/ExportProjectReport.jsx', category: 'Components' },
    { path: 'components/thermal/MaterialsData.jsx', category: 'Components' },
    { path: 'components/thermal/LocationSelector.jsx', category: 'Components' },
    { path: 'components/thermal/OperatingSchedule.jsx', category: 'Components' },
    { path: 'components/thermal/MaterialImagePreview.jsx', category: 'Components' },
    { path: 'components/thermal/ExportHourlyReport.jsx', category: 'Components' },
    
    // Functions
    { path: 'functions/fetchPVGISData.js', category: 'Functions' },
    
    // Entities
    { path: 'entities/Projeto.json', category: 'Entities' },
    { path: 'entities/CalculoTermico.json', category: 'Entities' },
  ];

  const downloadFile = async (filePath) => {
    try {
      const response = await fetch(`/api/files/${filePath}`);
      if (!response.ok) {
        // Se a API não existir, tentamos outra abordagem
        alert('Arquivo não encontrado no servidor');
        return;
      }
      
      const content = await response.text();
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filePath.split('/').pop();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao baixar arquivo:', error);
      alert('Erro ao baixar arquivo: ' + error.message);
    }
  };

  const downloadAllAsText = () => {
    setDownloading(true);
    
    // Cria um arquivo de texto com a lista de todos os arquivos
    const content = `LISTA DE ARQUIVOS DO PROJETO - CALCULADORA DE CARGA TÉRMICA
=================================================================

ESTRUTURA DO PROJETO:
${projectFiles.map(f => `  ${f.path}`).join('\n')}

=================================================================
INSTRUÇÕES:

Para obter o código completo de cada arquivo:

1. Acesse o dashboard da Base44
2. Navegue até "Code Files" no menu lateral
3. Localize cada arquivo na lista acima
4. Clique para visualizar/editar o conteúdo

Ou use a ferramenta de exportação individual abaixo para baixar
cada arquivo separadamente.

Total de arquivos: ${projectFiles.length}
Data de exportação: ${new Date().toLocaleString('pt-BR')}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estrutura-projeto-carga-termica.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setTimeout(() => setDownloading(false), 500);
  };

  const groupedFiles = projectFiles.reduce((acc, file) => {
    if (!acc[file.category]) {
      acc[file.category] = [];
    }
    acc[file.category].push(file);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Code className="w-5 h-5 text-blue-500" />
            Exportar Código-Fonte do Projeto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-700 mb-3">
              Este projeto contém <strong>{projectFiles.length} arquivos</strong> organizados em componentes, páginas, funções e entidades.
            </p>
            <Button 
              onClick={downloadAllAsText}
              disabled={downloading}
              className="w-full bg-blue-500 hover:bg-blue-600"
            >
              <FolderTree className="w-4 h-4 mr-2" />
              {downloading ? 'Gerando...' : 'Baixar Estrutura Completa (.txt)'}
            </Button>
          </div>

          <div className="text-xs text-gray-500 bg-yellow-50 p-3 rounded">
            <strong>Nota:</strong> Para exportar o código completo, acesse o dashboard da Base44 → Code Files.
            Esta listagem mostra a estrutura do projeto para referência.
          </div>
        </CardContent>
      </Card>

      {Object.entries(groupedFiles).map(([category, files]) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileDown className="w-4 h-4 text-gray-500" />
              {category} ({files.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {files.map((file) => (
                <div
                  key={file.path}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <div className="font-mono text-sm text-gray-800">{file.path}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {file.path.endsWith('.jsx') && <Badge variant="outline" className="text-xs">React Component</Badge>}
                      {file.path.endsWith('.js') && <Badge variant="outline" className="text-xs">JavaScript</Badge>}
                      {file.path.endsWith('.json') && <Badge variant="outline" className="text-xs">JSON Schema</Badge>}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // Copia o caminho para a área de transferência
                      navigator.clipboard.writeText(file.path);
                      alert('Caminho copiado! Cole no dashboard da Base44 para localizar o arquivo.');
                    }}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Copiar Path
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm text-orange-800 mb-2">Como exportar o código completo:</h3>
          <ol className="text-sm text-orange-700 space-y-1 list-decimal list-inside">
            <li>Acesse o dashboard da Base44</li>
            <li>Clique em "Code Files" no menu lateral esquerdo</li>
            <li>Navegue pelas pastas: pages, components, functions, entities</li>
            <li>Clique em cada arquivo para visualizar o código</li>
            <li>Use Ctrl+C / Cmd+C para copiar o conteúdo</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}