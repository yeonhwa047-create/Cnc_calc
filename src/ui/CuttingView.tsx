import React, { useState } from 'react';
import { calculateCutting, MATERIAL_PRESETS } from '../engine/cutting';

export const CuttingView: React.FC = () => {
  const [mode, setMode] = useState<'TURNING' | 'DRILL' | 'MILLING'>('TURNING');
  const [matId, setMatId] = useState('s45c');
  const [dia, setDia] = useState('50');
  const [vc, setVc] = useState('180');
  const [feed, setFeed] = useState('0.12');
  const [flutes, setFlutes] = useState('4');
  const [noseR, setNoseR] = useState('0.4');

  const preset = MATERIAL_PRESETS.find((m) => m.id === matId) || MATERIAL_PRESETS[0];

  const handleMaterialChange = (id: string) => {
    setMatId(id);
    const m = MATERIAL_PRESETS.find((x) => x.id === id);
    if (m) {
      setVc(String(mode === 'DRILL' ? m.vcDrill : m.vcTurning));
      setFeed(String(m.feedFinish));
    }
  };

  let res = null;
  let error = '';
  try {
    res = calculateCutting({
      mode,
      diameter: parseFloat(dia),
      vc: parseFloat(vc),
      feed: parseFloat(feed),
      flutes: parseInt(flutes, 10) || 4,
      noseRadius: parseFloat(noseR) || 0.4,
    });
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : '계산 오류';
  }

  return (
    <div>
      <div className="card">
        <div className="card-title">재료 · 절삭조건 계산기</div>
        <div className="segmented">
          <button className={mode === 'TURNING' ? 'active' : ''} onClick={() => setMode('TURNING')}>선삭</button>
          <button className={mode === 'DRILL' ? 'active' : ''} onClick={() => setMode('DRILL')}>드릴</button>
          <button className={mode === 'MILLING' ? 'active' : ''} onClick={() => setMode('MILLING')}>밀링</button>
        </div>

        <div className="field" style={{ marginBottom: 10 }}>
          <label>피삭재 프리셋 (ISO {preset.isoGroup} / 변형위험: {preset.deformationRisk})</label>
          <select value={matId} onChange={(e) => handleMaterialChange(e.target.value)}>
            {MATERIAL_PRESETS.map((m) => (
              <option key={m.id} value={m.id}>{m.name} (Vc {m.vcTurning})</option>
            ))}
          </select>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>💡 {preset.note}</span>
        </div>

        <div className="grid-2">
          <div className="field"><label>{mode === 'TURNING' ? '가공 직경 D (mm)' : '공구 직경 D (mm)'}</label><input type="number" value={dia} onChange={(e) => setDia(e.target.value)} /></div>
          <div className="field"><label>절삭속도 Vc (m/min)</label><input type="number" value={vc} onChange={(e) => setVc(e.target.value)} /></div>
          <div className="field"><label>{mode === 'MILLING' ? '날당 이송 fz (mm/t)' : '회전당 이송 f (mm/rev)'}</label><input type="number" step="0.01" value={feed} onChange={(e) => setFeed(e.target.value)} /></div>
          {mode === 'TURNING' ? (
            <div className="field"><label>노즈 R (이론 조도용)</label><input type="number" step="0.2" value={noseR} onChange={(e) => setNoseR(e.target.value)} /></div>
          ) : mode === 'MILLING' ? (
            <div className="field"><label>엔드밀 날수 (Z)</label><input type="number" value={flutes} onChange={(e) => setFlutes(e.target.value)} /></div>
          ) : null}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {res && (
        <div className="card">
          <div className="card-title">산출 결과</div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">주축 회전수 (RPM)</div><div className="stat-value">S {res.rpm}</div></div>
            <div className="stat-box"><div className="stat-label">분당 이송속도 (Vf)</div><div className="stat-value">{res.feedPerMin} mm/min</div></div>
            {res.ra !== undefined && (
              <>
                <div className="stat-box"><div className="stat-label">이론 표면조도 Ra</div><div className="stat-value">{res.ra} μm</div></div>
                <div className="stat-box"><div className="stat-label">이론 최대조도 Rz</div><div className="stat-value">{res.rz} μm</div></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
