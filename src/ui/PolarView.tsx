import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { calculatePolarPolygon } from '../engine/polar';

export const PolarView: React.FC = () => {
  const [sides, setSides] = useState('6');
  const [flats, setFlats] = useState('24');
  const [toolDia, setToolDia] = useState('10');
  const [zDepth, setZDepth] = useState('-10');
  const [feed, setFeed] = useState('300');
  const [copied, setCopied] = useState(false);

  let res = null;
  let error = '';
  try {
    res = calculatePolarPolygon({
      sides: parseInt(sides, 10),
      acrossFlats: parseFloat(flats),
      toolDia: parseFloat(toolDia),
      zDepth: parseFloat(zDepth),
      feedRate: parseFloat(feed),
    });
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  const scale = res ? 62 / res.effectiveRadius : 1;

  return (
    <div className="page-body">
      <div className="card">
        <div className="card-title">턴밀 극좌표 다각가공 조건 (G12.1)</div>
        <div className="grid-2">
          <div className="field">
            <label>다각형 형태</label>
            <select value={sides} onChange={(e) => setSides(e.target.value)}>
              <option value="4">4각형 (Square)</option>
              <option value="6">6각형 (Hexagon)</option>
              <option value="8">8각형 (Octagon)</option>
            </select>
          </div>
          <div className="field"><label>대변 폭 S (mm)</label><input type="number" value={flats} onChange={(e) => setFlats(e.target.value)} /></div>
          <div className="field"><label>엔드밀 직경 (mm)</label><input type="number" value={toolDia} onChange={(e) => setToolDia(e.target.value)} /></div>
          <div className="field"><label>가공 깊이 Z (mm)</label><input type="number" value={zDepth} onChange={(e) => setZDepth(e.target.value)} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>이송 속도 F (mm/min)</label><input type="number" value={feed} onChange={(e) => setFeed(e.target.value)} /></div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {res && (
        <>
          <div className="card">
            <div className="card-title">2D 공구 중심 경로 (X-C 평면)</div>
            <svg className="svg-box" viewBox="0 0 260 165">
              <circle cx="130" cy="82" r={res.circumRadius * scale} fill="none" stroke="#334155" strokeDasharray="3 3" />
              <polygon
                points={res.vertices.map((v) => `${130 + v.rawX * scale},${82 - v.rawY * scale}`).join(' ')}
                fill="rgba(56,189,248,0.12)"
                stroke="#f59e0b"
                strokeWidth="2.2"
              />
              {res.vertices.map((v, idx) => (
                <circle key={idx} cx={130 + v.rawX * scale} cy={82 - v.rawY * scale} r="3.5" fill="#22c55e" />
              ))}
            </svg>
            <div className="result-grid">
              <div className="stat-box"><div className="stat-label">도면 외접 반경</div><div className="stat-value">{res.circumRadius} mm</div></div>
              <div className="stat-box"><div className="stat-label">공구 중심 반경</div><div className="stat-value">{res.effectiveRadius} mm</div></div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>FANUC G12.1 NC 프로그램</span>
              <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(res.gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                <Copy size={14} /> {copied ? '복사됨!' : '코드 복사'}
              </button>
            </div>
            <div className="gcode-box">{res.gcode}</div>
          </div>
        </>
      )}
    </div>
  );
};
