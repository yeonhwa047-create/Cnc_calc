import React, { useState } from 'react';
import { calculateCornerRound } from '../engine/multiRound';
import { MachiningSide } from '../engine/types';

export const RoundView: React.FC = () => {
  const [side, setSide] = useState<MachiningSide>('OD');
  const [cornerType, setCornerType] = useState<'CONVEX' | 'CONCAVE'>('CONVEX');
  const [dia, setDia] = useState('50');
  const [zPos, setZPos] = useState('0');
  const [rad, setRad] = useState('3');
  const [noseR, setNoseR] = useState('0.8');

  let result = null;
  let error = '';
  try {
    result = calculateCornerRound({
      side,
      cornerType,
      diameterX: parseFloat(dia),
      zPos: parseFloat(zPos),
      radiusR: parseFloat(rad),
      tool: { noseRadius: parseFloat(noseR), tipNumber: side === 'OD' ? 3 : 2 },
    });
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  return (
    <div>
      <div className="card">
        <div className="card-title">코너 라운드(R) 노즈 보정 계산기</div>
        <div className="segmented">
          <button className={side === 'OD' ? 'active' : ''} onClick={() => setSide('OD')}>외경 (OD)</button>
          <button className={side === 'ID' ? 'active' : ''} onClick={() => setSide('ID')}>내경 (ID)</button>
        </div>
        <div className="segmented">
          <button className={cornerType === 'CONVEX' ? 'active' : ''} onClick={() => setCornerType('CONVEX')}>볼록 모서리 R</button>
          <button className={cornerType === 'CONCAVE' ? 'active' : ''} onClick={() => setCornerType('CONCAVE')}>오목 단차 R</button>
        </div>
        <div className="grid-2">
          <div className="field"><label>기준 직경 X (mm)</label><input type="number" value={dia} onChange={(e) => setDia(e.target.value)} /></div>
          <div className="field"><label>기준 Z 위치 (mm)</label><input type="number" value={zPos} onChange={(e) => setZPos(e.target.value)} /></div>
          <div className="field"><label>도면 라운드 R (mm)</label><input type="number" step="0.5" value={rad} onChange={(e) => setRad(e.target.value)} /></div>
          <div className="field"><label>공구 노즈 R (mm)</label><input type="number" step="0.2" value={noseR} onChange={(e) => setNoseR(e.target.value)} /></div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {result && (
        <>
          <div className="card">
            <div className="card-title">보정 결과</div>
            <div className="result-grid">
              <div className="stat-box">
                <div className="stat-label">프로그램 지령 R ({result.gCodeDir})</div>
                <div className="stat-value">R {result.effectiveR}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">시작점 → 끝점</div>
                <div className="stat-value" style={{ fontSize: 13 }}>
                  X{result.startPoint.x} Z{result.startPoint.z} → X{result.endPoint.x} Z{result.endPoint.z}
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-title">FANUC G-Code</div>
            <div className="gcode-box">{result.gcode}</div>
          </div>
        </>
      )}
    </div>
  );
};
