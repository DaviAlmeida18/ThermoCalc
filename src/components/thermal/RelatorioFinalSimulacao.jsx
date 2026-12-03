import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, ClipboardList, FileText, Printer, Thermometer, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const n = (value, digits = 2) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString('pt-BR', { maximumFractionDigits: digits })
    : '—';
};

const value = (object, ...keys) => keys.reduce((current, key) => current ?? object?.[key], undefined);

function Metric({ label, value: metricValue, unit, tone = 'slate' }) {
  return (
    <div className={`rounded-lg border border-${tone}-100 bg-${tone}-50 p-3`}>
      <div className="text-xs text-slate-600">{label}</div>
      <strong className={`text-xl text-${tone}-700`}>{metricValue}</strong>
      {unit && <div className="text-xs text-slate-500">{unit}</div>}
    </div>
  );
}

function EmptyState({ children }) {
  return <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">{children}</div>;
}

export default function RelatorioFinalSimulacao({
  projeto,
  location,
  geometria,
  paredes = [],
  teto,
  piso,
  janelas = [],
  ocupacao,
  temperaturaConforto,
  operatingSchedule,
  resultados,
  annualResults,
  binHoursData,
  addedEquipments = [],
  savedCalculations = [],
  climateData
}) {
  const hourlyData = useMemo(() => {
    const rows = annualResults?.hourlyResults || annualResults?.horario || annualResults?.results || resultados?.horario || [];
    return rows.slice(0, 8760).map((row, index) => ({
      hora: index + 1,
      carga: Number(value(row, 'total', 'load', 'carga', 'totais')?.total ?? row.total ?? row.load ?? row.carga ?? 0) || 0,
      temperatura: Number(row.temperature ?? row.temperaturaExterna ?? row.temp ?? 0) || 0
    }));
  }, [annualResults, resultados]);

  const monthlyData = useMemo(() => {
    const rows = annualResults?.monthlyResults || annualResults?.mensal || annualResults?.monthly || [];
    return rows.map((row, index) => ({
      mes: row.mes || row.month || index + 1,
      carga: Number(row.carga ?? row.load ?? row.total ?? row.energia ?? 0) || 0,
      energia: Number(row.energia ?? row.energy ?? 0) || 0
    }));
  }, [annualResults]);

  const componentData = useMemo(() => {
    const totals = resultados?.totais || resultados?.resumo || {};
    return [
      { nome: 'Condução', valor: Number(totals.conducao ?? totals.conduction ?? 0) || 0 },
      { nome: 'Solar', valor: Number(totals.solar ?? 0) || 0 },
      { nome: 'Pessoas', valor: Number(totals.pessoas ?? totals.people ?? 0) || 0 },
      { nome: 'Iluminação', valor: Number(totals.iluminacao ?? totals.lighting ?? 0) || 0 },
      { nome: 'Equipamentos', valor: Number(totals.equipamentos ?? totals.equipment ?? 0) || 0 },
      { nome: 'Ventilação', valor: Number(totals.ventilacao ?? totals.ventilation ?? 0) || 0 }
    ].filter(item => item.valor > 0);
  }, [resultados]);

  const peak = value(resultados?.resumo, 'pico', 'peak', 'cargaPico') ?? value(resultados?.totais, 'pico', 'peak', 'total');
  const seasonal = savedCalculations[savedCalculations.length - 1];
  const seasonalSummary = seasonal?.resumo || (seasonal ? { CSPF: seasonal.CSPF, CSEC: seasonal.consumoAnualKWh } : null);
  const city = projeto?.nome || projeto?.name || 'Simulação local';
  const climateRows = Array.isArray(climateData) ? climateData.length : 0;

  return (
    <div className="space-y-5 print:space-y-3" id="relatorio-final-simulacao">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Relatório final de simulação</h2>
          <p className="text-sm text-slate-500">Compilação dos dados já calculados nesta sessão, sem repetir o processamento.</p>
        </div>
        <Button onClick={() => window.print()} className="bg-slate-700 hover:bg-slate-800" title="Exporta em PDF a compilação de todas as abas"><Printer className="mr-2 h-4 w-4" />Exportar PDF completo</Button>
      </div>

      <Card className="overflow-hidden border-t-4 border-t-blue-600">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><CardTitle className="flex items-center gap-2 text-xl"><FileText className="h-5 w-5 text-blue-600" />ThermoCalc · Memorial de simulação</CardTitle><p className="mt-1 text-sm text-slate-600">{city}</p></div>
            <Badge variant="outline">{new Date().toLocaleDateString('pt-BR')}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 pt-5 md:grid-cols-3">
          <div><div className="text-xs uppercase tracking-wide text-slate-500">Localização</div><div className="font-medium">Lat. {n(location?.latitude, 4)} · Lon. {n(location?.longitude, 4)}</div><div className="text-xs text-slate-500">{climateRows ? `${climateRows.toLocaleString('pt-BR')} registros climáticos carregados` : 'Dados climáticos ainda não carregados'}</div></div>
          <div><div className="text-xs uppercase tracking-wide text-slate-500">Geometria</div><div className="font-medium">{n(geometria?.comprimento)} × {n(geometria?.largura)} × {n(geometria?.altura)} m</div><div className="text-xs text-slate-500">Área aproximada: {n(Number(geometria?.comprimento || 0) * Number(geometria?.largura || 0))} m²</div></div>
          <div><div className="text-xs uppercase tracking-wide text-slate-500">Conforto e operação</div><div className="font-medium">Setpoint: {n(temperaturaConforto, 1)} °C</div><div className="text-xs text-slate-500">{operatingSchedule?.horaInicio ?? '—'}h–{operatingSchedule?.horaFim ?? '—'}h · {ocupacao?.numero_pessoas ?? 0} ocupante(s)</div></div>
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-blue-500" />Entradas da simulação</CardTitle></CardHeader><CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div><h4 className="mb-2 font-semibold">Envoltória e materiais</h4><div className="space-y-1 text-sm"><div>{paredes.length} parede(s) cadastrada(s), {janelas.length} janela(s)</div><div>Teto: {teto?.material || 'não informado'} · {n(teto?.area)} m²</div><div>Piso: {piso?.material || 'não informado'} · {n(piso?.area)} m²</div><div>Orientações: {[...new Set(paredes.map(p => p.orientacao).filter(Boolean))].join(', ') || '—'}</div></div></div>
        <div><h4 className="mb-2 font-semibold">Ocupação e ganhos internos</h4><div className="space-y-1 text-sm"><div>Pessoas: {ocupacao?.numero_pessoas ?? '—'}</div><div>Renovações de ar: {n(ocupacao?.renovacoes_ar)} 1/h</div><div>Iluminação: {n(ocupacao?.potencia_iluminacao)} W/m²</div><div>Equipamentos: {n(ocupacao?.potencia_equipamentos)} W/m²</div></div></div>
      </CardContent></Card>

      <section><h3 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Thermometer className="h-5 w-5 text-orange-500" />Carga térmica detalhada</h3>{resultados ? <><div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4"><Metric label="Carga de pico" value={n(peak)} unit="W" tone="orange" /><Metric label="Carga total" value={n(value(resultados?.totais, 'total', 'cargaTotal') ?? value(resultados?.resumo, 'total'))} unit="W" tone="blue" /><Metric label="Temperatura de conforto" value={n(temperaturaConforto, 1)} unit="°C" tone="green" /><Metric label="Paredes analisadas" value={paredes.length} unit="faces" tone="slate" /></div>{componentData.length > 0 && <Card><CardHeader><CardTitle className="text-base">Composição dos ganhos térmicos</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={260}><BarChart data={componentData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="nome" /><YAxis /><Tooltip formatter={(v) => `${n(v)} W`} /><Bar dataKey="valor" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></CardContent></Card>}</> : <EmptyState>Calcule a carga detalhada para que o memorial apresente os indicadores e a composição dos ganhos térmicos.</EmptyState>}</section>

      <section><h3 className="mb-3 flex items-center gap-2 text-lg font-semibold"><BarChart3 className="h-5 w-5 text-indigo-500" />Evolução anual e gráficos</h3>{hourlyData.length > 0 || monthlyData.length > 0 ? <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{hourlyData.length > 0 && <Card><CardHeader><CardTitle className="text-base">Evolução horária</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={260}><LineChart data={hourlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hora" /><YAxis /><Tooltip /><Line type="monotone" dataKey="carga" stroke="#2563eb" dot={false} name="Carga" /><Line type="monotone" dataKey="temperatura" stroke="#f97316" dot={false} name="Temperatura" /></LineChart></ResponsiveContainer></CardContent></Card>}{monthlyData.length > 0 && <Card><CardHeader><CardTitle className="text-base">Resumo mensal</CardTitle></CardHeader><CardContent><ResponsiveContainer width="100%" height={260}><BarChart data={monthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="mes" /><YAxis /><Tooltip /><Bar dataKey="carga" fill="#0891b2" name="Carga" /><Bar dataKey="energia" fill="#16a34a" name="Energia" /></BarChart></ResponsiveContainer></CardContent></Card>}</div> : <EmptyState>Execute o cálculo anual para disponibilizar os gráficos de evolução horária e mensal neste relatório.</EmptyState>}</section>

      <section><h3 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Zap className="h-5 w-5 text-purple-500" />Distribuição BIN e performance sazonal</h3><div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{binHoursData ? <Card><CardHeader><CardTitle className="text-base">Resumo de horas BIN</CardTitle></CardHeader><CardContent><div className="mb-3 grid grid-cols-2 gap-2"><Metric label="Horas operacionais" value={n(binHoursData.totalOperatingHours, 0)} unit="h" tone="blue" /><Metric label="Horas de resfriamento" value={n(binHoursData.totalCoolingHours, 0)} unit="h" tone="purple" /></div><div className="max-h-64 overflow-auto"><table className="w-full text-xs"><thead className="sticky top-0 bg-slate-50"><tr><th className="p-2 text-left">Faixa</th><th className="p-2 text-right">Horas</th><th className="p-2 text-right">%</th><th className="p-2 text-right">Rad. média</th></tr></thead><tbody>{(binHoursData.bins || []).filter(row => row.hours > 0).map((row, index) => <tr className="border-b" key={index}><td className="p-2">{n(row.tempMin, 0)}–{n(row.tempMax, 0)} °C</td><td className="p-2 text-right">{n(row.hours, 0)}</td><td className="p-2 text-right">{n(row.percentual, 1)}%</td><td className="p-2 text-right">{n(row.avgRadiation, 0)}</td></tr>)}</tbody></table></div></CardContent></Card> : <EmptyState>Execute o cálculo BIN para incluir a distribuição de horas por faixa de temperatura.</EmptyState>}{seasonalSummary ? <Card><CardHeader><CardTitle className="text-base">Último cálculo ISO 16358-1</CardTitle></CardHeader><CardContent><div className="mb-3 flex flex-wrap gap-2"><Badge variant="outline">{seasonal?.metodo || 'Performance sazonal'}</Badge><Badge variant="outline">CD = {n(seasonal?.coefDegradacao ?? seasonal?.modelo?.CD, 3)}</Badge></div><div className="grid grid-cols-2 gap-2"><Metric label="CSPF" value={n(seasonalSummary.CSPF)} unit="W/W" tone="purple" /><Metric label="CSEC" value={n(seasonalSummary.CSEC ?? seasonal?.consumoAnualKWh)} unit="kWh" tone="blue" /><Metric label="CSTL" value={n(seasonalSummary.CSTL)} unit="kWh" tone="green" /><Metric label="Horas" value={n(seasonalSummary.horasFuncionamento, 0)} unit="h" tone="orange" /></div></CardContent></Card> : <EmptyState>Calcule e salve uma performance sazonal para incluir CSPF, CSEC, CSTL, horas e CD.</EmptyState>}</div></section>

      <Card><CardHeader><CardTitle className="text-base">Equipamentos considerados</CardTitle></CardHeader><CardContent>{addedEquipments.length ? <div className="grid grid-cols-1 gap-2 md:grid-cols-2">{addedEquipments.map((equipment, index) => <div key={equipment.id || index} className="rounded border p-3 text-sm"><strong>{equipment.marca ? `${equipment.marca} · ` : ''}{equipment.modelo || `Equipamento ${index + 1}`}</strong><div className="text-slate-500">{equipment.rotacao || 'Fixa'} · {n(equipment.capacidade_35c_carga_total ?? equipment.capacidade_w, 0)} W a 35 °C</div></div>)}</div> : <EmptyState>Nenhum equipamento foi adicionado à simulação.</EmptyState>}</CardContent></Card>
      <p className="text-xs leading-relaxed text-slate-500">Memorial compilado pelo ThermoCalc. Os gráficos e indicadores desta aba refletem os resultados já calculados; a ausência de dados indica que a respectiva etapa ainda não foi executada. A apresentação não substitui a verificação de projeto por profissional habilitado.</p>
    </div>
  );
}
