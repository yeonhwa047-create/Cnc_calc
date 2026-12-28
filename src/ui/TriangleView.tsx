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
    <div>
      <div className="card">
        <div className="card-title">
          <span>직각삼각형 & 테이퍼 치수 역산</span>
          <button className="btn" onClick={() => { setBaseZ(''); setHeightR(''); setHypo(''); setAngle(''); }}>초기화</button>
        </div>
        <div className="grid-2">
          <div className="field"><label>밑변 Z 길이 (mm)</label><input type="number" value={baseZ} onChange={(e) => setBaseZ(e.target.value)} /></div>
          <div className="field"><label>높이 반경 R (mm)</label><input type="number" value={heightR} onChange={(e) => setHeightR(e.target.value)} /></div>
          <div className="field"><label>빗변 길이 (mm)</label><input type="number" value={hypo} onChange={(e) => setHypo(e.target.value)} /></div>
          <div className="field"><label>편각 θ (°)</label><input type="number" value={angle} onChange={(e) => setAngle(e.target.value)} /></div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {result && (
        <div className="card">
          <div className="card-title">계산 결과</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">밑변 Z</div><div className="stat-value">{result.baseZ} mm</div></div>
            <div className="stat-box"><div className="stat-label">높이 R (편측)</div><div className="stat-value">{result.heightR} mm</div></div>
            <div className="stat-box"><div className="stat-label">선반 직경 변화 (ΔX)</div><div className="stat-value">{result.deltaX} mm</div></div>
            <div className="stat-box"><div className="stat-label">빗변 길이</div><div className="stat-value">{result.hypotenuse} mm</div></div>
            <div className="stat-box"><div className="stat-label">편각 θ</div><div className="stat-value">{result.angleDeg}°</div></div>
            <div className="stat-box"><div className="stat-label">여각 (90° - θ)</div><div className="stat-value">{result.complementDeg}°</div></div>
          </div>
        </div>
      )}
    </div>
  );
};
