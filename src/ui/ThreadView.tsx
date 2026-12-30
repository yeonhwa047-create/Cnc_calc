import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { calculateThread, THREAD_PRESETS } from '../engine/thread';
import { round } from '../engine/noseR';

export const ThreadView: React.FC = () => {
  const [presetIdx, setPresetIdx] = useState<string>('custom');
  const [type, setType] = useState<'EXTERNAL' | 'INTERNAL'>('EXTERNAL');
  const [majorDia, setMajorDia] = useState('12');
  const [pitchUnit, setPitchUnit] = useState<'MM' | 'TPI'>('MM');
  const [pitchInput, setPitchInput] = useState('1.0');
  const [angle, setAngle] = useState<60 | 55>(60);
  const [taper, setTaper] = useState(false);
  const [cycle, setCycle] = useState<'G76' | 'G92'>('G76');
  const [zStart, setZStart] = useState('5');
  const [zEnd, setZEnd] = useState('-20');
  const [firstCut, setFirstCut] = useState('0.25');
  const [copied, setCopied] = useState(false);

  const handlePresetChange = (val: string) => {
    setPresetIdx(val);
    if (val === 'custom') return;
    const spec = THREAD_PRESETS[Number(val)];
    if (!spec) return;
    setMajorDia(String(spec.majorDia));
    setPitchUnit('MM');
    setPitchInput(String(spec.pitch));
    setAngle(spec.angle);
    setTaper(Boolean(spec.taper));
  };

  const handlePitchUnitSwitch = (nextUnit: 'MM' | 'TPI') => {
    if (nextUnit === pitchUnit) return;
    const v = parseFloat(pitchInput);
    if (Number.isFinite(v) && v > 0) {
      setPitchInput(String(round(25.4 / v, nextUnit === 'MM' ? 3 : 2)));
    }
    setPitchUnit(nextUnit);
  };

  const dVal = parseFloat(majorDia);
  const pRaw = parseFloat(pitchInput);
  const pitchMm =
    Number.isFinite(pRaw) && pRaw > 0
      ? pitchUnit === 'MM'
        ? pRaw
        : round(25.4 / pRaw, 3)
      : NaN;

  const zStartVal = parseFloat(zStart);
  const zEndVal = parseFloat(zEnd);
  const firstCutVal = parseFloat(firstCut);

  let res = null;
  let error = '';
  if (Number.isFinite(dVal) && dVal > 0 && Number.isFinite(pitchMm) && pitchMm > 0) {
    try {
      res = calculateThread({
        type,
        majorDia: dVal,
        pitch: pitchMm,
        angle,
        zStart: Number.isFinite(zStartVal) ? zStartVal : 5,
        zEnd: Number.isFinite(zEndVal) ? zEndVal : -20,
        cycle,
        taper,
        firstCut: Number.isFinite(firstCutVal) && firstCutVal > 0 ? firstCutVal : 0.25,
      });
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : '계산 오류';
    }
  } else {
    error = '호칭경(D)과 피치(P)를 입력하면 실시간으로 계산됩니다.';
  }

  return (
    <div className="page-pad">
      <div className="taper-tab-wrap">
        <div className="tab-row-2">
          <button className={`metal-tab ${type === 'EXTERNAL' ? 'active' : ''}`} onClick={() => setType('EXTERNAL')}>수나사 (외경)</button>
          <button className={`metal-tab ${type === 'INTERNAL' ? 'active' : ''}`} onClick={() => setType('INTERNAL')}>암나사 (내경)</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>나사 치수 직접 입력 / 규격 불러오기</span>
        </div>

        <div className="field" style={{ marginBottom: 10 }}>
          <label>표준 규격 불러오기 (선택 후 아래 수치 자유 수정 가능)</label>
          <select value={presetIdx} onChange={(e) => handlePresetChange(e.target.value)}>
            <option value="custom">직접 입력 (가는나사 · 특수 피치)</option>
            {THREAD_PRESETS.map((p, i) => (
              <option key={p.label} value={String(i)}>{p.label}</option>
            ))}
          </select>
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="field">
            <label>호칭경 D (mm)</label>
            <input
              type="text"
              inputMode="none"
              placeholder="예: 12"
              value={majorDia}
              onChange={(e) => { setMajorDia(e.target.value); setPresetIdx('custom'); }}
            />
          </div>

          <div className="field">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{pitchUnit === 'MM' ? '피치 P (mm)' : '인치 산수 (TPI)'}</span>
              <span style={{ display: 'inline-flex', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => handlePitchUnitSwitch('MM')}
                  style={{
                    border: 'none',
                    borderRadius: 4,
                    padding: '1px 6px',
                    fontSize: 10,
                    fontWeight: 800,
                    cursor: 'pointer',
                    background: pitchUnit === 'MM' ? '#38bdf8' : '#273140',
                    color: pitchUnit === 'MM' ? '#090d16' : '#94a3b8',
                  }}
                >
                  mm
                </button>
                <button
                  type="button"
                  onClick={() => handlePitchUnitSwitch('TPI')}
                  style={{
                    border: 'none',
                    borderRadius: 4,
                    padding: '1px 6px',
                    fontSize: 10,
                    fontWeight: 800,
                    cursor: 'pointer',
                    background: pitchUnit === 'TPI' ? '#38bdf8' : '#273140',
                    color: pitchUnit === 'TPI' ? '#090d16' : '#94a3b8',
                  }}
                >
                  산수
                </button>
              </span>
            </label>
            <input
              type="text"
              inputMode="none"
              placeholder={pitchUnit === 'MM' ? '예: 1.0' : '예: 14'}
              value={pitchInput}
              onChange={(e) => { setPitchInput(e.target.value); setPresetIdx('custom'); }}
            />
          </div>

          <div className="field">
            <label>나사산 각도</label>
            <select value={angle} onChange={(e) => { setAngle(Number(e.target.value) as 60 | 55); setPresetIdx('custom'); }}>
              <option value={60}>60° (M / UNC / NPT)</option>
              <option value={55}>55° (PT / PF / W)</option>
            </select>
          </div>

          <div className="field">
            <label>나사 형태</label>
            <select value={taper ? 'TAPER' : 'STRAIGHT'} onChange={(e) => { setTaper(e.target.value === 'TAPER'); setPresetIdx('custom'); }}>
              <option value="STRAIGHT">평행 나사</option>
              <option value="TAPER">테이퍼 나사 (1/16)</option>
            </select>
          </div>

          <div className="field">
            <label>나사 시작 Z</label>
            <input type="text" inputMode="none" value={zStart} onChange={(e) => setZStart(e.target.value)} />
          </div>

          <div className="field">
            <label>나사 끝 Z</label>
            <input type="text" inputMode="none" value={zEnd} onChange={(e) => setZEnd(e.target.value)} />
          </div>

          <div className="field">
            <label>사이클</label>
            <select value={cycle} onChange={(e) => setCycle(e.target.value as 'G76' | 'G92')}>
              <option value="G76">FANUC G76 (복합)</option>
              <option value="G92">FANUC G92 (단일)</option>
            </select>
          </div>

          <div className="field">
            <label>1회 절입량 (mm)</label>
            <input type="text" inputMode="none" value={firstCut} onChange={(e) => setFirstCut(e.target.value)} />
          </div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {res && (
        <>
          <div className="card">
            <div className="card-title">
              <span>계산 결과 (D{dVal} × P{pitchMm} / {angle}°)</span>
            </div>
            <div className="result-grid">
              <div className="stat-box"><div className="stat-label">외경 (Major Ø)</div><div className="stat-value">{dVal} mm</div></div>
              <div className="stat-box"><div className="stat-label">골지름 (Minor Ø)</div><div className="stat-value">{res.minorDia} mm</div></div>
              <div className="stat-box"><div className="stat-label">나사산 높이 (편측 h)</div><div className="stat-value">{res.threadHeight} mm</div></div>
              <div className="stat-box"><div className="stat-label">암나사 권장 하공경</div><div className="stat-value">Ø {res.tapDrillDia}</div></div>
              {taper && (
                <div className="stat-box" style={{ gridColumn: '1 / -1' }}>
                  <div className="stat-label">1/16 테이퍼 R 값 (반경)</div>
                  <div className="stat-value" style={{ color: '#facc15' }}>R {res.taperR.toFixed(3)}</div>
                </div>
              )}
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
        </>
      )}
    </div>
  );
};
