export const MODELO_VAZIO = {
  marca: '', modelo: '', rotacao: 'Fixa', capacidade_btu: '', cap35T: '', pot35T: '',
  cap35P: '', pot35P: '', cap29T: '', pot29T: '', cap29P: '', pot29P: ''
};

export const num = (valor) => {
  if (valor === '' || valor === null || valor === undefined) return null;
  const n = parseFloat(String(valor).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export const eer = (capacidade, potencia) => {
  const c = num(capacidade);
  const p = num(potencia);
  return c && p ? (c / p).toFixed(2) : '—';
};

export function formParaEquipamento(form) {
  const variavel = form.rotacao === 'Variável';
  const cap35T = num(form.cap35T);
  const equipamento = {
    marca: (form.marca || '').trim(), modelo: (form.modelo || '').trim(), rotacao: form.rotacao,
    capacidade_btu: num(form.capacidade_btu), capacidade_w: cap35T,
    capacidade_35c_carga_total: cap35T, potencia_35c_carga_total: num(form.pot35T)
  };
  if (variavel) {
    equipamento.capacidade_35c_carga_parcial = num(form.cap35P);
    equipamento.potencia_35c_carga_parcial = num(form.pot35P);
    equipamento.capacidade_29c_carga_parcial = num(form.cap29P);
    equipamento.potencia_29c_carga_parcial = num(form.pot29P);
  } else {
    equipamento.capacidade_29c_carga_total = num(form.cap29T);
    equipamento.potencia_29c_carga_total = num(form.pot29T);
  }
  return equipamento;
}

export function equipamentoParaForm(equipamento) {
  return {
    marca: equipamento.marca || '', modelo: equipamento.modelo || '',
    rotacao: equipamento.rotacao === 'Variável' ? 'Variável' : 'Fixa',
    capacidade_btu: equipamento.capacidade_btu ?? '',
    cap35T: equipamento.capacidade_35c_carga_total ?? equipamento.capacidade_w ?? '',
    pot35T: equipamento.potencia_35c_carga_total ?? '',
    cap35P: equipamento.capacidade_35c_carga_parcial ?? '',
    pot35P: equipamento.potencia_35c_carga_parcial ?? '',
    cap29T: equipamento.capacidade_29c_carga_total ?? '',
    pot29T: equipamento.potencia_29c_carga_total ?? '',
    cap29P: equipamento.capacidade_29c_carga_parcial ?? '',
    pot29P: equipamento.potencia_29c_carga_parcial ?? ''
  };
}
