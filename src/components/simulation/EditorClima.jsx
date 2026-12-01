import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PencilLine, Thermometer } from 'lucide-react';
import { NOMES_MESES, ajustarMes, atualizarHora } from '@/lib/clima';

const CAMPOS = [
  { chave: 'temperature', rotulo: 'Temp. (°C)', passo: 0.1 },
  { chave: 'relative_humidity', rotulo: 'UR (%)', passo: 1 },
  { chave: 'radiation_horizontal', rotulo: 'GHI (W/m²)', passo: 1 },
  { chave: 'radiation_direct', rotulo: 'DNI (W/m²)', passo: 1 },
  { chave: 'radiation_diffuse', rotulo: 'DHI (W/m²)', passo: 1 },
  { chave: 'wind_speed', rotulo: 'Vento (m/s)', passo: 0.1 }
];

const LinhaHora = React.memo(function LinhaHora({ item, indice, dia, onCampo }) {
  const inicioDoDia = item.hour === 0;
  return (
    <tr className={`border-t ${inicioDoDia ? 'bg-gray-50/80' : 'hover:bg-orange-50/40'}`}>
      <td className={`p-1.5 ${inicioDoDia ? 'font-semibold text-gray-700' : 'text-gray-400'}`}>{dia}</td>
      <td className="p-1.5 font-medium text-gray-600">{String(item.hour).padStart(2, '0')}:00</td>
      {CAMPOS.map((c) => (
        <td key={c.chave} className="p-1">
          <Input
            type="number"
            step={c.passo}
            value={item[c.chave]}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              onCampo(indice, c.chave, Number.isFinite(v) ? v : 0);
            }}
            className="h-7 text-xs px-1.5"
          />
        </td>
      ))}
    </tr>
  );
});

export default function EditorClima({ clima, onClimaChange }) {
  const [mes, setMes] = useState(0);
  const [deltaT, setDeltaT] = useState(0);
  const [fatorR, setFatorR] = useState(1);

  const climaRef = useRef(clima);
  climaRef.current = clima;

  const alterarCampo = useCallback(
    (indice, campo, valor) => {
      onClimaChange(atualizarHora(climaRef.current, indice, campo, valor));
    },
    [onClimaChange]
  );

  const linhas = useMemo(
    () => clima
      .map((h, i) => ({
        h,
        i,
        dia: new Date(Date.UTC(h.year || 2000, 0, (h.day || 0) + 1)).getUTCDate()
      }))
      .filter(({ h }) => h.month === mes)
      .sort((a, b) => a.h.day - b.h.day || a.h.hour - b.h.hour),
    [clima, mes]
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <PencilLine className="w-5 h-5 text-purple-500" />
          Edição manual do banco meteorológico
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <Label className="text-xs text-gray-500">Mês</Label>
            <Select value={String(mes)} onValueChange={(v) => setMes(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {NOMES_MESES.map((nome, i) => (
                  <SelectItem key={nome} value={String(i)}>{nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-gray-500">Ajuste do mês (°C)</Label>
            <Input type="number" step="0.5" value={deltaT}
              onChange={(e) => setDeltaT(parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <Label className="text-xs text-gray-500">Fator de radiação</Label>
            <Input type="number" step="0.05" value={fatorR}
              onChange={(e) => setFatorR(parseFloat(e.target.value) || 1)} />
          </div>
          <Button variant="outline"
            onClick={() => onClimaChange(ajustarMes(clima, mes, deltaT, fatorR))}>
            <Thermometer className="w-4 h-4 mr-1" />
            Aplicar a {NOMES_MESES[mes]}
          </Button>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Todos os dias de {NOMES_MESES[mes]} — {linhas.length} horas</span>
          <span>As alterações valem imediatamente para a simulação</span>
        </div>

        <div className="overflow-auto max-h-[600px] border rounded">
          <table className="w-full text-xs">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="p-1.5 text-left font-medium text-gray-600">Dia</th>
                <th className="p-1.5 text-left font-medium text-gray-600">Hora</th>
                {CAMPOS.map((c) => (
                  <th key={c.chave} className="p-1.5 text-left font-medium text-gray-600 whitespace-nowrap">
                    {c.rotulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map(({ h, i, dia }) => (
                <LinhaHora key={i} item={h} indice={i} dia={dia} onCampo={alterarCampo} />
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}