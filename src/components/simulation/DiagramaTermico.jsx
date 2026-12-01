import React from 'react';

const LADOS = [
  { chave: 'N', x1: 160, y1: 44, x2: 160, y2: 92, tx: 160, ty: 32 },
  { chave: 'L', x1: 252, y1: 116, x2: 204, y2: 116, tx: 268, ty: 116 },
  { chave: 'S', x1: 160, y1: 188, x2: 160, y2: 140, tx: 160, ty: 206 },
  { chave: 'O', x1: 68, y1: 116, x2: 116, y2: 116, tx: 52, ty: 116 }
];

export default function DiagramaTermico({ energiaOrientacao = {}, temperaturaConforto = 24, temperaturaExterna }) {
  const valores = LADOS.map((l) => ({ ...l, valor: energiaOrientacao[l.chave] || 0 }));
  const maximo = Math.max(...valores.map((v) => v.valor), 1);
  const total = valores.reduce((s, v) => s + v.valor, 0);

  return (
    <svg viewBox="0 0 320 230" className="w-full max-w-[320px]">
      <defs>
        <linearGradient id="gradSala" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      {/* sol */}
      <circle cx="290" cy="26" r="12" fill="#fbbf24" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <line key={a}
            x1={290 + 15 * Math.cos(rad)} y1={26 + 15 * Math.sin(rad)}
            x2={290 + 20 * Math.cos(rad)} y2={26 + 20 * Math.sin(rad)}
            stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        );
      })}

      {/* sala */}
      <rect x="116" y="92" width="88" height="48" rx="6" fill="url(#gradSala)" stroke="#d97706" strokeWidth="2" />
      <text x="160" y="112" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">CÔMODO</text>
      <text x="160" y="128" textAnchor="middle" fontSize="10" fill="#b45309">
        {temperaturaConforto} °C alvo
      </text>

      {/* setas de calor por fachada */}
      {valores.map((l) => {
        const espessura = 2 + (l.valor / maximo) * 7;
        const cor = l.valor === 0 ? '#d1d5db' : l.valor / maximo > 0.6 ? '#ef4444' : '#f59e0b';
        return (
          <g key={l.chave}>
            <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={cor} strokeWidth={espessura}
              strokeLinecap="round" opacity={l.valor === 0 ? 0.5 : 0.85} />
            <text x={l.tx} y={l.ty} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6b7280">
              {l.chave}
            </text>
            <text x={l.tx} y={l.ty + 12} textAnchor="middle" fontSize="8" fill="#9ca3af">
              {Math.round(l.valor)} kWh
            </text>
          </g>
        );
      })}

      {/* termômetro */}
      <rect x="26" y="176" width="8" height="34" rx="4" fill="#e5e7eb" />
      <rect x="26" y={176 + 34 * (1 - Math.min(1, Math.max(0, (temperaturaExterna ?? 25) / 45)))} width="8"
        height={34 * Math.min(1, Math.max(0, (temperaturaExterna ?? 25) / 45))} rx="4" fill="#ef4444" />
      <circle cx="30" cy="213" r="7" fill="#ef4444" />
      <text x="30" y="172" textAnchor="middle" fontSize="8" fill="#6b7280">ext</text>
      <text x="30" y="224" textAnchor="middle" fontSize="9" fontWeight="700" fill="#374151">
        {temperaturaExterna != null ? `${temperaturaExterna.toFixed(0)}°` : '--'}
      </text>

      <text x="252" y="220" textAnchor="middle" fontSize="8" fill="#9ca3af">
        {Math.round(total)} kWh/ano
      </text>
    </svg>
  );
}