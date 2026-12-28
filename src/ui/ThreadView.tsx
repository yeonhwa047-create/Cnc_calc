import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { calculateThread, THREAD_PRESETS } from '../engine/thread';

export const ThreadView: React.FC = () => {
  const [presetIdx, setPresetIdx] = useState(2);
  const [type, setType] = useState<'EXTERNAL' | 'INTERNAL'>('EXTERNAL');
  const [cycle, setCycle] = useState<'G76' | 'G92'>('G76');
  const [zEnd, setZEnd] = useState('-20');
  const [copied, setCopied] = useState(false);

  const spec = THREAD_PRESETS[presetIdx];
  const res = calculateThread({
    type,
    majorDia: spec.majorDia,
    pitch: spec.pitch,
    angle: spec.angle,
    zEnd: parseFloat(zEnd) || -20,
    cycle,
    taper: spec.taper,
  });

  return (
    <div className="page-pad">
      <div className="taper-tab-wrap">
        <div className="tab-row-2">
          <button className={`metal-tab ${type === 'EXTERNAL' ? 'active' : ''}`} onClick={() => setType('EXTERNAL')}>수나사 (외경)</button>
          <button className={`metal-tab ${type === 'INTERNAL' ? 'active' : ''}`} onClick={() => setType('INTERNAL')}>암나사 (내경)</button>
        </div>
      </div>

      <div className="card">
        <div className="grid-2">
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>나사 규격 (M / PT / PF / NPT / UNC)</label>
            <select value={presetIdx} onChange={(e) => setPresetIdx(Number(e.target.value))}>
              {THREAD_PRESETS.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label>사이클</label>
            <select value={cycle} onChange={(e) => setCycle(e.target.value as 'G76' | 'G92')}>
              <option value="G76">FANUC G76</option>
              <option value="G92">FANUC G92</option>
            </select>
          </div>
          <div className="field"><label>나사 끝 Z</label><input type="number" inputMode="decimal" value={zEnd} onChange={(e) => setZEnd(e.target.value)} /></div>
        </div>
      </div>

      <div className="card">
        <div className="result-grid">
          <div className="stat-box"><div className="stat-label">외경 (Major Ø)</div><div className="stat-value">{spec.majorDia} mm</div></div>
          <div className="stat-box"><div className="stat-label">골지름 (Minor Ø)</div><div className="stat-value">{res.minorDia} mm</div></div>
          <div className="stat-box"><div className="stat-label">나사산 높이</div><div className="stat-value">{res.threadHeight} mm</div></div>
          <div className="stat-box"><div className="stat-label">권장 하공경</div><div className="stat-value">Ø {res.tapDrillDia}</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>FANUC {cycle} G-Code</span>
          <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(res.gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            <Copy size={13} /> {copied ? '복사됨!' : '코드 복사'}
          </button>
        </div>
        <div className="gcode-box">{res.gcode}</div>
      </div>
    </div>
  );
};
