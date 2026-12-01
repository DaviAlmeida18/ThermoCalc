import React from 'react';

const ponto = (cx, cy, r, angulo) => {
  const rad = (angulo * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
};

const arco = (cx, cy, r, de, ate) => {
  const a = ponto(cx, cy, r, de);
  const b = ponto(cx, cy, r, ate);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

export default function GaugeCarga({ valor = 0, max = 2000, unidade = 'W', rotulo = 'Carga máxima' }) {
  const cx = 110;
  const cy = 105;
  const r = 78;
  const escala = max > 0 ? max : 1;
  const fracao = Math.max(0, Math.min(1, valor / escala));
  const angulo = 180 - fracao * 180;
  const ponteiro = ponto(cx, cy, r - 14, angulo);
  const cor = fracao > 0.75 ? '#dc2626' : fracao > 0.45 ? '#f59e0b' : '#10b981';

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 220 130" className="w-full max-w-[220px]">
        <path d={arco(cx, cy, r, 180, 120)} stroke="#d1fae5" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={arco(cx, cy, r, 120, 60)} stroke="#fef3c7" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={arco(cx, cy, r, 60, 0)} stroke="#fee2e2" strokeWidth="14" fill="none" strokeLinecap="round" />

        <path d={arco(cx, cy, r, 180, angulo)} stroke={cor} strokeWidth="14" fill="none" strokeLinecap="round"
          style={{ transition: 'all 700ms ease-out' }} />

        <circle cx={cx} cy={cy} r="7" fill="#1f2937" />
        <line x1={cx} y1={cy} x2={ponteiro.x} y2={ponteiro.y} stroke="#1f2937" strokeWidth="3.5" strokeLinecap="round"
          style={{ transition: 'all 700ms ease-out' }} />

        <text x={cx} y={cy - 18} textAnchor="middle" fontSize="26" fontWeight="700" fill="#111827">
          {Math.round(valor).toLocaleString('pt-BR')}
        </text>
        <text x={cx} y={cy - 3} textAnchor="middle" fontSize="11" fill="#6b7280">
          {unidade}
        </text>
        <text x={cx - r} y={cy + 16} textAnchor="middle" fontSize="9" fill="#9ca3af">0</text>
        <text x={cx + r} y={cy + 16} textAnchor="middle" fontSize="9" fill="#9ca3af">
          {Math.round(max).toLocaleString('pt-BR')}
        </text>
      </svg>
      <span className="text-xs text-gray-500 -mt-1">{rotulo}</span>
    </div>
  );
}