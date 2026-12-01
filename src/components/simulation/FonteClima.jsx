import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  CloudSun, FileUp, PencilLine, Loader2, MapPin, AlertTriangle, Sun, Database, Download
} from 'lucide-react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import TMYDataUploader from '@/components/thermal/TMYDataUploader';
import EditorClima from './EditorClima';
import {
  importarPvgis, importarOpenMeteo, estatisticasClima, resumoMensalClima, baixarClimaCsv
} from '@/lib/clima';

export default function FonteClima({
  latitude, longitude, onLocalChange, clima, onClimaChange, fonte, onFonteChange
}) {
  const [carregando, setCarregando] = useState(null);
  const [erro, setErro] = useState('');
  const [modoManual, setModoManual] = useState(false);
  const [mostrarUpload, setMostrarUpload] = useState(false);

  const stats = estatisticasClima(clima);
  const mensal = resumoMensalClima(clima);

  const importar = async (origem) => {
    setErro('');
    setCarregando(origem);
    try {
      const dados = origem === 'pvgis'
        ? await importarPvgis(latitude, longitude)
        : await importarOpenMeteo(latitude, longitude);
      onClimaChange(dados);
      onFonteChange(origem);
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(null);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-500" />
            Localização da simulação
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500">Latitude</Label>
            <Input type="number" step="0.0001" value={latitude}
              onChange={(e) => onLocalChange({ latitude: parseFloat(e.target.value) || 0, longitude })} />
          </div>
          <div>
            <Label className="text-xs text-gray-500">Longitude</Label>
            <Input type="number" step="0.0001" value={longitude}
              onChange={(e) => onLocalChange({ latitude, longitude: parseFloat(e.target.value) || 0 })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-500" />
            Banco meteorológico
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="border rounded-lg p-3 space-y-2 bg-gray-50/60">
              <div className="flex items-center gap-2 font-medium text-sm text-gray-700">
                <CloudSun className="w-4 h-4 text-blue-500" />
                PVGIS
                <Badge variant="outline" className="text-[10px] text-green-600">proxy Vite local</Badge>
              </div>
              <p className="text-xs text-gray-500">
                Ano meteorológico típico do Joint Research Centre (8760 h). A chamada passa pelo
                proxy local do Vite para evitar CORS, sem Backend Function da Base44.
              </p>
              <Button size="sm" className="w-full" variant="outline"
                onClick={() => importar('pvgis')} disabled={!!carregando}>
                <Sun className="w-4 h-4 mr-1" />
                {carregando === 'pvgis' ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null}
                {carregando === 'pvgis' ? 'Importando...' : 'Importar PVGIS'}
              </Button>
            </div>

            <div className="border rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 font-medium text-sm text-gray-700">
                <Sun className="w-4 h-4 text-amber-500" />
                Open-Meteo
              </div>
              <p className="text-xs text-gray-500">
                Série horária de um ano inteiro, com radiação global, direta e difusa.
              </p>
              <Button size="sm" variant="outline" className="w-full"
                onClick={() => importar('open-meteo')} disabled={!!carregando}>
                {carregando === 'open-meteo' ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <CloudSun className="w-4 h-4 mr-1" />}
                Importar Open-Meteo
              </Button>
            </div>

            <div className="border rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 font-medium text-sm text-gray-700">
                <FileUp className="w-4 h-4 text-purple-500" />
                Arquivo próprio
              </div>
              <p className="text-xs text-gray-500">
                CSV ou TXT de outro banco, com vários anos para cálculo de TMY.
              </p>
              <Button size="sm" variant="outline" className="w-full"
                onClick={() => setMostrarUpload(!mostrarUpload)}>
                <FileUp className="w-4 h-4 mr-1" />
                {mostrarUpload ? 'Fechar importação' : 'Importar arquivo'}
              </Button>
            </div>
          </div>

          {erro && (
            <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{erro}</span>
            </div>
          )}

          {mostrarUpload && (
            <TMYDataUploader
              tmyData={clima}
              onDataLoaded={(dados) => {
                onClimaChange(dados || []);
                onFonteChange('arquivo');
              }}
            />
          )}

          {stats && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500">Horas</span>
                  <div className="font-bold text-gray-800">{stats.registros.toLocaleString('pt-BR')}</div>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500">Temp. média</span>
                  <div className="font-bold text-gray-800">{stats.tempMedia} °C</div>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500">Faixa</span>
                  <div className="font-bold text-gray-800">{stats.tempMin} a {stats.tempMax} °C</div>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500">Radiação anual</span>
                  <div className="font-bold text-gray-800">{stats.ghiAnual} kWh/m²</div>
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500">Fonte</span>
                  <div className="font-bold text-gray-800 uppercase text-[11px]">{fonte}</div>
                </div>
              </div>

              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={mensal} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="t" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="r" dataKey="radiacaoMedia" name="Radiação (W/m²)" fill="#fbbf24" radius={[3, 3, 0, 0]} />
                    <Line yAxisId="t" type="monotone" dataKey="tempMedia" name="Temp. média (°C)" stroke="#ef4444" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge className="bg-green-100 text-green-700">Clima carregado</Badge>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => baixarClimaCsv(clima)}>
                    <Download className="w-4 h-4 mr-1" />
                    Baixar CSV (Excel)
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setModoManual(!modoManual)}>
                    <PencilLine className="w-4 h-4 mr-1" />
                    {modoManual ? 'Fechar edição manual' : 'Editar dados manualmente'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!stats && (
            <div className="text-center py-6 text-sm text-gray-400">
              Importe um banco meteorológico para começar a simular.
            </div>
          )}
        </CardContent>
      </Card>

      {modoManual && clima?.length > 0 && (
        <EditorClima clima={clima} onClimaChange={onClimaChange} />
      )}
    </div>
  );
}
