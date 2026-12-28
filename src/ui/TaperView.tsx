import React, { useState } from 'react';
import { calculateTaper } from '../engine/taper';
import { MachiningSide, ToolTipNumber } from '../engine/types';

export const TaperView: React.FC = () => {
  const [side, setSide] = useState<MachiningSide>('OD');
  const [startX, setStartX] = useState('40');
  const [endX, setEndX] = useState('50');
  const [startZ, setStartZ] = useState('0');
  const [endZ, setEndZ] = useState('-5');
  const [noseR, setNoseR] = useState('0.8');
  const [tip, setTip] = useState<ToolTipNumber>(3);
  const [copied, setCopied] = useState(false);

  let result = null;
  let error = '';
  try {
    result = calculateTaper({
      side,
      startX: parseFloat(startX),
      endX: parseFloat(endX),
      startZ: parseFloat(startZ),
      endZ: parseFloat(endZ),
      tool: { noseRadius: parseFloat(noseR) || 0, tipNumber: tip },
    });
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  const copyCode = () => {
    if (!result) return;
    navigator.clipboard?.writeText(result.gcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div>
      <div className="card">
        <div className="card-title">테이퍼 노즈 R 보정 계산기</div>
        <div className="segmented">
          <button className={side === 'OD' ? 'active' : ''} onClick={() => { setSide('OD'); setTip(3); }}>외경 (OD)</button>
          <button className={side === 'ID' ? 'active' : ''} onClick={() => { setSide('ID'); setTip(2); }}>내경 (ID)</button>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>시작 직경 X1 (mm)</label>
            <input type="number" step="0.1" value={startX} onChange={(e) => setStartX(e.target.value)} />
          </div>
          <div className="field">
            <label>끝 직경 X2 (mm)</label>
            <input type="number" step="0.1" value={endX} onChange={(e) => setEndX(e.target.value)} />
          </div>
          <div className="field">
            <label>시작 Z1 (mm)</label>
            <input type="number" step="0.1" value={startZ} onChange={(e) => setStartZ(e.target.value)} />
          </div>
          <div className="field">
            <label>끝 Z2 (mm)</label>
            <input type="number" step="0.1" value={endZ} onChange={(e) => setEndZ(e.target.value)} />
          </div>
          <div className="field">
            <label>공구 노즈 R (mm)</label>
            <select value={noseR} onChange={(e) => setNoseR(e.target.value)}>
              <option value="0.2">R 0.2</option>
              <option value="0.4">R 0.4</option>
              <option value="0.8">R 0.8</option>
              <option value="1.2">R 1.2</option>
              <option value="0">R 0 (무보정)</option>
            </select>
          </div>
          <div className="field">
            <label>가상 인선 번호 (1~8)</label>
            <select value={tip} onChange={(e) => setTip(Number(e.target.value) as ToolTipNumber)}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>Tip {n} {n === 3 ? '(외경 우측)' : n === 2 ? '(내경 우측)' : ''}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {result && (
        <>
          <div className="card">
            <div className="card-title">보정 좌표 결과</div>
            <div className="result-grid">
              <div className="stat-box">
                <div className="stat-label">테이퍼 편각 / 빗변</div>
                <div className="stat-value">{result.angleDeg}° / {result.taperLength}mm</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">노즈 R / 인선</div>
                <div className="stat-value">R{noseR} / Tip {tip}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">보정 시작점 (X, Z)</div>
                <div className="stat-value">X{result.compensatedStart.x} Z{result.compensatedStart.z}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">보정 끝점 (X, Z)</div>
                <div className="stat-value">X{result.compensatedEnd.x} Z{result.compensatedEnd.z}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>FANUC G-Code</span>
              <button className="btn" onClick={copyCode}>{copied ? '복사됨!' : '코드 복사'}</button>
            </div>
            <div className="gcode-box">{result.gcode}</div>
          </div>
        </>
      )}
    </div>
  );
};
