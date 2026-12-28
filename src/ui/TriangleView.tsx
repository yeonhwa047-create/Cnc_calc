import React, { useState } from 'react';
import { solveRightTriangle } from '../engine/triangle';

export const TriangleView: React.FC = () => {
  const [baseZ, setBaseZ] = useState('10');
  const [heightR, setHeightR] = useState('');
  const [hypo, setHypo] = useState('');
  const [angle, setAngle] = useState('30');

  let result = null;
  let error = '';
  try {
    result = solveRightTriangle({
      baseZ: baseZ ? parseFloat(baseZ) : undefined,
      heightR: heightR ? parseFloat(heightR) : undefined,
      hypotenuse: hypo ? parseFloat(hypo) : undefined,
      angleDeg: angle ? parseFloat(angle) : undefined,
    });
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '입력값 오류';
  }

  return (
    <div className="page-pad">
      <div className="calc-panel">
        <div className="card-title">
          <span>직각삼각형 · 테이퍼 역산</span>
          <button className="btn" onClick={() => { setBaseZ(''); setHeightR(''); setHypo(''); setAngle(''); }}>초기화</button>
        </div>

        <svg viewBox="0 0 320 145" style={{ width: '100%', height: 145, background: '#090d16', borderRadius: 10, marginBottom: 12 }}>
          <polygon points="55,120 250,120 250,25" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" strokeWidth="2.5" />
          <rect x="236" y="106" width="14" height="14" fill="none" stroke="#94a3b8" />
          <text x="140" y="138" fill="#f8fafc" fontSize="11">Z: {result ? result.baseZ : '?'}</text>
          <text x="256" y="76" fill="#34d399" fontSize="11">R: {result ? result.heightR : '?'}</text>
          <text x="115" y="64" fill="#f59e0b" fontSize="11">빗변: {result ? result.hypotenuse : '?'}</text>
          <text x="86" y="114" fill="#38bdf8" fontSize="11">θ={result ? `${result.angleDeg}°` : '?'}</text>
        </svg>

        <div className="grid-2">
          <div className="ul-field"><span>밑변 Z</span><input type="number" inputMode="decimal" value={baseZ} onChange={(e) => setBaseZ(e.target.value)} /></div>
          <div className="ul-field"><span>높이 R</span><input type="number" inputMode="decimal" value={heightR} onChange={(e) => setHeightR(e.target.value)} /></div>
          <div className="ul-field"><span>빗변</span><input type="number" inputMode="decimal" value={hypo} onChange={(e) => setHypo(e.target.value)} /></div>
          <div className="ul-field"><span>편각 θ</span><input type="number" inputMode="decimal" value={angle} onChange={(e) => setAngle(e.target.value)} /></div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}
      {result && (
        <div className="card">
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">선반 직경 변화 (ΔX)</div><div className="stat-value">{result.deltaX} mm</div></div>
            <div className="stat-box"><div className="stat-label">편각 / 여각</div><div className="stat-value">{result.angleDeg}° / {result.complementDeg}°</div></div>
            <div className="stat-box"><div className="stat-label">밑변 Z</div><div className="stat-value">{result.baseZ} mm</div></div>
            <div className="stat-box"><div className="stat-label">빗변 길이</div><div className="stat-value">{result.hypotenuse} mm</div></div>
          </div>
        </div>
      )}
    </div>
  );
};
