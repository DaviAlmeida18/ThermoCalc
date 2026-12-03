import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, FileText, Calculator, Thermometer, Sun, Wind, Users } from "lucide-react";

function Section({ title, icon: Icon, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex items-center gap-2 w-full p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        {Icon && <Icon className="w-4 h-4 text-orange-500" />}
        <span className="font-medium text-sm">{title}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2 pl-6">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Formula({ name, formula, variables, result, unit }) {
  return (
    <div className="bg-white border rounded-lg p-3 my-2 text-sm">
      <div className="font-medium text-gray-700 mb-2">{name}</div>
      <div className="bg-gray-50 p-2 rounded font-mono text-xs mb-2">
        {formula}
      </div>
      {variables && (
        <div className="text-xs text-gray-600 space-y-1 mb-2">
          {variables.map((v, i) => (
            <div key={i}>• {v.name} = {v.value} {v.unit}</div>
          ))}
        </div>
      )}
      {result !== undefined && (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-orange-50 text-orange-700">
            Resultado: {typeof result === 'number' ? result.toFixed(2) : result} {unit}
          </Badge>
        </div>
      )}
    </div>
  );
}

export default function CalculationMemorial({ resultados, params, showAllHours = false }) {
  const [expandAllHours, setExpandAllHours] = useState(showAllHours);
  
  if (!resultados || !resultados.horario || resultados.horario.length === 0) {
    return (
      <Card className="shadow-md">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">Execute o cálculo para ver o memorial detalhado</p>
        </CardContent>
      </Card>
    );
  }

  // Pega a hora de pico para mostrar os cálculos principais
  const horaPico = resultados.horario.find(h => h.totais.total === resultados.resumo.cargaMaxima) || resultados.horario[0];
  
  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="w-5 h-5 text-orange-500" />
          Memorial de Cálculo Detalhado
          <Badge className="ml-2 bg-orange-100 text-orange-700">Hora {horaPico.hora}:00 (Pico)</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        
        {/* 1. Parâmetros de Entrada */}
        <Section title="1. Parâmetros de Entrada" icon={Calculator} defaultOpen={true}>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h5 className="font-medium text-gray-700">Geometria</h5>
              <div className="text-xs space-y-1 text-gray-600">
                <p>• Comprimento: {params?.geometria?.comprimento || '-'} m</p>
                <p>• Largura: {params?.geometria?.largura || '-'} m</p>
                <p>• Altura: {params?.geometria?.altura || '-'} m</p>
                <p>• <strong>Área piso:</strong> {((params?.geometria?.comprimento || 0) * (params?.geometria?.largura || 0)).toFixed(2)} m²</p>
                <p>• <strong>Volume:</strong> {((params?.geometria?.comprimento || 0) * (params?.geometria?.largura || 0) * (params?.geometria?.altura || 0)).toFixed(2)} m³</p>
              </div>
            </div>
            <div className="space-y-2">
              <h5 className="font-medium text-gray-700">Condições</h5>
              <div className="text-xs space-y-1 text-gray-600">
                <p>• Temp. Externa: {horaPico.temperaturaExterna?.toFixed(1)}°C</p>
                <p>• Temp. Conforto: {params?.temperaturaConforto || 24}°C</p>
                <p>• <strong>ΔT:</strong> {horaPico.deltaT?.toFixed(1)}°C</p>
                <p>• Pessoas: {params?.ocupacao?.numero_pessoas || 0}</p>
                <p>• Renovações ar: {params?.ocupacao?.renovacoes_ar || 0} ACH</p>
              </div>
            </div>
          </div>
        </Section>

        {/* 2. Temperatura Externa - Dados PVGIS */}
        <Section title="2. Dados Meteorológicos (PVGIS)" icon={Thermometer}>
          <div className="bg-blue-50 p-3 rounded text-sm space-y-2">
            <p><strong>Fonte:</strong> PVGIS (Photovoltaic Geographical Information System)</p>
            <p><strong>Temperatura externa:</strong> {horaPico.temperaturaExterna?.toFixed(1)}°C</p>
            <p><strong>Radiação horizontal:</strong> {horaPico.radiacaoHorizontal || 0} W/m²</p>
            <p><strong>Hora:</strong> {horaPico.hora}:00 | <strong>Dia:</strong> {(horaPico.dia || 0) + 1}</p>
          </div>
          <div className="text-xs text-gray-500 mt-2 p-2 bg-yellow-50 rounded">
            <strong>Nota:</strong> Dados PVGIS representam um Ano Meteorológico Típico (TMY), 
            compilado a partir de dados reais de múltiplos anos para representar condições climáticas típicas.
          </div>
        </Section>

        {/* 3. Carga das Paredes - Método Temperatura Sol-Ar */}
        <Section title="3. Carga das Paredes (Sol-ar — aproximação baseada em ASHRAE)" icon={Sun}>
          <div className="space-y-3">
            <Formula
              name="Temperatura Sol-Ar (Sol-Air Temperature)"
              formula="T_sol-ar = T_ext + α × I / h_o - ε × ΔR / h_o"
              variables={[
                { name: "T_ext", value: horaPico.temperaturaExterna?.toFixed(1) || "32", unit: "°C" },
                { name: "α", value: "Absortância solar (0.3 a 0.9)", unit: "" },
                { name: "I", value: "Radiação na fachada", unit: "W/m²" },
                { name: "h_o", value: "17 (coef. externo)", unit: "W/(m².K)" },
                { name: "ε·ΔR/h_o", value: "0 para paredes; 4 para cobertura exposta", unit: "K" }
              ]}
            />
            
            <Formula
              name="Carga por condução"
              formula="Q = U × A × (T_sol-ar - T_int)"
              variables={[
                { name: "U", value: "Transmitância térmica", unit: "W/(m².K)" },
                { name: "A", value: "Área da parede", unit: "m²" },
                { name: "T_sol-ar", value: "Temperatura sol-ar", unit: "°C" },
                { name: "T_int", value: params?.temperaturaConforto || 24, unit: "°C" }
              ]}
            />
            
            <div className="text-xs text-gray-500 mt-2 p-2 bg-blue-50 rounded">
              <strong>Base ASHRAE:</strong> A temperatura sol-ar combina o efeito da temperatura do ar externo, da radiação solar
              absorvida e da troca de onda longa com o céu e os arredores. Para paredes verticais, o termo ε·ΔR/h_o é assumido como 0;
              para cobertura horizontal exposta ao céu, é usado o valor tabulado de aproximadamente 4 K (ASHRAE, 2001, cap. 29, p. 29.15).
            </div>

            <div className="mt-3">
              <h5 className="font-medium text-sm text-gray-700 mb-2">Resultados por Parede:</h5>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Orient.</th>
                      <th className="p-2 text-left">Material</th>
                      <th className="p-2 text-right">U</th>
                      <th className="p-2 text-right">α</th>
                      <th className="p-2 text-right">Área</th>
                      <th className="p-2 text-right">Rad.</th>
                      <th className="p-2 text-right">T_sol-ar</th>
                      <th className="p-2 text-right">ΔT</th>
                      <th className="p-2 text-right font-bold">Carga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {horaPico.cargas.paredes.map((p, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2">{p.orientacao}</td>
                        <td className="p-2 text-xs">{p.material}</td>
                        <td className="p-2 text-right">{p.uValue?.toFixed(2)}</td>
                        <td className="p-2 text-right">{p.absorptance?.toFixed(2)}</td>
                        <td className="p-2 text-right">{p.area?.toFixed(1)} m²</td>
                        <td className="p-2 text-right">{p.radiacaoIncidente || 0} W/m²</td>
                        <td className="p-2 text-right">{p.tempSolAr?.toFixed(1) || '-'}°C</td>
                        <td className="p-2 text-right">{p.deltaT?.toFixed(1) || '-'}°C</td>
                        <td className="p-2 text-right font-bold text-orange-600">{p.carga || 0} W</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-orange-50">
                    <tr>
                      <td colSpan={8} className="p-2 text-right font-medium">Total Paredes:</td>
                      <td className="p-2 text-right font-bold text-orange-600">
                        {horaPico.cargas.paredes.reduce((s, p) => s + (p.carga || 0), 0).toFixed(1)} W
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </Section>

        {/* 4. Carga do Teto */}
        <Section title="4. Carga Térmica do Teto/Cobertura" icon={Sun}>
          <Formula
            name="Temperatura Sol-Ar do Teto"
            formula="T_sol-ar_teto = T_ext + α × I_teto / h_o - ε × ΔR / h_o"
            variables={[
              { name: "T_ext", value: horaPico.temperaturaExterna?.toFixed(1) || "32", unit: "°C" },
              { name: "α", value: horaPico.cargas.teto?.absorptance?.toFixed(2) || "0.7", unit: "" },
                { name: "I_teto", value: horaPico.cargas.teto?.radiacao || 0, unit: "W/m² (PVGIS roof ou G(h) como fallback)" },
              { name: "h_o", value: "17", unit: "W/(m².K)" },
              { name: "ε·ΔR/h_o", value: (horaPico.cargas.teto?.radiacao || 0) > 0 ? "4" : "0", unit: "K" }
            ]}
          />
          <Formula
            name="Carga por condução"
            formula="Q_teto = U × A × (T_sol-ar_teto - T_int)"
            variables={[
              { name: "U", value: horaPico.cargas.teto?.uValue?.toFixed(2) || '-', unit: "W/(m².K)" },
              { name: "A", value: horaPico.cargas.teto?.area?.toFixed(1) || '-', unit: "m²" },
              { name: "T_sol-ar_teto", value: horaPico.cargas.teto?.tempSolAr?.toFixed(1) || '-', unit: "°C" },
              { name: "ΔT", value: horaPico.cargas.teto?.deltaT?.toFixed(1) || '-', unit: "°C" }
            ]}
            result={horaPico.cargas.teto?.conducao || 0}
            unit="W"
          />
        </Section>

        {/* 5. Carga das Janelas */}
        <Section title="5. Carga Térmica das Janelas" icon={Sun}>
          <Formula
            name="Condução através de vidro"
            formula="Q_cond = U × A × (T_ext - T_int)"
            variables={[
              { name: "U", value: "Transmitância do vidro", unit: "W/(m².K)" },
              { name: "A", value: "Área da janela", unit: "m²" },
              { name: "ΔT", value: horaPico.deltaT?.toFixed(1) || "8", unit: "°C" }
            ]}
          />
          <Formula
            name="Ganho solar através de vidro"
            formula="Q_solar = A × SHGC × I_fachada"
            variables={[
              { name: "A", value: "Área da janela", unit: "m²" },
              { name: "SHGC", value: "Fator Solar do Vidro (0.35 a 0.87)", unit: "" },
              { name: "I_fachada", value: "Radiação na orientação (de PVGIS)", unit: "W/m²" }
            ]}
          />
          
          {horaPico.cargas.janelas.length > 0 && (
            <div className="mt-3">
              <h5 className="font-medium text-sm text-gray-700 mb-2">Resultados por Janela:</h5>
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left">Orient.</th>
                    <th className="p-2 text-left">Vidro</th>
                    <th className="p-2 text-right">U</th>
                    <th className="p-2 text-right">SHGC</th>
                    <th className="p-2 text-right">Área</th>
                    <th className="p-2 text-right">Q_cond</th>
                    <th className="p-2 text-right">Q_solar</th>
                    <th className="p-2 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {horaPico.cargas.janelas.map((j, i) => (
                    <tr key={i} className="border-b">
                      <td className="p-2">{j.orientacao}</td>
                      <td className="p-2 text-xs">{j.tipoVidro}</td>
                      <td className="p-2 text-right">{j.uValue?.toFixed(2)}</td>
                      <td className="p-2 text-right">{j.shgc?.toFixed(2)}</td>
                      <td className="p-2 text-right">{j.area?.toFixed(2)} m²</td>
                      <td className="p-2 text-right">{j.conducao || 0} W</td>
                      <td className="p-2 text-right">{j.solar || 0} W</td>
                      <td className="p-2 text-right font-bold text-orange-600">{j.total || 0} W</td>
                    </tr>
                  ))}
                  {horaPico.cargas.janelas.some(j => j.shadingCoef < 1.0) && (
                    <tr className="bg-blue-50 text-xs">
                      <td colSpan={8} className="p-2">
                        * Coeficiente de sombreamento aplicado: {horaPico.cargas.janelas[0]?.shadingCoef}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        {/* 6. Carga de Ventilação */}
        <Section title="6. Carga de Ventilação (diferença de entalpia)" icon={Wind}>
          <Formula
            name="Cálculo de Entalpia"
            formula="h = cp_ar × T + W × (hfg + cp_vapor × T)"
            variables={[
              { name: "cp_ar", value: "1.006", unit: "kJ/(kg·K)" },
              { name: "T", value: "Temperatura (°C)", unit: "" },
              { name: "W", value: "Razão de umidade (kg_vapor/kg_ar)", unit: "" },
              { name: "hfg", value: "2501", unit: "kJ/kg (calor latente)" }
            ]}
          />
          <Formula
            name="Carga de ventilação"
            formula="Q_vent = (vazão_m³/h / 3600) × ρ × (h_ext - h_int) × 1000"
            variables={[
              { name: "Vazão", value: horaPico.cargas.ventilacaoDetalhes?.vazao || params?.ocupacao?.vazao_ar || 0, unit: "m³/h" },
              { name: "ρ", value: "1.2", unit: "kg/m³" },
              { name: "h_ext", value: horaPico.cargas.ventilacaoDetalhes?.h_ext || "-", unit: "kJ/kg" },
              { name: "h_int", value: horaPico.cargas.ventilacaoDetalhes?.h_int || "-", unit: "kJ/kg" },
              { name: "Δh", value: horaPico.cargas.ventilacaoDetalhes?.deltaH || "-", unit: "kJ/kg" }
            ]}
            result={horaPico.cargas.ventilacao}
            unit="W"
          />
          <div className="text-xs text-gray-500 mt-2 p-2 bg-blue-50 rounded">
            <strong>Componente psicrométrico:</strong> O cálculo usa a diferença de entalpia entre ar externo e interno,
            considerando tanto temperatura quanto umidade. Este é o método mais preciso pois inclui calor sensível e latente.
          </div>
        </Section>

        {/* 7. Cargas Internas */}
        <Section title="7. Cargas Internas (Pessoas, Iluminação, Equipamentos)" icon={Users}>
          <Formula
            name="Carga de pessoas (escritório)"
            formula="Q_pessoas = N × (Q_sensível + Q_latente)"
            variables={[
              { name: "N", value: params?.ocupacao?.numero_pessoas || 0, unit: "pessoas" },
              { name: "Q_sensível", value: "75", unit: "W/pessoa" },
              { name: "Q_latente", value: "55", unit: "W/pessoa" },
              { name: "Total/pessoa", value: "130", unit: "W/pessoa" }
            ]}
            result={horaPico.cargas.pessoas?.total || 0}
            unit="W"
          />

          <Formula
            name="Carga de iluminação"
            formula="Q_ilum = Potência_instalada × 1.0"
            variables={[
              { name: "Potência/m²", value: params?.ocupacao?.potencia_iluminacao || 0, unit: "W/m²" },
              { name: "Área", value: ((params?.geometria?.comprimento || 0) * (params?.geometria?.largura || 0)).toFixed(1), unit: "m²" }
            ]}
            result={horaPico.cargas.iluminacao}
            unit="W"
          />

          <Formula
            name="Carga de equipamentos"
            formula="Q_equip = Potência_instalada × Fator_diversidade"
            variables={[
              { name: "Potência/m²", value: params?.ocupacao?.potencia_equipamentos || 0, unit: "W/m²" },
              { name: "Área", value: ((params?.geometria?.comprimento || 0) * (params?.geometria?.largura || 0)).toFixed(1), unit: "m²" },
              { name: "Fator diversidade", value: "0.8", unit: "" }
            ]}
            result={horaPico.cargas.equipamentos}
            unit="W"
          />
        </Section>

        {/* 8. Resumo Final */}
        <Section title="8. Resumo e Totalização" icon={Calculator} defaultOpen={true}>
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-200">
            <h5 className="font-medium text-gray-700 mb-3">Composição da Carga Térmica Total</h5>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Paredes (método sol-ar):</span>
                <span className="font-medium">{horaPico.cargas.paredes.reduce((s, p) => s + (p.carga || 0), 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Teto (método sol-ar):</span>
                <span className="font-medium">{(horaPico.cargas.teto?.conducao || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Piso:</span>
                <span className="font-medium">{(horaPico.cargas.piso?.conducao || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Janelas (condução + solar):</span>
                <span className="font-medium">{horaPico.cargas.janelas.reduce((s, j) => s + (j.total || 0), 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Ventilação:</span>
                <span className="font-medium">{(horaPico.cargas.ventilacao || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="font-medium">Subtotal Envelope:</span>
                <span className="font-bold text-blue-600">{horaPico.totais.envelope.toFixed(1)} W</span>
              </div>
              
              <div className="flex justify-between mt-3">
                <span>Pessoas:</span>
                <span className="font-medium">{(horaPico.cargas.pessoas?.total || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Iluminação:</span>
                <span className="font-medium">{(horaPico.cargas.iluminacao || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between">
                <span>Equipamentos:</span>
                <span className="font-medium">{(horaPico.cargas.equipamentos || 0).toFixed(1)} W</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="font-medium">Subtotal Internas:</span>
                <span className="font-bold text-green-600">{horaPico.totais.internas.toFixed(1)} W</span>
              </div>
              
              <div className="flex justify-between border-t-2 border-orange-300 pt-3 mt-3 text-lg">
                <span className="font-bold">CARGA TÉRMICA TOTAL:</span>
                <span className="font-bold text-orange-600">{horaPico.totais.total.toFixed(1)} W</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Equivalente em BTU/h:</span>
                <span className="font-medium">{(horaPico.totais.total * 3.412).toFixed(0)} BTU/h</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Equivalente em TR:</span>
                <span className="font-medium">{(horaPico.totais.total / 3517).toFixed(2)} TR</span>
              </div>
            </div>
          </div>
        </Section>

        {/* 9. Memorial Hora a Hora Completo */}
        <Section title="9. Memorial Detalhado Hora a Hora" icon={FileText}>
          <div className="mb-3">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setExpandAllHours(!expandAllHours)}
              className="w-full print:hidden"
            >
              {expandAllHours ? 'Ocultar' : 'Mostrar'} Todas as {resultados.horario.length} Horas
            </Button>
          </div>
          
          {expandAllHours && (
            <div className="print-expand max-h-96 overflow-y-auto space-y-2">
              {resultados.horario.map((hora, idx) => (
                <div key={idx} className="bg-white border rounded p-3 text-xs">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-orange-600">Hora {hora.hora}:00</span>
                    <Badge className="bg-orange-100 text-orange-700">
                      {hora.totais.total.toFixed(0)} W
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-gray-600">
                    <div>T_ext: {hora.temperaturaExterna?.toFixed(1)}°C</div>
                    <div>Rad: {hora.radiacaoHorizontal || 0} W/m²</div>
                    <div>Envelope: {hora.totais.envelope.toFixed(0)} W</div>
                    <div>Internas: {hora.totais.internas.toFixed(0)} W</div>
                  </div>
                  {hora.cargas.paredes.length > 0 && (
                    <div className="mt-2 pt-2 border-t">
                      <div className="text-gray-500 mb-1">Paredes:</div>
                      {hora.cargas.paredes.map((p, i) => (
                        <div key={i} className="text-gray-600 flex justify-between">
                          <span>{p.orientacao}: T_sol-ar={p.tempSolAr?.toFixed(1)}°C</span>
                          <span className="font-medium">{p.carga || 0} W</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Referências */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-gray-600">
          <h5 className="font-medium text-gray-700 mb-2">Referências e Normas:</h5>
          <ul className="space-y-1">
            <li>• ASHRAE Handbook Fundamentals 2025 - Capítulo 18 (Nonresidential Cooling and Heating Load Calculations)</li>
            <li>• ASHRAE Handbook Fundamentals 2025 - Capítulo 14 (Climatic Design Information)</li>
            <li>• NBR 16401 - Instalações de ar-condicionado - Sistemas centrais e unitários</li>
            <li>• ABNT NBR 15220 - Desempenho Térmico de Edificações</li>
            <li>• ISO 52016-1:2017 - Energy Performance of Buildings</li>
            <li>• PVGIS (Photovoltaic Geographical Information System) - Dados meteorológicos</li>
          </ul>
          <div className="mt-3 p-2 bg-green-50 rounded">
            <p className="font-medium text-green-800">Método utilizado:</p>
            <p className="text-green-700">Modelo horário simplificado baseado em conceitos ASHRAE</p>
            <p className="text-xs mt-1">A ventilação usa diferença de entalpia. Condução, ganhos solares, cargas internas e temperatura sol-ar são aproximações de engenharia; este memorial não representa conformidade integral com ASHRAE RTS/CLTD.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
