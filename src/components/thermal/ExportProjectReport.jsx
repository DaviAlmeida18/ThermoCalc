import React from 'react';
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";

export default function ExportProjectReport({ projeto }) {
  
  const exportToHTML = () => {
    if (!projeto) {
      alert('Nenhum projeto carregado!');
      return;
    }

    // Função auxiliar para formatar números
    const fmt = (num, decimals = 2) => {
      if (num === null || num === undefined || isNaN(num)) return '-';
      return Number(num).toFixed(decimals);
    };

    // Gera seção de memorial de cálculos detalhado
    const generateMemorialSection = (scenario) => {
      const res = scenario.resultados;
      if (!res || !res.horario || res.horario.length === 0) return '';

      const maxLoadHour = res.horario.reduce((max, h) => 
        h.totais?.total > (max?.totais?.total || 0) ? h : max, res.horario[0]
      );

      return `
        <div class="memorial-section">
          <h4>Memorial de Cálculo Detalhado</h4>
          
          <div class="memorial-card">
            <h5>1. Parâmetros de Entrada</h5>
            <div class="memorial-grid">
              <div class="memorial-col">
                <strong>Geometria</strong>
                <ul>
                  <li>Comprimento: ${scenario.geometria.comprimento} m</li>
                  <li>Largura: ${scenario.geometria.largura} m</li>
                  <li>Altura: ${scenario.geometria.altura} m</li>
                  <li>Área piso: ${fmt(scenario.geometria.comprimento * scenario.geometria.largura, 2)} m²</li>
                  <li>Volume: ${fmt(scenario.geometria.comprimento * scenario.geometria.largura * scenario.geometria.altura, 2)} m³</li>
                </ul>
              </div>
              <div class="memorial-col">
                <strong>Condições</strong>
                <ul>
                  <li>Temp. Externa: ${fmt(maxLoadHour.temperaturaExterna, 1)}°C (pico)</li>
                  <li>Temp. Conforto: ${scenario.temperaturaConforto}°C</li>
                  <li>ΔT: ${fmt(maxLoadHour.temperaturaExterna - scenario.temperaturaConforto, 1)}°C</li>
                  <li>Pessoas: ${scenario.ocupacao.numero_pessoas}</li>
                  <li>Renovações ar: ${scenario.ocupacao.renovacoes_ar} ACH</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="memorial-card">
            <h5>2. Dados Meteorológicos (PVGIS)</h5>
            <p class="memorial-note">
              <strong>Fonte:</strong> PVGIS (Photovoltaic Geographical Information System)<br>
              <strong>Temperatura externa:</strong> ${fmt(maxLoadHour.temperaturaExterna, 1)}°C<br>
              <strong>Radiação horizontal:</strong> ${fmt(maxLoadHour.radiacaoHorizontal, 0)} W/m²<br>
              <strong>Hora:</strong> ${maxLoadHour.hora || '-'}<br>
            </p>
            <p class="memorial-info">
              Dados PVGIS representam um Ano Meteorológico Típico (TMY), compilado a partir de 
              dados reais de múltiplos anos para representar condições climáticas típicas.
            </p>
          </div>

          <div class="memorial-card">
            <h5>3. Carga das Paredes (Sol-ar — aproximação baseada em conceitos ASHRAE)</h5>
            
            <div class="formula-box">
              <strong>Temperatura Sol-Ar (Sol-Air Temperature)</strong>
              <div class="formula">T_sol-ar = T_ext + α × I / h_o - ε × ΔR / h_o</div>
              <ul class="formula-vars">
                <li>T_ext = ${fmt(maxLoadHour.temperaturaExterna, 1)}°C</li>
                <li>α = Absortância solar (0.3 a 0.9)</li>
                <li>I = Radiação na fachada W/m²</li>
                <li>h_o = 17 (coeficiente externo) W/(m²·K)</li>
                <li>ε·ΔR/h_o = 0 K para paredes verticais e aproximadamente 4 K para cobertura horizontal exposta ao céu</li>
              </ul>
            </div>

            <div class="formula-box">
              <strong>Carga por condução</strong>
              <div class="formula">Q = U × A × (T_sol-ar - T_int)</div>
              <ul class="formula-vars">
                <li>U = Transmitância térmica W/(m²·K)</li>
                <li>A = Área da parede m²</li>
                <li>T_sol-ar = Temperatura sol-ar °C</li>
                <li>T_int = ${scenario.temperaturaConforto}°C</li>
              </ul>
            </div>

            <table class="small-table">
              <tr>
                <th>Parede</th>
                <th>Orient.</th>
                <th>Área (m²)</th>
                <th>U (W/m²K)</th>
                <th>Rad. (W/m²)</th>
                <th>T_sol-ar (°C)</th>
                <th>Carga (W)</th>
              </tr>
              ${scenario.paredes?.slice(0, 4).map((p, i) => `
              <tr>
                <td>Parede ${i + 1}</td>
                <td>${p.orientacao}</td>
                <td>${fmt(p.area, 1)}</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
              </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="6"><strong>Total Paredes</strong></td>
                <td><strong>${fmt(maxLoadHour.paredes, 0)} W</strong></td>
              </tr>
            </table>
          </div>

          <div class="memorial-card">
            <h5>4. Carga Térmica do Teto</h5>
            <p class="memorial-note">
              <strong>Método:</strong> Temperatura Sol-Ar com PVGIS roof ou G(h) como fallback<br>
              <strong>Área:</strong> ${fmt(scenario.teto.area, 1)} m²<br>
              <strong>Carga calculada:</strong> ${fmt(maxLoadHour.teto, 0)} W
            </p>
          </div>

          <div class="memorial-card">
            <h5>5. Ganho Solar pelas Janelas</h5>
            
            <div class="formula-box">
              <strong>Ganho solar através do vidro</strong>
              <div class="formula">Q = A × SHGC × I × CS</div>
              <ul class="formula-vars">
                <li>A = Área da janela m²</li>
                <li>SHGC = Coeficiente de ganho solar do vidro</li>
                <li>I = Radiação solar incidente W/m²</li>
                <li>CS = Coeficiente de sombreamento</li>
              </ul>
            </div>

            <table class="small-table">
              <tr>
                <th>Janela</th>
                <th>Orient.</th>
                <th>Área (m²)</th>
                <th>Tipo Vidro</th>
                <th>Rad. (W/m²)</th>
                <th>Carga (W)</th>
              </tr>
              ${scenario.janelas?.map((j, i) => `
              <tr>
                <td>Janela ${i + 1}</td>
                <td>${j.orientacao}</td>
                <td>${fmt(j.largura * j.altura, 2)}</td>
                <td>${j.tipo_vidro}</td>
                <td>-</td>
                <td>-</td>
              </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="5"><strong>Total Janelas</strong></td>
                <td><strong>${fmt(maxLoadHour.janelas, 0)} W</strong></td>
              </tr>
            </table>
          </div>

          <div class="memorial-card">
            <h5>6. Carga de Ventilação</h5>
            
            <div class="formula-box">
              <strong>Carga sensível de ventilação</strong>
              <div class="formula">Q_sens = ṁ × c_p × ΔT</div>
              <ul class="formula-vars">
                <li>ṁ = Vazão mássica de ar kg/s</li>
                <li>c_p = 1005 J/(kg·K) (calor específico do ar)</li>
                <li>ΔT = ${fmt(maxLoadHour.temperaturaExterna - scenario.temperaturaConforto, 1)}°C</li>
              </ul>
            </div>

            <div class="formula-box">
              <strong>Carga latente de ventilação</strong>
              <div class="formula">Q_lat = ṁ × h_fg × Δω</div>
              <ul class="formula-vars">
                <li>h_fg = 2501000 J/kg (calor latente de vaporização)</li>
                <li>Δω = Diferença de umidade absoluta kg_vapor/kg_ar</li>
              </ul>
            </div>

            <p class="memorial-note">
              <strong>Vazão de ar:</strong> ${scenario.ocupacao.vazao_ar || 0} m³/h<br>
              <strong>Renovações:</strong> ${scenario.ocupacao.renovacoes_ar} ACH<br>
              <strong>Carga calculada:</strong> ${fmt(maxLoadHour.totais?.ventilacao, 0)} W
            </p>
          </div>

          <div class="memorial-card">
            <h5>7. Cargas Internas</h5>
            
            <table>
              <tr>
                <th>Fonte</th>
                <th>Potência/Quantidade</th>
                <th>Carga (W)</th>
              </tr>
              <tr>
                <td>Pessoas (sensível + latente)</td>
                <td>${scenario.ocupacao.numero_pessoas} pessoas</td>
                <td>${fmt(maxLoadHour.totais?.pessoas, 0)}</td>
              </tr>
              <tr>
                <td>Iluminação</td>
                <td>${scenario.ocupacao.potencia_iluminacao} W/m²</td>
                <td>${fmt(maxLoadHour.totais?.iluminacao, 0)}</td>
              </tr>
              <tr>
                <td>Equipamentos</td>
                <td>${scenario.ocupacao.potencia_equipamentos} W/m²</td>
                <td>${fmt(maxLoadHour.totais?.equipamentos, 0)}</td>
              </tr>
              <tr class="total-row">
                <td colspan="2"><strong>Total Cargas Internas</strong></td>
                <td><strong>${fmt((maxLoadHour.totais?.pessoas || 0) + (maxLoadHour.totais?.iluminacao || 0) + (maxLoadHour.totais?.equipamentos || 0), 0)} W</strong></td>
              </tr>
            </table>
          </div>

          <div class="memorial-card summary-card">
            <h5>8. Resumo da Carga Térmica Total</h5>
            <table>
              <tr>
                <th>Componente</th>
                <th>Carga (W)</th>
                <th>% do Total</th>
              </tr>
              <tr>
                <td>Paredes</td>
                <td>${fmt(maxLoadHour.paredes, 0)}</td>
                <td>${fmt((maxLoadHour.paredes / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Teto</td>
                <td>${fmt(maxLoadHour.teto, 0)}</td>
                <td>${fmt((maxLoadHour.teto / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Janelas (Solar)</td>
                <td>${fmt(maxLoadHour.janelas, 0)}</td>
                <td>${fmt((maxLoadHour.janelas / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Ventilação</td>
                <td>${fmt(maxLoadHour.totais.ventilacao, 0)}</td>
                <td>${fmt((maxLoadHour.totais.ventilacao / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Pessoas</td>
                <td>${fmt(maxLoadHour.totais.pessoas, 0)}</td>
                <td>${fmt((maxLoadHour.totais.pessoas / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Iluminação</td>
                <td>${fmt(maxLoadHour.totais.iluminacao, 0)}</td>
                <td>${fmt((maxLoadHour.totais.iluminacao / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr>
                <td>Equipamentos</td>
                <td>${fmt(maxLoadHour.totais.equipamentos, 0)}</td>
                <td>${fmt((maxLoadHour.totais.equipamentos / maxLoadHour.totais.total) * 100, 1)}%</td>
              </tr>
              <tr class="total-row">
                <td><strong>CARGA TOTAL</strong></td>
                <td><strong>${fmt(maxLoadHour.totais.total, 0)} W</strong></td>
                <td><strong>100%</strong></td>
              </tr>
              <tr class="total-row">
                <td><strong>CAPACIDADE EM TR</strong></td>
                <td colspan="2"><strong>${fmt(maxLoadHour.totais.total / 3516.85, 2)} TR</strong></td>
              </tr>
            </table>
          </div>
        </div>
      `;
    };

    // Gera seção de cálculo detalhado
    const generateDetailedCalculationSection = (scenario, idx) => {
      const res = scenario.resultados;
      if (!res) return '';

      // Dados horários para tabela
      const hourlyData = res.horario || [];
      const maxLoadHour = hourlyData.reduce((max, h) => 
        h.totais?.total > (max?.totais?.total || 0) ? h : max, hourlyData[0] || {}
      );

      return `
        <div class="section">
          <h3>${idx + 1}. ${scenario.name}</h3>
          <p class="timestamp">Calculado em: ${scenario.timestamp}</p>
          
          <div class="results-grid">
            <div class="metric-box">
              <div class="metric-label">Carga Máxima</div>
              <div class="metric-value">${fmt(res.cargaMaxima, 0)} W</div>
            </div>
            <div class="metric-box">
              <div class="metric-label">Capacidade em TR</div>
              <div class="metric-value">${fmt(res.cargaMaximaTR, 2)} TR</div>
            </div>
            <div class="metric-box">
              <div class="metric-label">Carga Média</div>
              <div class="metric-value">${fmt(res.cargaMedia, 0)} W</div>
            </div>
            <div class="metric-box">
              <div class="metric-label">Fator de Carga</div>
              <div class="metric-value">${fmt(res.fatorCarga, 1)}%</div>
            </div>
          </div>

          <h4>Parâmetros do Ambiente</h4>
          <table>
            <tr>
              <th>Parâmetro</th>
              <th>Valor</th>
            </tr>
            <tr>
              <td>Dimensões (C x L x A)</td>
              <td>${scenario.geometria.comprimento} x ${scenario.geometria.largura} x ${scenario.geometria.altura} m</td>
            </tr>
            <tr>
              <td>Área do Piso</td>
              <td>${fmt(scenario.geometria.comprimento * scenario.geometria.largura, 1)} m²</td>
            </tr>
            <tr>
              <td>Volume</td>
              <td>${fmt(scenario.geometria.comprimento * scenario.geometria.largura * scenario.geometria.altura, 1)} m³</td>
            </tr>
            <tr>
              <td>Temperatura de Conforto</td>
              <td>${scenario.temperaturaConforto}°C</td>
            </tr>
            <tr>
              <td>Número de Pessoas</td>
              <td>${scenario.ocupacao.numero_pessoas}</td>
            </tr>
            <tr>
              <td>Iluminação</td>
              <td>${scenario.ocupacao.potencia_iluminacao} W/m²</td>
            </tr>
            <tr>
              <td>Equipamentos</td>
              <td>${scenario.ocupacao.potencia_equipamentos} W/m²</td>
            </tr>
            <tr>
              <td>Renovações de Ar</td>
              <td>${scenario.ocupacao.renovacoes_ar} trocas/h</td>
            </tr>
          </table>

          <h4>Paredes</h4>
          <table>
            <tr>
              <th>Orientação</th>
              <th>Material</th>
              <th>Acabamento</th>
              <th>Área (m²)</th>
              <th>Incidência Solar</th>
            </tr>
            ${scenario.paredes?.map(p => `
            <tr>
              <td>${p.orientacao}</td>
              <td>${p.material}</td>
              <td>${p.acabamento}</td>
              <td>${fmt(p.area, 1)}</td>
              <td>${p.incidencia_solar ? 'Sim' : 'Não'}</td>
            </tr>
            `).join('') || '<tr><td colspan="5">Nenhuma parede configurada</td></tr>'}
          </table>

          <h4>Janelas</h4>
          <table>
            <tr>
              <th>Orientação</th>
              <th>Tipo de Vidro</th>
              <th>Dimensões (L x A)</th>
              <th>Área (m²)</th>
            </tr>
            ${scenario.janelas?.map(j => `
            <tr>
              <td>${j.orientacao}</td>
              <td>${j.tipo_vidro}</td>
              <td>${j.largura} x ${j.altura} m</td>
              <td>${fmt(j.largura * j.altura, 2)}</td>
            </tr>
            `).join('') || '<tr><td colspan="4">Nenhuma janela configurada</td></tr>'}
          </table>

          ${maxLoadHour.totais ? `
          <h4>Condição de Pico</h4>
          <table>
            <tr>
              <th>Componente</th>
              <th>Carga (W)</th>
              <th>% do Total</th>
            </tr>
            <tr>
              <td>Paredes</td>
              <td>${fmt(maxLoadHour.paredes, 0)}</td>
              <td>${fmt((maxLoadHour.paredes / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Teto</td>
              <td>${fmt(maxLoadHour.teto, 0)}</td>
              <td>${fmt((maxLoadHour.teto / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Janelas (Solar)</td>
              <td>${fmt(maxLoadHour.janelas, 0)}</td>
              <td>${fmt((maxLoadHour.janelas / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Ventilação</td>
              <td>${fmt(maxLoadHour.totais.ventilacao, 0)}</td>
              <td>${fmt((maxLoadHour.totais.ventilacao / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Pessoas</td>
              <td>${fmt(maxLoadHour.totais.pessoas, 0)}</td>
              <td>${fmt((maxLoadHour.totais.pessoas / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Iluminação</td>
              <td>${fmt(maxLoadHour.totais.iluminacao, 0)}</td>
              <td>${fmt((maxLoadHour.totais.iluminacao / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr>
              <td>Equipamentos</td>
              <td>${fmt(maxLoadHour.totais.equipamentos, 0)}</td>
              <td>${fmt((maxLoadHour.totais.equipamentos / maxLoadHour.totais.total) * 100, 1)}%</td>
            </tr>
            <tr class="total-row">
              <td><strong>TOTAL</strong></td>
              <td><strong>${fmt(maxLoadHour.totais.total, 0)} W</strong></td>
              <td><strong>100%</strong></td>
            </tr>
          </table>
          ` : ''}

          ${hourlyData.length > 0 ? `
          <h4>Resultados Horários (Amostra - Primeiras 24 horas)</h4>
          <table class="small-table">
            <tr>
              <th>Hora</th>
              <th>Temp. Ext (°C)</th>
              <th>Paredes (W)</th>
              <th>Teto (W)</th>
              <th>Janelas (W)</th>
              <th>Ventilação (W)</th>
              <th>Pessoas (W)</th>
              <th>Carga Total (W)</th>
            </tr>
            ${hourlyData.slice(0, 24).map(h => `
            <tr>
              <td>${h.hora || '-'}</td>
              <td>${fmt(h.temperaturaExterna, 1)}</td>
              <td>${fmt(h.paredes, 0)}</td>
              <td>${fmt(h.teto, 0)}</td>
              <td>${fmt(h.janelas, 0)}</td>
              <td>${fmt(h.totais?.ventilacao, 0)}</td>
              <td>${fmt(h.totais?.pessoas, 0)}</td>
              <td><strong>${fmt(h.totais?.total, 0)}</strong></td>
            </tr>
            `).join('')}
          </table>
          ` : ''}

          ${generateMemorialSection(scenario)}
        </div>
      `;
    };

    // Gera seção de BIN Hours
    const generateBinSection = (scenario, idx) => {
      const bins = scenario.binHoursData?.bins || [];
      if (bins.length === 0) return '';

      const totalHours = bins.reduce((sum, b) => sum + (b.horas || b.hours || 0), 0);

      return `
        <div class="section">
          <h3>${idx + 1}. ${scenario.name}</h3>
          <p class="timestamp">Gerado em: ${scenario.timestamp}</p>
          
          <div class="results-grid">
            <div class="metric-box">
              <div class="metric-label">Total de Horas de Operação</div>
              <div class="metric-value">${totalHours} h</div>
            </div>
            <div class="metric-box">
              <div class="metric-label">Temperatura de Setpoint</div>
              <div class="metric-value">${scenario.binHoursData?.coolingSetpoint || 20}°C</div>
            </div>
            <div class="metric-box">
              <div class="metric-label">Faixas de Temperatura</div>
              <div class="metric-value">${bins.length}</div>
            </div>
          </div>

          <h4>Tabela BIN Hours (ISO 16358-1)</h4>
          <table class="small-table">
            <tr>
              <th>Temp. Média (°C)</th>
              <th>Horas</th>
              <th>Frequência (%)</th>
              <th>Freq. Acumulada (%)</th>
              <th>Radiação Média (W/m²)</th>
            </tr>
            ${bins.map(b => `
            <tr>
              <td>${fmt(b.tempMedia, 1)}</td>
              <td>${b.horas || b.hours || 0}</td>
              <td>${fmt(b.frequenciaPercentual, 2)}</td>
              <td>${fmt(b.frequenciaAcumulada, 2)}</td>
              <td>${fmt(b.radiacaoMedia, 0)}</td>
            </tr>
            `).join('')}
          </table>

          <h4>Horário de Operação</h4>
          <table>
            <tr>
              <th>Parâmetro</th>
              <th>Configuração</th>
            </tr>
            <tr>
              <td>Horário</td>
              <td>${scenario.operatingSchedule?.horaInicio || 8}:00 - ${scenario.operatingSchedule?.horaFim || 18}:00</td>
            </tr>
            <tr>
              <td>Dias da Semana</td>
              <td>${(scenario.operatingSchedule?.diasSemana || []).map(d => 
                ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d]
              ).join(', ')}</td>
            </tr>
          </table>
        </div>
      `;
    };

    // Gera seção de equipamentos
    const generateEquipmentSection = () => {
      if (!projeto.addedEquipments || projeto.addedEquipments.length === 0) return '';

      return `
        <div class="section">
          <h2>3. Equipamentos Selecionados</h2>
          
          ${projeto.addedEquipments.map((eq, idx) => `
            <div class="equipment-card">
              <h4>Equipamento ${idx + 1}: ${eq.marca} - ${eq.modelo}</h4>
              
              <div class="results-grid">
                <div class="metric-box">
                  <div class="metric-label">Tipo</div>
                  <div class="metric-value-small">${eq.rotacao || '-'}</div>
                </div>
                <div class="metric-box">
                  <div class="metric-label">Capacidade Nominal</div>
                  <div class="metric-value-small">${eq.capacidade_btu || '-'} BTU/h</div>
                </div>
                <div class="metric-box">
                  <div class="metric-label">Capacidade</div>
                  <div class="metric-value-small">${eq.capacidade_w || '-'} W</div>
                </div>
                <div class="metric-box">
                  <div class="metric-label">IDRS</div>
                  <div class="metric-value-small">${eq.idrs || '-'}</div>
                </div>
              </div>

              <h5>Especificações Técnicas Completas</h5>
              <table>
                <tr>
                  <th>Parâmetro</th>
                  <th>Valor</th>
                </tr>
                <tr>
                  <td>Status do Modelo</td>
                  <td>${eq.status_modelo || '-'}</td>
                </tr>
                <tr>
                  <td>Tipo</td>
                  <td>${eq.tipo || '-'}</td>
                </tr>
                <tr>
                  <td>Função</td>
                  <td>${eq.funcao || '-'}</td>
                </tr>
                <tr>
                  <td>Tensão</td>
                  <td>${eq.tensao || '-'} V</td>
                </tr>
                <tr>
                  <td>Rotação do Compressor</td>
                  <td>${eq.rotacao || '-'}</td>
                </tr>
                <tr>
                  <td>Capacidade Nominal</td>
                  <td>${eq.capacidade_btu || '-'} BTU/h (${eq.capacidade_w || '-'} W)</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Dados a 35°C - Carga Total</strong></td>
                </tr>
                <tr>
                  <td>Capacidade</td>
                  <td>${eq.capacidade_35c_carga_total || '-'} W</td>
                </tr>
                <tr>
                  <td>Potência</td>
                  <td>${eq.potencia_35c_carga_total || '-'} W</td>
                </tr>
                <tr>
                  <td>EER (35°C - Total)</td>
                  <td>${eq.capacidade_35c_carga_total && eq.potencia_35c_carga_total ? 
                    fmt(eq.capacidade_35c_carga_total / eq.potencia_35c_carga_total, 2) : '-'} W/W</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Dados a 35°C - Carga Parcial</strong></td>
                </tr>
                <tr>
                  <td>Capacidade</td>
                  <td>${eq.capacidade_35c_carga_parcial || '-'} W</td>
                </tr>
                <tr>
                  <td>Potência</td>
                  <td>${eq.potencia_35c_carga_parcial || '-'} W</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Dados a 29°C - Carga Total</strong></td>
                </tr>
                <tr>
                  <td>Capacidade</td>
                  <td>${eq.capacidade_29c_carga_total || '-'} W</td>
                </tr>
                <tr>
                  <td>Potência</td>
                  <td>${eq.potencia_29c_carga_total || '-'} W</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Dados a 29°C - Carga Parcial</strong></td>
                </tr>
                <tr>
                  <td>Capacidade</td>
                  <td>${eq.capacidade_29c_carga_parcial || '-'} W</td>
                </tr>
                <tr>
                  <td>Potência</td>
                  <td>${eq.potencia_29c_carga_parcial || '-'} W</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Eficiência e Classificação</strong></td>
                </tr>
                <tr>
                  <td>IDRS (Wh/Wh)</td>
                  <td>${eq.idrs || '-'}</td>
                </tr>
                <tr>
                  <td>Consumo Anual Estimado</td>
                  <td>${eq.consumo_anual_kwh || '-'} kWh/ano</td>
                </tr>
                <tr>
                  <td>Faixa de Classificação Energética</td>
                  <td><strong>${eq.faixa_classificacao || '-'}</strong></td>
                </tr>
                <tr>
                  <td>Potência em Modo Espera</td>
                  <td>${eq.potencia_modo_espera || '-'} W</td>
                </tr>
                <tr class="separator">
                  <td colspan="2"><strong>Identificação</strong></td>
                </tr>
                <tr>
                  <td>Modelo Unidade Interna</td>
                  <td>${eq.modelo_unidade_interna || '-'}</td>
                </tr>
                <tr>
                  <td>Modelo Unidade Externa</td>
                  <td>${eq.modelo_unidade_externa || '-'}</td>
                </tr>
                <tr>
                  <td>Código de Barras</td>
                  <td>${eq.codigo_barras || '-'}</td>
                </tr>
                <tr>
                  <td>Número do Registro</td>
                  <td>${eq.numero_registro || '-'}</td>
                </tr>
                <tr>
                  <td>Status do Registro</td>
                  <td>${eq.status_registro || '-'}</td>
                </tr>
              </table>
            </div>
          `).join('')}
        </div>
      `;
    };

    // Gera seção de performance sazonal
    const generatePerformanceSection = () => {
      // Aqui precisamos buscar os cálculos salvos na aba de Performance Sazonal
      // Eles são salvos no ISO16358Calculator mas não estão no projeto ainda
      // Por enquanto, vou criar uma estrutura básica
      return `
        <div class="section">
          <h2>4. Análise de Performance Sazonal (ISO 16358-1)</h2>
          <p class="info-note">
            A análise de performance sazonal avalia o consumo energético e eficiência do sistema 
            de ar condicionado ao longo de um ano típico, considerando as variações de temperatura 
            externa e padrões de operação.
          </p>
          <p class="info-note">
            Os cálculos de performance sazonal devem ser salvos individualmente na aba 
            "Performance Sazonal" do sistema. Cada cálculo salvo incluirá o equipamento 
            selecionado, o método utilizado (Simplificado ou Detalhado) e os resultados 
            de CSPF, consumo anual e fator de utilização.
          </p>
        </div>
      `;
    };

    const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Relatório Técnico - ${projeto.nome}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #fff;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 40px;
        }

        /* Header */
        .header {
            background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
            color: white;
            padding: 40px;
            margin: -40px -40px 40px -40px;
            border-bottom: 4px solid #c2410c;
        }

        .header h1 {
            font-size: 32px;
            margin-bottom: 10px;
            font-weight: 600;
        }

        .header .subtitle {
            font-size: 16px;
            opacity: 0.95;
            margin-bottom: 20px;
        }

        .header .metadata {
            font-size: 14px;
            opacity: 0.9;
            border-top: 1px solid rgba(255,255,255,0.3);
            padding-top: 15px;
            margin-top: 15px;
        }

        .metadata-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 10px;
        }

        .metadata-item {
            display: flex;
            flex-direction: column;
        }

        .metadata-label {
            font-size: 12px;
            opacity: 0.8;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .metadata-value {
            font-size: 16px;
            font-weight: 500;
        }

        /* Print Button */
        .print-btn {
            background: #ea580c;
            color: white;
            padding: 12px 24px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 30px;
            transition: background 0.2s;
        }

        .print-btn:hover {
            background: #c2410c;
        }

        @media print {
            .no-print {
                display: none !important;
            }
            .container {
                padding: 20px;
            }
            .section {
                page-break-inside: avoid;
            }
            .header {
                margin: -20px -20px 20px -20px;
                padding: 30px;
            }
        }

        /* Typography */
        h2 {
            color: #ea580c;
            font-size: 24px;
            margin: 40px 0 20px 0;
            padding-bottom: 10px;
            border-bottom: 3px solid #ea580c;
            font-weight: 600;
        }

        h3 {
            color: #f97316;
            font-size: 20px;
            margin: 30px 0 15px 0;
            font-weight: 600;
        }

        h4 {
            color: #fb923c;
            font-size: 16px;
            margin: 20px 0 12px 0;
            font-weight: 600;
        }

        h5 {
            color: #666;
            font-size: 14px;
            margin: 15px 0 10px 0;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* Sections */
        .section {
            margin-bottom: 40px;
            background: white;
        }

        .timestamp {
            color: #666;
            font-size: 13px;
            font-style: italic;
            margin-bottom: 20px;
        }

        /* Info Notes */
        .info-note {
            background: #fffbeb;
            border-left: 4px solid #fbbf24;
            padding: 15px;
            margin: 15px 0;
            font-size: 14px;
            color: #92400e;
        }

        /* Results Grid */
        .results-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }

        .metric-box {
            background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
            border: 2px solid #fed7aa;
            border-radius: 8px;
            padding: 20px;
            text-align: center;
        }

        .metric-label {
            font-size: 12px;
            color: #92400e;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
            font-weight: 600;
        }

        .metric-value {
            font-size: 28px;
            color: #ea580c;
            font-weight: 700;
        }

        .metric-value-small {
            font-size: 18px;
            color: #ea580c;
            font-weight: 600;
        }

        /* Tables */
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: white;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        th {
            background: #fed7aa;
            color: #92400e;
            font-weight: 600;
            padding: 12px;
            text-align: left;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border: 1px solid #fdba74;
        }

        td {
            padding: 12px;
            border: 1px solid #e5e7eb;
            font-size: 14px;
        }

        tr:nth-child(even) {
            background: #fffbeb;
        }

        tr:hover {
            background: #fff7ed;
        }

        .total-row {
            background: #fed7aa !important;
            font-weight: 600;
        }

        .separator {
            background: #fef3c7 !important;
            font-weight: 600;
            font-size: 13px;
        }

        .small-table {
            font-size: 12px;
        }

        .small-table th {
            padding: 8px;
            font-size: 11px;
        }

        .small-table td {
            padding: 8px;
        }

        /* Equipment Card */
        .equipment-card {
            background: #fffbeb;
            border: 2px solid #fbbf24;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }

        .equipment-card h4 {
            color: #92400e;
            margin-top: 0;
        }

        /* Footer */
        .footer {
            margin-top: 60px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #666;
            font-size: 13px;
        }

        .footer-note {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
            text-align: left;
        }

        .footer-note strong {
            color: #ea580c;
        }

        /* Memorial de Cálculos */
        .memorial-section {
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }

        .memorial-card {
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 20px;
            margin: 15px 0;
        }

        .memorial-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 15px 0;
        }

        .memorial-col ul {
            list-style: none;
            padding: 0;
            margin: 10px 0;
        }

        .memorial-col li {
            padding: 5px 0;
            border-bottom: 1px solid #f3f4f6;
            font-size: 14px;
        }

        .memorial-note {
            background: #fffbeb;
            border-left: 4px solid #fbbf24;
            padding: 12px;
            margin: 10px 0;
            font-size: 14px;
            line-height: 1.8;
        }

        .memorial-info {
            background: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 12px;
            margin: 10px 0;
            font-size: 13px;
            color: #1e40af;
        }

        .formula-box {
            background: #f0fdf4;
            border: 2px solid #86efac;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
        }

        .formula {
            font-family: 'Courier New', monospace;
            font-size: 16px;
            font-weight: bold;
            color: #065f46;
            padding: 10px;
            background: white;
            border-radius: 4px;
            margin: 10px 0;
            text-align: center;
        }

        .formula-vars {
            list-style: none;
            padding: 10px 0 0 0;
            margin: 0;
        }

        .formula-vars li {
            font-size: 13px;
            padding: 4px 0;
            color: #064e3b;
        }

        .summary-card {
            background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
            border: 2px solid #fb923c;
        }

        /* Charts */
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .chart-wrapper {
            position: relative;
            height: 400px;
            margin: 20px 0;
        }

        @media print {
            .chart-wrapper {
                page-break-inside: avoid;
            }
        }
    </style>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js"></script>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${projeto.nome}</h1>
            <div class="subtitle">${projeto.descricao || 'Análise Completa de Carga Térmica e Performance Energética'}</div>
            <div class="metadata">
                <div class="metadata-grid">
                    <div class="metadata-item">
                        <span class="metadata-label">Data de Geração</span>
                        <span class="metadata-value">${new Date().toLocaleDateString('pt-BR', { 
                          year: 'numeric', month: 'long', day: 'numeric' 
                        })}</span>
                    </div>
                    <div class="metadata-item">
                        <span class="metadata-label">Hora de Geração</span>
                        <span class="metadata-value">${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                    <div class="metadata-item">
                        <span class="metadata-label">Localização</span>
                        <span class="metadata-value">Lat: ${fmt(projeto.location?.latitude, 4)}, Long: ${fmt(projeto.location?.longitude, 4)}</span>
                    </div>
                </div>
            </div>
        </div>

        <button class="print-btn no-print" onclick="window.print()">
            Imprimir / Salvar como PDF
        </button>

        ${projeto.savedScenarios && projeto.savedScenarios.length > 0 ? `
        <div class="section">
          <h2>1. Cálculos Detalhados de Carga Térmica</h2>
          <p class="info-note">
            Análise horária detalhada da carga térmica considerando condições climáticas, 
            propriedades térmicas dos materiais, ganhos solares e cargas internas. 
            Cálculos baseados nas normas ASHRAE.
          </p>
          ${projeto.savedScenarios.map((s, idx) => generateDetailedCalculationSection(s, idx)).join('')}

          ${projeto.annualResults ? `
          <div class="chart-container">
            <h3>Evolução da Carga Térmica (Ano Completo)</h3>
            <div class="chart-wrapper">
              <canvas id="yearlyChart"></canvas>
            </div>
          </div>

          <div class="chart-container">
            <h3>Análise Mensal</h3>
            <div class="chart-wrapper">
              <canvas id="monthlyChart"></canvas>
            </div>
          </div>
          ` : ''}
        </div>
        ` : ''}

        ${projeto.savedBinScenarios && projeto.savedBinScenarios.length > 0 ? `
        <div class="section">
          <h2>2. Análise BIN Hours (ISO 16358-1)</h2>
          <p class="info-note">
            Distribuição de horas de operação por faixas de temperatura externa, 
            utilizada para cálculos de performance sazonal conforme ISO 16358-1.
          </p>
          ${projeto.savedBinScenarios.map((s, idx) => generateBinSection(s, idx)).join('')}
        </div>
        ` : ''}

        ${generateEquipmentSection()}

        ${generatePerformanceSection()}

        <div class="footer">
            <div class="footer-note">
                <strong>Observações Importantes:</strong><br><br>
                • Este relatório foi gerado automaticamente pela Calculadora de Carga Térmica.<br>
                • O cálculo usa uma aproximação simplificada baseada em conceitos ASHRAE; não representa conformidade integral com ASHRAE RTS/CLTD.<br>
                • A ventilação é calculada pela diferença de entalpia; cargas do envelope, radiação e atraso térmico usam simplificações documentadas.<br>
                • A análise de performance sazonal é baseada na norma ISO 16358-1.<br>
                • Os dados climáticos utilizados são representativos de um Ano Meteorológico Típico (TMY).<br>
                • Para decisões de projeto, recomenda-se consultar um engenheiro especializado.<br><br>
                <strong>Normas de Referência:</strong><br>
                • ASHRAE Handbook - Fundamentals<br>
                • ISO 16358-1:2013 - Air-cooled air conditioners and heat pumps - Testing and calculating methods for seasonal performance factors<br>
                • NBR 16401 - Instalações de ar-condicionado - Sistemas centrais e unitários
            </div>
            
            <p style="margin-top: 30px; color: #999; font-size: 12px;">
                Documento gerado em ${new Date().toLocaleString('pt-BR')}
            </p>
        </div>
    </div>

    <script>
      // Dados para os gráficos
      ${projeto.annualResults ? `
      const annualData = ${JSON.stringify(projeto.annualResults)};
      
      // Gráfico de evolução anual (8760 horas)
      if (annualData.hourlyLoads && document.getElementById('yearlyChart')) {
        const ctx1 = document.getElementById('yearlyChart').getContext('2d');
        new Chart(ctx1, {
          type: 'line',
          data: {
            labels: annualData.hourlyLoads.map((_, i) => {
              const day = Math.floor(i / 24) + 1;
              const hour = i % 24;
              return day + '/' + hour + 'h';
            }),
            datasets: [{
              label: 'Carga Total (W)',
              data: annualData.hourlyLoads,
              borderColor: '#f97316',
              backgroundColor: 'rgba(249, 115, 22, 0.1)',
              borderWidth: 1,
              pointRadius: 0,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true },
              title: { 
                display: true, 
                text: 'Evolução da Carga Térmica - 8.760 Horas do Ano'
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                title: { display: true, text: 'Carga (W)' }
              },
              x: {
                title: { display: true, text: 'Dia/Hora' },
                ticks: { maxTicksLimit: 24 }
              }
            }
          }
        });
      }

      // Gráfico mensal
      if (annualData.stats && annualData.stats.monthlyStats && document.getElementById('monthlyChart')) {
        const monthlyStats = annualData.stats.monthlyStats;
        const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        
        const ctx2 = document.getElementById('monthlyChart').getContext('2d');
        new Chart(ctx2, {
          type: 'bar',
          data: {
            labels: meses,
            datasets: [
              {
                label: 'Carga Média (W)',
                data: monthlyStats.map(m => m.avgLoad),
                backgroundColor: '#3b82f6',
                yAxisID: 'y'
              },
              {
                label: 'Carga Máxima (W)',
                data: monthlyStats.map(m => m.maxLoad),
                backgroundColor: '#f97316',
                yAxisID: 'y'
              },
              {
                label: 'Energia (kWh)',
                data: monthlyStats.map(m => m.totalEnergy),
                type: 'line',
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                yAxisID: 'y1',
                tension: 0.4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true },
              title: { 
                display: true, 
                text: 'Análise Mensal de Carga e Energia'
              }
            },
            scales: {
              y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: { display: true, text: 'Carga (W)' }
              },
              y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: { display: true, text: 'Energia (kWh)' },
                grid: { drawOnChartArea: false }
              }
            }
          }
        });
      }
      ` : ''}
    </script>
</body>
</html>
    `;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Relatorio_${projeto.nome.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Button 
      onClick={exportToHTML}
      disabled={!projeto}
      variant="outline"
      className="bg-white text-orange-600 hover:bg-orange-50 border-orange-300"
    >
      <FileDown className="w-4 h-4 mr-2" />
      Exportar Relatório
    </Button>
  );
}
