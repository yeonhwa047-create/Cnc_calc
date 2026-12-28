import React, { useState } from 'react';
import { calculateThread, THREAD_PRESETS } from '../engine/thread';

export const ThreadView: React.FC = () => {
  const [presetIdx, setPresetIdx] = useState(2);
  const [type, setType] = useState<'EXTERNAL' | 'INTERNAL'>('EXTERNAL');
  const [cycle, setCycle] = useState<'G76' | 'G92'>('G76');
  const [zEnd, setZEnd] = useState('-20');

  const spec = THREAD_PRESETS[presetIdx];
  const res = calculateThread({
    type,
    majorDia: spec.majorDia,
    pitch: spec.pitch,
    angle: spec.angle,
    zEnd: parseFloat(zEnd) || -20,
    cycle,
  });

  return (
    <div>
      <div className="card">
        <div className="card-title">나사 가공 계산기 (M / PT / PF / UNC)</div>
        <div className="segmented">
          <button className={type === 'EXTERNAL' ? 'active' : ''} onClick={() => setType('EXTERNAL')}>수나사 (외경)</button>
          <button className={type === 'INTERNAL' ? 'active' : ''} onClick={() => setType('INTERNAL')}>암나사 (내경)</button>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>규격 선택</label>
            <select value={presetIdx} onChange={(e) => setPresetIdx(Number(e.target.value))}>
              {THREAD_PRESETS.map((p, i) => (<option key={p.label} value={i}>{p.label}</option>))}
            </select>
          </div>
          <div className="field">
            <label>사이클 방식</label>
            <select value={cycle} onChange={(e) => setCycle(e.target.value as 'G76' | 'G92')}>
              <option value="G76">FANUC G76 (복합)</option>
              <option value="G92">FANUC G92 (단일)</option>
            </select>
          </div>
          <div className="field"><label>나사 끝 Z (mm)</label><input type="number" value={zEnd} onChange={(e) => setZEnd(e.target.value)} /></div>
          <div className="field"><label>나사산 각도 / 피치</label><input type="text" readOnly value={`${spec.angle}° / P${spec.pitch}`} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">나사 제원</div>
        <div className="result-grid">
          <div className="stat-box"><div className="stat-label">외경 (Major Ø)</div><div className="stat-value">{spec.majorDia} mm</div></div>
          <div className="stat-box"><div className="stat-label">골지름 (Minor Ø)</div><div className="stat-value">{res.minorDia} mm</div></div>
          <div className="stat-box"><div className="stat-label">나사산 높이</div><div className="stat-value">{res.threadHeight} mm</div></div>
          <div className="stat-box"><div className="stat-label">암나사 권장 하공경</div><div className="stat-value">Ø {res.tapDrillDia}</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">FANUC {cycle} G-Code</div>
        <div className="gcode-box">{res.gcode}</div>
      </div>
    </div>
  );
};
