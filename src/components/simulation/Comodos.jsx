import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Boxes } from 'lucide-react';
import EnvironmentForm from '@/components/thermal/EnvironmentForm';
import { novoComodo } from '@/lib/simulacao';

export default function Comodos({ comodos, onChange, resultados }) {
  const [rascunho, setRascunho] = useState(null);

  const salvar = () => {
    if (!rascunho) return;
    const existe = comodos.some((c) => c.id === rascunho.id);
    onChange(existe ? comodos.map((c) => (c.id === rascunho.id ? rascunho : c)) : [...comodos, rascunho]);
    setRascunho(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {comodos.length} {comodos.length === 1 ? 'cômodo' : 'cômodos'}
          </h2>
          <p className="text-sm text-gray-500">Cada cômodo é simulado separadamente com o mesmo clima.</p>
        </div>
        <Button className="bg-orange-500 hover:bg-orange-600"
          onClick={() => setRascunho(novoComodo(`Cômodo ${comodos.length + 1}`))}>
          <Plus className="w-4 h-4 mr-2" />
          Adicionar cômodo
        </Button>
      </div>

      {comodos.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Boxes className="w-14 h-14 text-gray-300 mb-3" />
            <h3 className="font-semibold text-gray-700 mb-1">Nenhum cômodo adicionado</h3>
            <p className="text-sm text-gray-500 mb-4">Adicione o primeiro ambiente da edificação.</p>
            <Button className="bg-orange-500 hover:bg-orange-600"
              onClick={() => setRascunho(novoComodo('Cômodo 1'))}>
              <Plus className="w-4 h-4 mr-2" />
              Adicionar cômodo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {comodos.map((c) => {
            const area = (c.geometria?.comprimento || 0) * (c.geometria?.largura || 0);
            const resumo = resultados?.[c.id];
            return (
              <Card key={c.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-start justify-between gap-2">
                    <span>{c.nome}</span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setRascunho(c)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500"
                        onClick={() => onChange(comodos.filter((x) => x.id !== c.id))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-gray-600">
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">{area.toFixed(1)} m²</Badge>
                    <Badge variant="outline">{c.paredes?.length || 0} paredes</Badge>
                    <Badge variant="outline">{c.janelas?.length || 0} janelas</Badge>
                  </div>
                  {resumo && (
                    <div className="pt-2 border-t flex items-center justify-between">
                      <span className="text-gray-500">Carga máxima</span>
                      <span className="font-bold text-orange-600">{resumo.tr} TR</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!rascunho} onOpenChange={(v) => !v && setRascunho(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configuração do cômodo</DialogTitle>
          </DialogHeader>

          {rascunho && (
            <div className="space-y-4">
              <div>
                <Label className="text-xs text-gray-500">Nome do cômodo</Label>
                <Input
                  value={rascunho.nome}
                  onChange={(e) => setRascunho({ ...rascunho, nome: e.target.value })}
                  placeholder="Ex: Sala de estar"
                />
              </div>

              <EnvironmentForm
                geometria={rascunho.geometria}
                onGeometriaChange={(v) => setRascunho({ ...rascunho, geometria: v })}
                paredes={rascunho.paredes}
                onParedesChange={(v) => setRascunho({ ...rascunho, paredes: v })}
                teto={rascunho.teto}
                onTetoChange={(v) => setRascunho({ ...rascunho, teto: v })}
                piso={rascunho.piso}
                onPisoChange={(v) => setRascunho({ ...rascunho, piso: v })}
                janelas={rascunho.janelas}
                onJanelasChange={(v) => setRascunho({ ...rascunho, janelas: v })}
                ocupacao={rascunho.ocupacao}
                onOcupacaoChange={(v) => setRascunho({ ...rascunho, ocupacao: v })}
                temperaturaConforto={rascunho.temperaturaConforto}
                onTemperaturaConfortoChange={(v) => setRascunho({ ...rascunho, temperaturaConforto: v })}
              />

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setRascunho(null)}>Cancelar</Button>
                <Button className="bg-orange-500 hover:bg-orange-600" onClick={salvar}>
                  Salvar cômodo
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}