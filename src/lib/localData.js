const PROJECTS_KEY = 'thermocalc.local.projects.v1';
const SIMULATIONS_KEY = 'thermocalc.local.simulations.v1';

const read = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// O pacote local é independente do Base44 por padrão. Use ?preview=0
// apenas para forçar o fluxo remoto durante diagnósticos de integração.
export const isLocalPreview = () =>
  new URLSearchParams(window.location.search).get('preview') !== '0';

export function listarProjetosLocais() {
  return read(PROJECTS_KEY).sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
}

export function obterProjetoLocal(id) {
  return listarProjetosLocais().find((p) => p.id === id) || null;
}

export function criarProjetoLocal(data) {
  const projeto = {
    ...data,
    id: data.id || makeId('projeto'),
    created_date: data.created_date || new Date().toISOString(),
    created_by: 'local-preview'
  };
  write(PROJECTS_KEY, [projeto, ...read(PROJECTS_KEY)]);
  return projeto;
}

export function atualizarProjetoLocal(id, patch) {
  const projetos = read(PROJECTS_KEY).map((p) => p.id === id ? { ...p, ...patch } : p);
  write(PROJECTS_KEY, projetos);
  return projetos.find((p) => p.id === id);
}

export function excluirProjetoLocal(id) {
  write(PROJECTS_KEY, read(PROJECTS_KEY).filter((p) => p.id !== id));
}

export function listarSimulacoesLocais() {
  return read(SIMULATIONS_KEY);
}

export function obterSimulacaoLocal(id) {
  return listarSimulacoesLocais().find((s) => s.id === id) || null;
}

export function salvarSimulacaoLocal(data) {
  const simulacao = { ...data, id: data.id || makeId('simulacao'), updated_date: new Date().toISOString() };
  const current = read(SIMULATIONS_KEY).filter((s) => s.id !== simulacao.id);
  write(SIMULATIONS_KEY, [simulacao, ...current]);
  return simulacao;
}
