import React, { useState } from 'react';
import { calculateCutting, MATERIAL_PRESETS, DRILL_MAKER_PRESETS } from '../engine/cutting';
import { round } from '../engine/noseR';

export const CuttingView: React.FC = () => {
  const [subTab, setSubTab] = useState<'BASIC' | 'COMPARE' | 'MAKER'>('BASIC');
  const [mode, setMode] = useState<'TURNING' | 'DRILL' | 'MILLING'>('TURNING');
  const [matId, setMatId] = useState('s45c');
  const [dia, setDia] = useState('50');
  const [vc, setVc] = useState('180');
  const [feed, setFeed] = useState('0.12');
  const [flutes, setFlutes] = useState('4');
  const [noseR, setNoseR] = useState('0.4');

  const [matA, setMatA] = useState('s45c');
  const [matB, setMatB] = useState('sus304');

  const [makerId, setMakerId] = useState(DRILL_MAKER_PRESETS[0].id);
  const [drillDia, setDrillDia] = useState('12');
  const [isoGrp, setIsoGrp] = useState<'P' | 'M' | 'N'>('P');

  const preset = MATERIAL_PRESETS.find((m) => m.id === matId) || MATERIAL_PRESETS[0];
  const mA = MATERIAL_PRESETS.find((m) => m.id === matA) || MATERIAL_PRESETS[0];
  const mB = MATERIAL_PRESETS.find((m) => m.id === matB) || MATERIAL_PRESETS[2];
  const maker = DRILL_MAKER_PRESETS.find((d) => d.id === makerId) || DRILL_MAKER_PRESETS[0];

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

  const makerVc = isoGrp === 'P' ? maker.vcP : isoGrp === 'M' ? maker.vcM : maker.vcN;
  const dVal = Math.max(1, parseFloat(drillDia) || 10);
  const makerRpm = Math.round((1000 * makerVc) / (Math.PI * dVal));
  const makerFeedRev = round(dVal * maker.feedFactor, 3);
  const makerFeedMin = round(makerRpm * makerFeedRev, 1);

  return (
    <div className="page-pad">
      <div className="taper-tab-wrap">
        <div className="tab-row-3">
          <button className={`metal-tab ${subTab === 'BASIC' ? 'active' : ''}`} onClick={() => setSubTab('BASIC')}>기본 절삭</button>
          <button className={`metal-tab ${subTab === 'COMPARE' ? 'active' : ''}`} onClick={() => setSubTab('COMPARE')}>재료 비교</button>
          <button className={`metal-tab ${subTab === 'MAKER' ? 'active' : ''}`} onClick={() => setSubTab('MAKER')}>메이커 드릴</button>
        </div>
      </div>

      {subTab === 'BASIC' && (
        <>
          <div className="card">
            <div className="segmented">
              <button className={mode === 'TURNING' ? 'active' : ''} onClick={() => setMode('TURNING')}>선삭</button>
              <button className={mode === 'DRILL' ? 'active' : ''} onClick={() => setMode('DRILL')}>드릴</button>
              <button className={mode === 'MILLING' ? 'active' : ''} onClick={() => setMode('MILLING')}>밀링</button>
            </div>
            <div className="field" style={{ marginBottom: 10 }}>
              <label>피삭재 (ISO {preset.isoGroup} / 변형위험: {preset.deformationRisk})</label>
              <select value={matId} onChange={(e) => handleMaterialChange(e.target.value)}>
                {MATERIAL_PRESETS.map((m) => <option key={m.id} value={m.id}>{m.name} (Vc {m.vcTurning})</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="field"><label>직경 D (mm)</label><input type="number" inputMode="decimal" value={dia} onChange={(e) => setDia(e.target.value)} /></div>
              <div className="field"><label>절삭속도 Vc</label><input type="number" inputMode="decimal" value={vc} onChange={(e) => setVc(e.target.value)} /></div>
              <div className="field"><label>{mode === 'MILLING' ? '날당 이송 fz' : '회전당 이송 f'}</label><input type="number" inputMode="decimal" step="0.01" value={feed} onChange={(e) => setFeed(e.target.value)} /></div>
              {mode === 'TURNING' ? (
                <div className="field"><label>노즈 R</label><input type="number" inputMode="decimal" step="0.2" value={noseR} onChange={(e) => setNoseR(e.target.value)} /></div>
              ) : mode === 'MILLING' ? (
                <div className="field"><label>날수 Z</label><input type="number" inputMode="decimal" value={flutes} onChange={(e) => setFlutes(e.target.value)} /></div>
              ) : null}
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}
          {res && (
            <div className="card">
              <div className="result-grid">
                <div className="stat-box"><div className="stat-label">주축 회전수 (RPM)</div><div className="stat-value">S {res.rpm}</div></div>
                <div className="stat-box"><div className="stat-label">분당 이송 (Vf)</div><div className="stat-value">{res.feedPerMin} mm/min</div></div>
                {res.ra !== undefined && (
                  <>
                    <div className="stat-box"><div className="stat-label">이론 조도 Ra</div><div className="stat-value">{res.ra} μm</div></div>
                    <div className="stat-box"><div className="stat-label">최대 조도 Rz</div><div className="stat-value">{res.rz} μm</div></div>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {subTab === 'COMPARE' && (
        <div className="card">
          <div className="card-title">이종 재료 물성 · 변형 위험 지수 비교</div>
          <div className="grid-2" style={{ marginBottom: 12 }}>
            <div className="field"><label>소재 A</label><select value={matA} onChange={(e) => setMatA(e.target.value)}>{MATERIAL_PRESETS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
            <div className="field"><label>소재 B</label><select value={matB} onChange={(e) => setMatB(e.target.value)}>{MATERIAL_PRESETS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          </div>
          {[mA, mB].map((m, idx) => (
            <div key={idx} className="stat-box" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>{idx === 0 ? 'A' : 'B'}: {m.name}</span>
                <span style={{ color: m.deformationIndex > 70 ? '#f43f5e' : m.deformationIndex > 40 ? '#f59e0b' : '#34d399' }}>
                  변형 위험 {m.deformationIndex}점
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${m.deformationIndex}%`, background: m.deformationIndex > 70 ? '#f43f5e' : m.deformationIndex > 40 ? '#f59e0b' : '#34d399' }} />
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
                Vc: {m.vcTurning} · 인장강도: {m.tensileMPa}MPa · 열전도율: {m.thermalCond}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'MAKER' && (
        <div className="card">
          <div className="card-title">메이커별 초경 드릴링 조건</div>
          <div className="grid-2" style={{ marginBottom: 12 }}>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>메이커 / 시리즈</label>
              <select value={makerId} onChange={(e) => setMakerId(e.target.value)}>
                {DRILL_MAKER_PRESETS.map((d) => <option key={d.id} value={d.id}>[{d.maker}] {d.series} ({d.coating})</option>)}
              </select>
            </div>
            <div className="field"><label>드릴 Ø (mm)</label><input type="number" inputMode="decimal" step="0.5" value={drillDia} onChange={(e) => setDrillDia(e.target.value)} /></div>
            <div className="field">
              <label>ISO 피삭재</label>
              <select value={isoGrp} onChange={(e) => setIsoGrp(e.target.value as 'P' | 'M' | 'N')}>
                <option value="P">P (탄소강/합금강)</option>
                <option value="M">M (스테인리스)</option>
                <option value="N">N (알루미늄/비철)</option>
              </select>
            </div>
          </div>
          <div className="result-grid">
            <div className="stat-box"><div className="stat-label">권장 Vc</div><div className="stat-value">{makerVc} m/min</div></div>
            <div className="stat-box"><div className="stat-label">회전수 RPM</div><div className="stat-value">S {makerRpm}</div></div>
            <div className="stat-box"><div className="stat-label">회전당 이송 f</div><div className="stat-value">F {makerFeedRev}</div></div>
            <div className="stat-box"><div className="stat-label">분당 이송 Vf</div><div className="stat-value">{makerFeedMin} mm/min</div></div>
          </div>
        </div>
      )}
    </div>
  );
};
