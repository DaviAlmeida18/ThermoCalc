import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Folder, Trash2, Eye, Calendar, MapPin } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { isLocalPreview, listarProjetosLocais, criarProjetoLocal, excluirProjetoLocal } from '@/lib/localData';

export default function Projetos() {
  const localPreview = isLocalPreview();
  const [user, setUser] = useState(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [novoProjeto, setNovoProjeto] = useState({ nome: '', descricao: '' });
  const queryClient = useQueryClient();

  useEffect(() => {
    if (localPreview) {
      setUser({ id: 'local-preview', full_name: 'Usuário local', email: 'local@thermocalc' });
      return;
    }

    base44.auth.me().then(setUser).catch(() => {
      base44.auth.redirectToLogin(window.location.href);
    });
  }, [localPreview]);

  const { data: projetos = [], isLoading } = useQuery({
    queryKey: ['projetos'],
    queryFn: () => localPreview
      ? listarProjetosLocais()
      : base44.entities.Projeto.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => localPreview
      ? criarProjetoLocal(data)
      : base44.entities.Projeto.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projetos'] });
      setShowNewProject(false);
      setNovoProjeto({ nome: '', descricao: '' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => {
      if (localPreview) {
        excluirProjetoLocal(id);
        return id;
      }
      return base44.entities.Projeto.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projetos'] });
    }
  });

  const handleCreate = () => {
    if (!novoProjeto.nome.trim()) {
      alert('Digite um nome para o projeto!');
      return;
    }

    createMutation.mutate({
      nome: novoProjeto.nome,
      descricao: novoProjeto.descricao,
      location: { latitude: -23.55, longitude: -46.63 },
      geometria: { comprimento: 5, largura: 4, altura: 2.8 },
      paredes: [
        { orientacao: 'N', material: 'parede_1', acabamento: 'pintura_clara', area: 14, incidencia_solar: true },
        { orientacao: 'S', material: 'parede_1', acabamento: 'pintura_clara', area: 14, incidencia_solar: false },
        { orientacao: 'L', material: 'parede_1', acabamento: 'pintura_clara', area: 11.2, incidencia_solar: true },
        { orientacao: 'O', material: 'parede_1', acabamento: 'pintura_clara', area: 11.2, incidencia_solar: true }
      ],
      teto: { material: 'cobertura_1', acabamento: 'pintura_branca', area: 20, incidencia_solar: true },
      piso: { material: 'ceramica', area: 20 },
      janelas: [{ orientacao: 'N', tipo_vidro: 'clear_6mm', largura: 1.5, altura: 1.2, coeficiente_sombreamento: 1.0 }],
      ocupacao: {
        numero_pessoas: 2,
        renovacoes_ar: 1,
        vazao_ar: 180,
        potencia_iluminacao: 10,
        potencia_equipamentos: 15
      },
      temperaturaConforto: 24,
      operatingSchedule: {
        horaInicio: 8,
        horaFim: 18,
        diasSemana: [1, 2, 3, 4, 5],
        mesesAtivos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      savedScenarios: [],
      savedBinScenarios: [],
      addedEquipments: []
    });
  };

  const handleDelete = (id, nome) => {
    if (confirm(`Deseja realmente excluir o projeto "${nome}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-6 shadow-md">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold">Meus Projetos</h1>
          <p className="text-orange-100 mt-2">Gerenciador de cálculos de carga térmica</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {projetos.length} {projetos.length === 1 ? 'projeto' : 'projetos'}
            </h2>
            <p className="text-sm text-gray-600">Usuário: {user.full_name || user.email}</p>
          </div>
          <div className="flex gap-2">
            <Link to={localPreview ? '/Simulacao?preview=1' : '/Simulacao'}>
              <Button variant="outline">
                Estúdio de Simulação
              </Button>
            </Link>
            <Button 
              onClick={() => setShowNewProject(!showNewProject)}
              className="bg-orange-500 hover:bg-orange-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo Projeto
            </Button>
          </div>
        </div>

        {showNewProject && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Criar Novo Projeto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Nome do Projeto</label>
                <Input
                  placeholder="Ex: Sala Comercial - Centro"
                  value={novoProjeto.nome}
                  onChange={(e) => setNovoProjeto({ ...novoProjeto, nome: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Descrição (opcional)</label>
                <Textarea
                  placeholder="Adicione detalhes sobre o projeto..."
                  value={novoProjeto.descricao}
                  onChange={(e) => setNovoProjeto({ ...novoProjeto, descricao: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreate} disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Criando...' : 'Criar Projeto'}
                </Button>
                <Button variant="outline" onClick={() => setShowNewProject(false)}>
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="text-center py-12 text-gray-500">
            Carregando projetos...
          </div>
        ) : projetos.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Folder className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Nenhum projeto criado</h3>
              <p className="text-gray-500 mb-4">Crie seu primeiro projeto de carga térmica</p>
              <Button 
                onClick={() => setShowNewProject(true)}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Projeto
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projetos.map((projeto) => (
              <Card key={projeto.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg flex items-start justify-between">
                    <span className="flex-1">{projeto.nome}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(projeto.id, projeto.nome)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {projeto.descricao && (
                    <p className="text-sm text-gray-600 line-clamp-2">{projeto.descricao}</p>
                  )}
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <MapPin className="w-3 h-3" />
                    <span>
                      Lat: {projeto.location?.latitude?.toFixed(2)}, 
                      Long: {projeto.location?.longitude?.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(projeto.created_date).toLocaleDateString('pt-BR')}</span>
                  </div>

                  <div className="pt-2 border-t space-y-1 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Cenários detalhados:</span>
                      <span className="font-semibold">{projeto.savedScenarios?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cenários BIN:</span>
                      <span className="font-semibold">{projeto.savedBinScenarios?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Equipamentos:</span>
                      <span className="font-semibold">{projeto.addedEquipments?.length || 0}</span>
                    </div>
                  </div>

                  <Link to={createPageUrl(`CargaTermica?projeto=${projeto.id}${localPreview ? '&preview=1' : ''}`)}>
                    <Button className="w-full bg-orange-500 hover:bg-orange-600">
                      <Eye className="w-4 h-4 mr-2" />
                      Abrir Projeto
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
