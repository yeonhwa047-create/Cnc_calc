import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { calculateCornerRound, calculateContinuousRound } from '../engine/multiRound';
import { MachiningSide } from '../engine/types';

export const RoundView: React.FC = () => {
  const [mode, setMode] = useState<'SINGLE' | 'CONTINUOUS'>('SINGLE');
  const [side, setSide] = useState<MachiningSide>('OD');
  const [cornerType, setCornerType] = useState<'CONVEX' | 'CONCAVE'>('CONVEX');
  const [dia, setDia] = useState('50');
  const [dia2, setDia2] = useState('64');
  const [zPos, setZPos] = useState('0');
  const [rad1, setRad1] = useState('5');
  const [rad2, setRad2] = useState('5');
  const [noseR, setNoseR] = useState('0.8');
  const [copied, setCopied] = useState(false);

  let singleRes = null;
  let contRes = null;
  let error = '';

  try {
    if (mode === 'SINGLE') {
      singleRes = calculateCornerRound({
        side,
        cornerType,
        diameterX: parseFloat(dia),
        zPos: parseFloat(zPos),
        radiusR: parseFloat(rad1),
        tool: { noseRadius: parseFloat(noseR), tipNumber: side === 'OD' ? 3 : 2 },
      });
    } else {
      contRes = calculateContinuousRound({
        x1: parseFloat(dia),
        x2: parseFloat(dia2),
        zStart: parseFloat(zPos),
        r1: parseFloat(rad1),
        r2: parseFloat(rad2),
        noseR: parseFloat(noseR),
      });
    }
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  const gcode = mode === 'SINGLE' ? singleRes?.gcode : contRes?.gcode;

  return (
    <div className="page-body">
      <div className="segmented">
        <button className={mode === 'SINGLE' ? 'active' : ''} onClick={() => setMode('SINGLE')}>단일 코너 R</button>
        <button className={mode === 'CONTINUOUS' ? 'active' : ''} onClick={() => setMode('CONTINUOUS')}>연속 S-라운드</button>
      </div>

      <div className="card">
        <div className="card-title">{mode === 'SINGLE' ? '단일 코너 R 보정' : '연속 S-커브 라운드 접점 계산'}</div>
        {mode === 'SINGLE' && (
          <>
            <div className="segmented">
              <button className={side === 'OD' ? 'active' : ''} onClick={() => setSide('OD')}>외경 (OD)</button>
              <button className={side === 'ID' ? 'active' : ''} onClick={() => setSide('ID')}>내경 (ID)</button>
            </div>
            <div className="segmented">
              <button className={cornerType === 'CONVEX' ? 'active' : ''} onClick={() => setCornerType('CONVEX')}>볼록 모서리 R</button>
              <button className={cornerType === 'CONCAVE' ? 'active' : ''} onClick={() => setCornerType('CONCAVE')}>오목 단차 R</button>
            </div>
          </>
        )}

        <div className="grid-2">
          <div className="field"><label>{mode === 'SINGLE' ? '기준 직경 X' : '소경 X1 (mm)'}</label><input type="number" value={dia} onChange={(e) => setDia(e.target.value)} /></div>
          {mode === 'CONTINUOUS' ? (
            <div className="field"><label>대경 X2 (mm)</label><input type="number" value={dia2} onChange={(e) => setDia2(e.target.value)} /></div>
          ) : (
            <div className="field"><label>기준 Z 위치</label><input type="number" value={zPos} onChange={(e) => setZPos(e.target.value)} /></div>
          )}
          <div className="field"><label>{mode === 'SINGLE' ? '도면 라운드 R' : '오목 R1 (소경 측)'}</label><input type="number" step="0.5" value={rad1} onChange={(e) => setRad1(e.target.value)} /></div>
          {mode === 'CONTINUOUS' && (
            <div className="field"><label>볼록 R2 (대경 측)</label><input type="number" step="0.5" value={rad2} onChange={(e) => setRad2(e.target.value)} /></div>
          )}
          <div className="field"><label>공구 노즈 R</label><input type="number" step="0.2" value={noseR} onChange={(e) => setNoseR(e.target.value)} /></div>
          {mode === 'CONTINUOUS' && (
            <div className="field"><label>시작 Z 위치</label><input type="number" value={zPos} onChange={(e) => setZPos(e.target.value)} /></div>
          )}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {singleRes && (
        <div className="card">
          <div className="card-title">보정 결과</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">지령 R ({singleRes.gCodeDir})</div><div className="stat-value">R {singleRes.effectiveR}</div></div>
            <div className="stat-box"><div className="stat-label">시작 → 끝</div><div className="stat-value" style={{ fontSize: 13 }}>X{singleRes.startPoint.x} Z{singleRes.startPoint.z}<br />→ X{singleRes.endPoint.x} Z{singleRes.endPoint.z}</div></div>
          </div>
        </div>
      )}

      {contRes && (
        <div className="card">
          <div className="card-title">연속 라운드 접점 & 보정 결과</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">유효 R1 / R2</div><div className="stat-value">R{contRes.effR1} / R{contRes.effR2}</div></div>
            <div className="stat-box"><div className="stat-label">총 Z 길이</div><div className="stat-value">{contRes.totalZ} mm</div></div>
            <div className="stat-box"><div className="stat-label">접점 좌표 (G02 끝)</div><div className="stat-value">X{contRes.tangentPt.x} Z{contRes.tangentPt.z}</div></div>
            <div className="stat-box"><div className="stat-label">최종 끝점 (G03 끝)</div><div className="stat-value">X{contRes.endPt.x} Z{contRes.endPt.z}</div></div>
          </div>
        </div>
      )}

      {gcode && (
        <div className="card">
          <div className="card-title">
            <span>FANUC G-Code</span>
            <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              <Copy size={14} /> {copied ? '복사됨!' : '코드 복사'}
            </button>
          </div>
          <div className="gcode-box">{gcode}</div>
        </div>
      )}
    </div>
  );
};
