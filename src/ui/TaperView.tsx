import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { calculateTaper, calculateDoubleTaper } from '../engine/taper';
import { MachiningSide, ToolTipNumber } from '../engine/types';

export const TaperView: React.FC = () => {
  const [mode, setMode] = useState<'SINGLE' | 'DOUBLE'>('SINGLE');
  const [side, setSide] = useState<MachiningSide>('OD');
  const [x1, setX1] = useState('40');
  const [z1, setZ1] = useState('0');
  const [x2, setX2] = useState('50');
  const [z2, setZ2] = useState('-5');
  const [x3, setX3] = useState('60');
  const [z3, setZ3] = useState('-15');
  const [noseR, setNoseR] = useState('0.8');
  const [tip, setTip] = useState<ToolTipNumber>(3);
  const [copied, setCopied] = useState(false);

  let singleRes = null;
  let doubleRes = null;
  let error = '';

  try {
    if (mode === 'SINGLE') {
      singleRes = calculateTaper({
        side,
        startX: parseFloat(x1),
        endX: parseFloat(x2),
        startZ: parseFloat(z1),
        endZ: parseFloat(z2),
        tool: { noseRadius: parseFloat(noseR) || 0, tipNumber: tip },
      });
    } else {
      doubleRes = calculateDoubleTaper({
        side,
        x1: parseFloat(x1), z1: parseFloat(z1),
        x2: parseFloat(x2), z2: parseFloat(z2),
        x3: parseFloat(x3), z3: parseFloat(z3),
        tool: { noseRadius: parseFloat(noseR) || 0, tipNumber: tip },
      });
    }
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  const gcode = mode === 'SINGLE' ? singleRes?.gcode : doubleRes?.gcode;

  return (
    <div className="page-body">
      <div className="segmented">
        <button className={mode === 'SINGLE' ? 'active' : ''} onClick={() => setMode('SINGLE')}>단일 테이퍼</button>
        <button className={mode === 'DOUBLE' ? 'active' : ''} onClick={() => setMode('DOUBLE')}>2중 테이퍼</button>
      </div>

      <div className="card">
        <div className="card-title">가공 조건 및 도면 좌표</div>
        <div className="segmented">
          <button className={side === 'OD' ? 'active' : ''} onClick={() => { setSide('OD'); setTip(3); }}>외경 (OD)</button>
          <button className={side === 'ID' ? 'active' : ''} onClick={() => { setSide('ID'); setTip(2); }}>내경 (ID)</button>
        </div>

        <div className="grid-2">
          <div className="field"><label>1점 직경 X1 (mm)</label><input type="number" step="0.1" value={x1} onChange={(e) => setX1(e.target.value)} /></div>
          <div className="field"><label>1점 위치 Z1 (mm)</label><input type="number" step="0.1" value={z1} onChange={(e) => setZ1(e.target.value)} /></div>
          <div className="field"><label>2점 직경 X2 (mm)</label><input type="number" step="0.1" value={x2} onChange={(e) => setX2(e.target.value)} /></div>
          <div className="field"><label>2점 위치 Z2 (mm)</label><input type="number" step="0.1" value={z2} onChange={(e) => setZ2(e.target.value)} /></div>
          {mode === 'DOUBLE' && (
            <>
              <div className="field"><label>3점 직경 X3 (mm)</label><input type="number" step="0.1" value={x3} onChange={(e) => setX3(e.target.value)} /></div>
              <div className="field"><label>3점 위치 Z3 (mm)</label><input type="number" step="0.1" value={z3} onChange={(e) => setZ3(e.target.value)} /></div>
            </>
          )}
          <div className="field">
            <label>공구 노즈 R</label>
            <select value={noseR} onChange={(e) => setNoseR(e.target.value)}>
              <option value="0.2">R 0.2</option>
              <option value="0.4">R 0.4</option>
              <option value="0.8">R 0.8</option>
              <option value="1.2">R 1.2</option>
              <option value="0">R 0</option>
            </select>
          </div>
          <div className="field">
            <label>인선 번호 (1~8)</label>
            <select value={tip} onChange={(e) => setTip(Number(e.target.value) as ToolTipNumber)}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>Tip {n} {n === 3 ? '(외경 우측)' : n === 2 ? '(내경 우측)' : ''}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {singleRes && (
        <div className="card">
          <div className="card-title">보정 좌표 결과 (편각 {singleRes.angleDeg}°)</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">보정 시작점 (P1)</div><div className="stat-value">X{singleRes.compensatedStart.x} Z{singleRes.compensatedStart.z}</div></div>
            <div className="stat-box"><div className="stat-label">보정 끝점 (P2)</div><div className="stat-value">X{singleRes.compensatedEnd.x} Z{singleRes.compensatedEnd.z}</div></div>
          </div>
        </div>
      )}

      {doubleRes && (
        <div className="card">
          <div className="card-title">2중 테이퍼 보정 좌표 ({doubleRes.angle1}° / {doubleRes.angle2}°)</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">보정 P1</div><div className="stat-value">X{doubleRes.p1Comp.x} Z{doubleRes.p1Comp.z}</div></div>
            <div className="stat-box"><div className="stat-label">보정 P2 (교점)</div><div className="stat-value">X{doubleRes.p2Comp.x} Z{doubleRes.p2Comp.z}</div></div>
            <div className="stat-box" style={{ gridColumn: '1 / -1' }}><div className="stat-label">보정 P3 (끝점)</div><div className="stat-value">X{doubleRes.p3Comp.x} Z{doubleRes.p3Comp.z}</div></div>
          </div>
        </div>
      )}

      {gcode && (
        <div className="card">
          <div className="card-title">
            <span>FANUC G-Code</span>
            <button
              className="btn btn-primary"
              onClick={() => { navigator.clipboard?.writeText(gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            >
              <Copy size={14} /> {copied ? '복사됨!' : '코드 복사'}
            </button>
          </div>
          <div className="gcode-box">{gcode}</div>
        </div>
      )}
    </div>
  );
};
