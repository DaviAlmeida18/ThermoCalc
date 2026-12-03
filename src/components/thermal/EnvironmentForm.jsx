import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Settings, Plus, Trash2, Image } from "lucide-react";
import { 
  WALL_MATERIALS, 
  WALL_FINISHES, 
  ROOF_MATERIALS, 
  ROOF_FINISHES, 
  FLOOR_MATERIALS, 
  GLASS_TYPES,
  ORIENTATIONS 
} from './MaterialsData';
import MaterialImagePreview from './MaterialImagePreview';

export default function EnvironmentForm({
  geometria,
  onGeometriaChange,
  paredes,
  onParedesChange,
  teto,
  onTetoChange,
  piso,
  onPisoChange,
  janelas,
  onJanelasChange,
  ocupacao,
  onOcupacaoChange,
  temperaturaConforto,
  onTemperaturaConfortoChange
}) {

  const addParede = () => {
    onParedesChange([...paredes, {
      orientacao: 'N',
      material: 'parede_1',
      acabamento: 'pintura_clara',
      area: 10,
      incidencia_solar: true
    }]);
  };

  const removeParede = (index) => {
    onParedesChange(paredes.filter((_, i) => i !== index));
  };

  const updateParede = (index, field, value) => {
    const updated = [...paredes];
    updated[index] = { ...updated[index], [field]: value };
    onParedesChange(updated);
  };

  const addJanela = () => {
    onJanelasChange([...janelas, {
      orientacao: 'N',
      tipo_vidro: 'clear_6mm',
      largura: 1.5,
      altura: 1.2,
      coeficiente_sombreamento: 1.0
    }]);
  };

  const removeJanela = (index) => {
    onJanelasChange(janelas.filter((_, i) => i !== index));
  };

  const updateJanela = (index, field, value) => {
    const updated = [...janelas];
    updated[index] = { ...updated[index], [field]: value };
    onJanelasChange(updated);
  };
  
  const [useDefaultAirFlow, setUseDefaultAirFlow] = React.useState(true);
  
  // Vazão de ar padrão: 2.5 L/s por m² = 9 m³/h por m²
  const defaultAirFlowRate = (geometria.comprimento * geometria.largura) * 9;
  
  React.useEffect(() => {
    if (useDefaultAirFlow) {
      onOcupacaoChange({ ...ocupacao, vazao_ar: defaultAirFlowRate });
    }
  }, [useDefaultAirFlow, geometria.comprimento, geometria.largura]);

  const selectedRoofMaterial = ROOF_MATERIALS[teto.material];

  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          Configuração do Ambiente
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Geometria */}
        <div>
          <h4 className="font-medium text-sm text-gray-700 mb-2">Geometria do Ambiente</h4>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Comprimento (m)</Label>
              <Input
                type="number"
                step="0.1"
                value={geometria.comprimento}
                onChange={(e) => onGeometriaChange({ ...geometria, comprimento: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Largura (m)</Label>
              <Input
                type="number"
                step="0.1"
                value={geometria.largura}
                onChange={(e) => onGeometriaChange({ ...geometria, largura: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Altura (m)</Label>
              <Input
                type="number"
                step="0.1"
                value={geometria.altura}
                onChange={(e) => onGeometriaChange({ ...geometria, altura: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Área: {(geometria.comprimento * geometria.largura).toFixed(1)} m² | 
            Volume: {(geometria.comprimento * geometria.largura * geometria.altura).toFixed(1)} m³
          </p>
        </div>

        {/* Paredes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm text-gray-700">Paredes</h4>
            <Button size="sm" variant="outline" onClick={addParede} className="h-7 text-xs">
              <Plus className="w-3 h-3 mr-1" /> Adicionar
            </Button>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {paredes.map((parede, idx) => {
              const selectedMaterial = WALL_MATERIALS[parede.material];
              return (
                <div key={idx} className="bg-gray-50 p-3 rounded border">
                  <div className="grid grid-cols-6 gap-2 items-end">
                    <div>
                      <Label className="text-xs">Orientação</Label>
                      <Select value={parede.orientacao} onValueChange={(v) => updateParede(idx, 'orientacao', v)}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORIENTATIONS.map(o => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Material</Label>
                      <Select value={parede.material} onValueChange={(v) => updateParede(idx, 'material', v)}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {Object.entries(WALL_MATERIALS).map(([key, mat]) => (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center gap-2">
                                <Image className="w-3 h-3 text-gray-400" />
                                {mat.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Acabamento</Label>
                      <Select value={parede.acabamento} onValueChange={(v) => updateParede(idx, 'acabamento', v)}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(WALL_FINISHES).map(([key, fin]) => (
                            <SelectItem key={key} value={key}>{fin.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Área (m²)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={parede.area}
                        onChange={(e) => updateParede(idx, 'area', parseFloat(e.target.value))}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2 pb-1">
                      <Checkbox
                        id={`parede-incidencia-${idx}`}
                        checked={parede.incidencia_solar !== false}
                        onCheckedChange={(checked) => updateParede(idx, 'incidencia_solar', checked === true)}
                      />
                      <Label htmlFor={`parede-incidencia-${idx}`} className="text-xs leading-tight cursor-pointer">
                        Sol direto
                      </Label>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => removeParede(idx)} className="h-8 w-8 p-0">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                  
                  {/* Preview da imagem da parede */}
                  {selectedMaterial?.image && (
                    <div className="mt-2 flex items-start gap-3">
                      <MaterialImagePreview 
                        imageUrl={selectedMaterial.image} 
                        title={selectedMaterial.label}
                        className="w-[320px] h-auto"
                      />
                      <div className="text-xs text-gray-500 space-y-0.5">
                        <p>U = {selectedMaterial.u_value} W/(m².K)</p>
                        <p>CT = {selectedMaterial.thermal_capacity} kJ/(m².K)</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {paredes.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-2">Nenhuma parede adicionada</p>
            )}
            <p className="text-xs text-gray-500">
              Marque “Sol direto” somente nas paredes que recebem feixe solar direto. Paredes desmarcadas ainda consideram a parcela difusa da radiação.
            </p>
          </div>
        </div>

        {/* Teto */}
        <div>
          <h4 className="font-medium text-sm text-gray-700 mb-2">Teto/Cobertura</h4>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Material</Label>
              <Select value={teto.material} onValueChange={(v) => onTetoChange({ ...teto, material: v })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {Object.entries(ROOF_MATERIALS).map(([key, mat]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <Image className="w-3 h-3 text-gray-400" />
                        {mat.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Acabamento</Label>
              <Select value={teto.acabamento} onValueChange={(v) => onTetoChange({ ...teto, acabamento: v })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROOF_FINISHES).map(([key, fin]) => (
                    <SelectItem key={key} value={key}>{fin.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Área (m²)</Label>
              <Input
                type="number"
                step="0.1"
                value={teto.area}
                onChange={(e) => onTetoChange({ ...teto, area: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              id="teto-incidencia"
              checked={teto.incidencia_solar !== false}
              onChange={(e) => onTetoChange({ ...teto, incidencia_solar: e.target.checked })}
              className="w-4 h-4 text-orange-500 rounded"
            />
            <Label htmlFor="teto-incidencia" className="text-xs text-gray-600 cursor-pointer">
              Exposição direta ao sol
            </Label>
          </div>
          
          {/* Preview da imagem da cobertura */}
          {selectedRoofMaterial?.image && (
            <div className="mt-3 flex items-start gap-3 p-3 bg-gray-50 rounded">
              <MaterialImagePreview 
                imageUrl={selectedRoofMaterial.image} 
                title={selectedRoofMaterial.label}
                className="w-[380px] h-auto"
              />
              <div className="text-xs text-gray-500 space-y-0.5">
                <p className="font-medium text-gray-700">{selectedRoofMaterial.label}</p>
                <p>U = {selectedRoofMaterial.u_value} W/(m².K)</p>
                <p>CT = {selectedRoofMaterial.thermal_capacity} kJ/(m².K)</p>
              </div>
            </div>
          )}
        </div>

        {/* Piso */}
        <div>
          <h4 className="font-medium text-sm text-gray-700 mb-2">Piso</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Material</Label>
              <Select value={piso.material} onValueChange={(v) => onPisoChange({ ...piso, material: v })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FLOOR_MATERIALS).map(([key, mat]) => (
                    <SelectItem key={key} value={key}>{mat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Área (m²)</Label>
              <Input
                type="number"
                step="0.1"
                value={piso.area}
                onChange={(e) => onPisoChange({ ...piso, area: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Janelas */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm text-gray-700">Janelas</h4>
            <Button size="sm" variant="outline" onClick={addJanela} className="h-7 text-xs">
              <Plus className="w-3 h-3 mr-1" /> Adicionar
            </Button>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {janelas.map((janela, idx) => (
              <div key={idx} className="grid grid-cols-6 gap-2 items-end bg-gray-50 p-2 rounded">
                <div>
                  <Label className="text-xs">Orient.</Label>
                  <Select value={janela.orientacao} onValueChange={(v) => updateJanela(idx, 'orientacao', v)}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORIENTATIONS.map(o => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Vidro</Label>
                  <Select value={janela.tipo_vidro} onValueChange={(v) => updateJanela(idx, 'tipo_vidro', v)}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(GLASS_TYPES).map(([key, glass]) => (
                        <SelectItem key={key} value={key}>{glass.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Larg (m)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={janela.largura}
                    onChange={(e) => updateJanela(idx, 'largura', parseFloat(e.target.value))}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Alt (m)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={janela.altura}
                    onChange={(e) => updateJanela(idx, 'altura', parseFloat(e.target.value))}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Sombr. (0-1)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={janela.coeficiente_sombreamento !== undefined ? janela.coeficiente_sombreamento : 1.0}
                    onChange={(e) => updateJanela(idx, 'coeficiente_sombreamento', parseFloat(e.target.value))}
                    className="h-8 text-xs"
                    placeholder="1.0"
                  />
                </div>
                <Button size="sm" variant="ghost" onClick={() => removeJanela(idx)} className="h-8 w-8 p-0">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
            {janelas.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-2">Nenhuma janela adicionada</p>
            )}
          </div>
        </div>

        {/* Ocupação */}
        <div>
          <h4 className="font-medium text-sm text-gray-700 mb-2">Ocupação e Cargas Internas</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-500">Nº Pessoas</Label>
              <Input
                type="number"
                value={ocupacao.numero_pessoas}
                onChange={(e) => onOcupacaoChange({ ...ocupacao, numero_pessoas: parseInt(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Vazão de Ar (m³/h)</Label>
              <div className="space-y-2">
                <Input
                  type="number"
                  step="1"
                  value={ocupacao.vazao_ar || defaultAirFlowRate}
                  onChange={(e) => {
                    setUseDefaultAirFlow(false);
                    onOcupacaoChange({ ...ocupacao, vazao_ar: parseFloat(e.target.value) });
                  }}
                  disabled={useDefaultAirFlow}
                  className="h-9"
                />
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="defaultAirFlow" 
                    checked={useDefaultAirFlow}
                    onCheckedChange={setUseDefaultAirFlow}
                  />
                  <label htmlFor="defaultAirFlow" className="text-xs text-gray-500">
                    Usar valor padrão (9 m³/h por m²)
                  </label>
                </div>
              </div>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Iluminação (W/m²)</Label>
              <Input
                type="number"
                value={ocupacao.potencia_iluminacao}
                onChange={(e) => onOcupacaoChange({ ...ocupacao, potencia_iluminacao: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Equipamentos (W/m²)</Label>
              <Input
                type="number"
                value={ocupacao.potencia_equipamentos}
                onChange={(e) => onOcupacaoChange({ ...ocupacao, potencia_equipamentos: parseFloat(e.target.value) })}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Temperatura de Conforto */}
        <div>
          <Label className="text-xs text-gray-500">Temperatura de Conforto (°C)</Label>
          <Input
            type="number"
            step="0.5"
            value={temperaturaConforto}
            onChange={(e) => onTemperaturaConfortoChange(parseFloat(e.target.value))}
            className="h-9 w-32"
          />
        </div>
      </CardContent>
    </Card>
  );
}
