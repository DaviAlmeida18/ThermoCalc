import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Wind, Zap, ThermometerSnowflake, TrendingUp, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AirConditionerSelector({ onSelectEquipment, addedEquipments, setAddedEquipments }) {
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [rotation, setRotation] = useState('');
  const [btuRange, setBtuRange] = useState('');
  const [idrsRange, setIdrsRange] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [localAddedEquipments, setLocalAddedEquipments] = useState(addedEquipments || []);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualEquipment, setManualEquipment] = useState({
    marca: '',
    modelo: '',
    capacidade_btu: '',
    capacidade_w: '',
    potencia_35c_carga_total: '',
    idrs: '',
    faixa_classificacao: ''
  });

  // Opções de filtros
  const manufacturers = [
    'Admiral', 'Agratto', 'Aiwa', 'Airstage', 'Amazonas', 'Amazonas do Nordeste', 'Amazonclima', 
    'Arfree', 'Arfriobom', 'Armony', 'Artelink', 'Aufit', 'AUX', 'AZ', 'Benoit', 'Bosch', 
    'Bravolt', 'Britânia', 'Caceair', 'Carrier', 'Chigo', 'Colormaq', 'Comfee', 'Comfortstar', 
    'Consul', 'Cool', 'Daikin', 'Deolo', 'Ecoblu', 'Ecofrio', 'Ecoplus', 'Electrolux', 'Elbrus', 
    'Elgin', 'Emmeti', 'EOS', 'Equation', 'Fontaine', 'Ford', 'Fujitsu', 'Gree', 'Haier', 
    'Hisense', 'Hitachi', 'Hoss', 'HQ', 'Kawasaki', 'Kennedy', 'Kiva', 'Komeco', 'Lakes', 
    'LG', 'Life', 'Mara!', 'Maxiflex', 'MBO', 'MDX', 'Midea', 'Mistral', 'Mitsuo', 'Modernitá', 
    'MPN', 'Mystic', 'Novexium', 'Panasonic', 'Philco', 'Pioneer', 'Prime Air', 'Primal', 
    'Projetar', 'PSG', 'Rheem', 'Rinetto', 'Samsung', 'Silvermaxi', 'Simpley', 'Solutions', 
    'Springer', 'TCL', 'Techfrio', 'Tempstar', 'Tesla', 'Tivah', 'Tochfrio', 'Toshiba', 
    'Trane', 'Tronos', 'Unifrio', 'Vertys', 'VG', 'VIX', 'Vogga', 'Westinghouse', 'York'
  ].sort();
  const rotationTypes = [
    { value: 'inverter', label: 'Inverter' },
    { value: 'on-off', label: 'On-Off' }
  ];
  const btuRanges = [
    { value: '7000-9000', label: '7.000 - 9.000 BTU/h' },
    { value: '9000-12000', label: '9.000 - 12.000 BTU/h' },
    { value: '12000-18000', label: '12.000 - 18.000 BTU/h' },
    { value: '18000-24000', label: '18.000 - 24.000 BTU/h' },
    { value: '24000-30000', label: '24.000 - 30.000 BTU/h' },
    { value: '30000+', label: 'Acima de 30.000 BTU/h' }
  ];
  const idrsRanges = [
    { value: 'A', label: 'IDRS A (mais eficiente)' },
    { value: 'B', label: 'IDRS B' },
    { value: 'C', label: 'IDRS C' },
    { value: 'D', label: 'IDRS D' },
    { value: 'E', label: 'IDRS E' }
  ];

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          alert('Arquivo vazio ou com formato inválido');
          return;
        }
        
        // Detecta o separador (tab, vírgula, ponto-e-vírgula)
        const firstLine = lines[0];
        let separator = '\t';
        if (firstLine.includes('\t')) separator = '\t';
        else if (firstLine.split(';').length > firstLine.split(',').length) separator = ';';
        else separator = ',';
        
        console.log('Separador detectado:', separator === '\t' ? 'TAB' : separator);
        console.log('Total de linhas:', lines.length);
        
        const data = [];
        
        // Pula a primeira linha (cabeçalho) e processa os dados
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(separator);
          
          // Mapeia os campos conforme a estrutura do CSV do INMETRO
          const capacidadeNominalBtu = parseFloat(values[12]?.replace(',', '.')) || 0;
          const capacidadeNominalW = parseFloat(values[13]?.replace(',', '.')) || 0;
          
          const row = {
            marca: values[0]?.trim(),
            modelo: values[1]?.trim(),
            status_modelo: values[2]?.trim(),
            tipo: values[3]?.trim(),
            modelo_unidade_interna: values[4]?.trim(),
            modelo_unidade_externa: values[5]?.trim(),
            funcao: values[6]?.trim(),
            tensao: values[7]?.trim(),
            rotacao: values[8]?.trim(),
            capacidade_btu: capacidadeNominalBtu,
            capacidade_w: capacidadeNominalW,
            potencia_modo_espera: values[14]?.trim(),
            capacidade_35c_carga_total: values[15]?.trim(),
            potencia_35c_carga_total: values[16]?.trim(),
            capacidade_35c_carga_parcial: values[17]?.trim(),
            potencia_35c_carga_parcial: values[18]?.trim(),
            capacidade_29c_carga_parcial: values[19]?.trim(),
            potencia_29c_carga_parcial: values[20]?.trim(),
            capacidade_29c_carga_total: values[21]?.trim(),
            potencia_29c_carga_total: values[22]?.trim(),
            idrs: parseFloat(values[23]?.replace(',', '.')) || 0,
            consumo_anual_kwh: values[24]?.trim(),
            faixa_classificacao: values[25]?.trim(),
            codigo_barras: values[26]?.trim(),
            status_registro: values[27]?.trim(),
            numero_registro: values[28]?.trim()
          };
          
          // Adiciona apenas se tiver marca
          if (row.marca && row.marca.length > 0) {
            data.push(row);
          }
        }
        
        console.log('Equipamentos processados:', data.length);
        console.log('Amostra:', data.slice(0, 3));
        
        setCsvData(data);
        alert(`Dados carregados: ${data.length} equipamentos`);
      } catch (error) {
        console.error('Erro ao processar arquivo:', error);
        alert('Erro ao processar arquivo: ' + error.message);
      }
    };
    
    reader.readAsText(file, 'UTF-8');
  };

  const handleSearch = () => {
    if (csvData.length === 0) {
      alert('Por favor, faça upload dos dados primeiro!');
      return;
    }
    
    setIsSearching(true);
    let filtered = csvData;
    
    if (manufacturer) {
      filtered = filtered.filter(eq => 
        eq.marca?.toLowerCase().includes(manufacturer.toLowerCase())
      );
    }
    
    if (model) {
      filtered = filtered.filter(eq => 
        eq.modelo?.toLowerCase().includes(model.toLowerCase())
      );
    }
    
    if (rotation) {
      const rotationType = rotation === 'inverter' ? 'Variável' : 'Fixa';
      filtered = filtered.filter(eq => 
        eq.rotacao?.toLowerCase().includes(rotationType.toLowerCase())
      );
    }
    
    if (btuRange) {
      const [min, max] = btuRange.split('-').map(v => parseInt(v.replace('+', '999999')));
      filtered = filtered.filter(eq => {
        const btu = eq.capacidade_btu;
        return btu >= min && btu <= max;
      });
    }
    
    if (idrsRange) {
      filtered = filtered.filter(eq => 
        eq.faixa_classificacao === idrsRange
      );
    }
    
    setSearchResults(filtered.slice(0, 50));
    setIsSearching(false);
  };

  const handleSelectEquipment = (equipment) => {
    setSelectedEquipment(equipment);
    if (onSelectEquipment) {
      onSelectEquipment(equipment);
    }
  };

  const handleAddEquipment = () => {
    if (!selectedEquipment) {
      alert('Selecione um equipamento primeiro!');
      return;
    }
    const updated = [...localAddedEquipments, selectedEquipment];
    setLocalAddedEquipments(updated);
    if (setAddedEquipments) setAddedEquipments(updated);
    setSelectedEquipment(null);
  };

  const handleAddManualEquipment = () => {
    if (!manualEquipment.marca || !manualEquipment.modelo || !manualEquipment.capacidade_btu) {
      alert('Preencha pelo menos Marca, Modelo e Capacidade BTU/h!');
      return;
    }
    const updated = [...localAddedEquipments, { ...manualEquipment }];
    setLocalAddedEquipments(updated);
    if (setAddedEquipments) setAddedEquipments(updated);
    setManualEquipment({
      marca: '',
      modelo: '',
      capacidade_btu: '',
      capacidade_w: '',
      potencia_35c_carga_total: '',
      idrs: '',
      faixa_classificacao: ''
    });
    setShowManualForm(false);
  };

  const handleRemoveEquipment = (index) => {
    const updated = localAddedEquipments.filter((_, i) => i !== index);
    setLocalAddedEquipments(updated);
    if (setAddedEquipments) setAddedEquipments(updated);
  };

  const getClassificationColor = (classification) => {
    const colors = {
      'A': 'bg-green-500',
      'B': 'bg-lime-500',
      'C': 'bg-yellow-500',
      'D': 'bg-orange-500',
      'E': 'bg-red-500'
    };
    return colors[classification] || 'bg-gray-500';
  };

  return (
    <div className="space-y-4">
      {/* Lista de Equipamentos Adicionados */}
      {localAddedEquipments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wind className="w-5 h-5 text-green-500" />
              Equipamentos Adicionados ({localAddedEquipments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {localAddedEquipments.map((eq, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">{eq.marca} - {eq.modelo}</div>
                  <div className="text-xs text-gray-600 flex gap-4 mt-1">
                    <span>{eq.capacidade_btu} BTU/h</span>
                    {eq.potencia_35c_carga_total && <span>{eq.potencia_35c_carga_total} W</span>}
                    {eq.idrs && <span>IDRS: {eq.idrs}</span>}
                    {eq.faixa_classificacao && (
                      <Badge className={`${getClassificationColor(eq.faixa_classificacao)} text-white`}>
                        {eq.faixa_classificacao}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveEquipment(idx)}
                >
                  Remover
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Busca */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-500" />
            Buscar Ar-Condicionado Homologado INMETRO
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="mb-4">
            <Label className="text-sm mb-2 block">Upload do arquivo INMETRO (copie do PDF e cole em arquivo .txt)</Label>
            <input
              type="file"
              accept=".txt,.csv"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {csvData.length > 0 && (
              <div className="mt-2 text-xs text-green-600 bg-green-50 p-2 rounded">
                ✓ {csvData.length} equipamentos carregados
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Marca (opcional)</Label>
              <Select value={manufacturer} onValueChange={setManufacturer}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selecione a marca" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Todas as marcas</SelectItem>
                  {manufacturers.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Modelo (opcional)</Label>
              <Input
                placeholder="Ex: S4-W09..."
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="h-9"
              />
            </div>

            <div>
              <Label className="text-xs">Rotação (opcional)</Label>
              <Select value={rotation} onValueChange={setRotation}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Todos os tipos</SelectItem>
                  {rotationTypes.map(r => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">BTUs (opcional)</Label>
              <Select value={btuRange} onValueChange={setBtuRange}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selecione a faixa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Todas as capacidades</SelectItem>
                  {btuRanges.map(b => (
                    <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">IDRS (opcional)</Label>
              <Select value={idrsRange} onValueChange={setIdrsRange}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selecione a classe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Todas as classes</SelectItem>
                  {idrsRanges.map(i => (
                    <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={handleSearch} 
              disabled={isSearching}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Search className="w-4 h-4 mr-2" />
              {isSearching ? 'Buscando...' : 'Buscar Equipamentos'}
            </Button>
            <Button 
              onClick={() => setShowManualForm(!showManualForm)}
              variant="outline"
              className="border-blue-500 text-blue-600 hover:bg-blue-50"
            >
              {showManualForm ? 'Cancelar Manual' : 'Entrada Manual'}
            </Button>
          </div>
          
          <div className="text-xs text-gray-500 flex items-start gap-2 bg-blue-50 p-3 rounded">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              Para buscar, faça upload do arquivo de dados do INMETRO (copie a tabela do PDF e salve como .txt)
            </span>
          </div>


        </CardContent>
      </Card>

      {/* Formulário Manual */}
      {showManualForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Entrada Manual de Especificações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Marca *</Label>
                <Input
                  value={manualEquipment.marca}
                  onChange={(e) => setManualEquipment({...manualEquipment, marca: e.target.value})}
                  placeholder="Ex: Elgin"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Modelo *</Label>
                <Input
                  value={manualEquipment.modelo}
                  onChange={(e) => setManualEquipment({...manualEquipment, modelo: e.target.value})}
                  placeholder="Ex: 45HJF09C2WC"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Capacidade (BTU/h) *</Label>
                <Input
                  type="number"
                  value={manualEquipment.capacidade_btu}
                  onChange={(e) => setManualEquipment({...manualEquipment, capacidade_btu: e.target.value})}
                  placeholder="Ex: 9000"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Capacidade (W)</Label>
                <Input
                  type="number"
                  value={manualEquipment.capacidade_w}
                  onChange={(e) => setManualEquipment({...manualEquipment, capacidade_w: e.target.value})}
                  placeholder="Ex: 2637"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Potência 35°C (W)</Label>
                <Input
                  type="number"
                  value={manualEquipment.potencia_35c_carga_total}
                  onChange={(e) => setManualEquipment({...manualEquipment, potencia_35c_carga_total: e.target.value})}
                  placeholder="Ex: 2536"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">IDRS (Wh/Wh)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={manualEquipment.idrs}
                  onChange={(e) => setManualEquipment({...manualEquipment, idrs: e.target.value})}
                  placeholder="Ex: 5.5"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Faixa de Classificação</Label>
                <Select value={manualEquipment.faixa_classificacao} onValueChange={(value) => setManualEquipment({...manualEquipment, faixa_classificacao: value})}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A (mais eficiente)</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="D">D</SelectItem>
                    <SelectItem value="E">E</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={handleAddManualEquipment}
              className="w-full bg-green-500 hover:bg-green-600"
            >
              Adicionar Equipamento Manual
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isSearching && (
        <Card>
          <CardContent className="py-8">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <p className="text-sm text-gray-600">Buscando equipamentos no INMETRO...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      {!isSearching && searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Equipamentos Encontrados ({searchResults.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {searchResults.map((equipment, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedEquipment === equipment
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 bg-white'
                }`}
                onClick={() => handleSelectEquipment(equipment)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-800">{equipment.marca || equipment.fabricante}</h4>
                    <p className="text-sm text-gray-600">{equipment.modelo}</p>
                  </div>
                  {equipment.faixa_classificacao && (
                    <Badge className={`${getClassificationColor(equipment.faixa_classificacao)} text-white`}>
                      {equipment.faixa_classificacao}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3 text-blue-500" />
                    <span className="text-gray-600">
                      {equipment.capacidade_btu} BTU/h
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-500" />
                    <span className="text-gray-600">
                      {equipment.capacidade_w} W
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-green-500" />
                    <span className="text-gray-600">
                      IDRS: {equipment.idrs?.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ThermometerSnowflake className="w-3 h-3 text-purple-500" />
                    <span className="text-gray-600">
                      {equipment.rotacao || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Equipamento Selecionado - Detalhes */}
      {selectedEquipment && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wind className="w-5 h-5 text-blue-500" />
              Especificações do Equipamento Selecionado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div>
                <Label className="text-xs text-gray-500">Marca</Label>
                <Input value={selectedEquipment.marca || selectedEquipment.fabricante || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Modelo</Label>
                <Input value={selectedEquipment.modelo || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Status do Modelo</Label>
                <Input value={selectedEquipment.status_modelo || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Tipo</Label>
                <Input value={selectedEquipment.tipo || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Modelo Unidade Interna</Label>
                <Input value={selectedEquipment.modelo_unidade_interna || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Modelo Unidade Externa</Label>
                <Input value={selectedEquipment.modelo_unidade_externa || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Função</Label>
                <Input value={selectedEquipment.funcao || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Tensão (V)</Label>
                <Input value={selectedEquipment.tensao || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Rotação</Label>
                <Input value={selectedEquipment.rotacao || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Capacidade Nominal (Btu/h)</Label>
                <Input value={selectedEquipment.capacidade_btu || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Capacidade Nominal (W)</Label>
                <Input value={selectedEquipment.capacidade_w || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Potência Modo Espera (W)</Label>
                <Input value={selectedEquipment.potencia_modo_espera || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Cap. 35°C Carga Total (W)</Label>
                <Input value={selectedEquipment.capacidade_35c_carga_total || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Pot. 35°C Carga Total (W)</Label>
                <Input value={selectedEquipment.potencia_35c_carga_total || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Cap. 35°C Carga Parcial (W)</Label>
                <Input value={selectedEquipment.capacidade_35c_carga_parcial || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Pot. 35°C Carga Parcial (W)</Label>
                <Input value={selectedEquipment.potencia_35c_carga_parcial || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Cap. 29°C Carga Parcial (W)</Label>
                <Input value={selectedEquipment.capacidade_29c_carga_parcial || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Pot. 29°C Carga Parcial (W)</Label>
                <Input value={selectedEquipment.potencia_29c_carga_parcial || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Cap. 29°C Carga Total (W)</Label>
                <Input value={selectedEquipment.capacidade_29c_carga_total || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Pot. 29°C Carga Total (W)</Label>
                <Input value={selectedEquipment.potencia_29c_carga_total || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">IDRS (Wh/Wh)</Label>
                <Input value={selectedEquipment.idrs || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Consumo Anual (kWh)</Label>
                <Input value={selectedEquipment.consumo_anual_kwh || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Faixa de Classificação</Label>
                <div className="flex items-center h-8">
                  <Badge className={`${getClassificationColor(selectedEquipment.faixa_classificacao)} text-white px-2 py-1`}>
                    {selectedEquipment.faixa_classificacao || 'N/A'}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Código de Barras</Label>
                <Input value={selectedEquipment.codigo_barras || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Status do Registro</Label>
                <Input value={selectedEquipment.status_registro || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              <div>
               <Label className="text-xs text-gray-500">Número do Registro</Label>
               <Input value={selectedEquipment.numero_registro || ''} readOnly className="h-8 bg-gray-50 text-xs" />
              </div>
              </div>
              <Button 
              onClick={handleAddEquipment}
              className="w-full bg-green-500 hover:bg-green-600 mt-4"
              >
              Adicionar este Equipamento
              </Button>
              </CardContent>
              </Card>
              )}
              </div>
              );
              }