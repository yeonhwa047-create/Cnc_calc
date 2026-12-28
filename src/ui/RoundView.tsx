import React, { useEffect, useState } from 'react';
import { RotateCcw, Calculator, Copy, Search, ChevronDown, ChevronUp, ArrowLeft, ArrowRight } from 'lucide-react';
import { calculateMultiRoundType } from '../engine/multiRound';
import { round } from '../engine/noseR';

interface RoundTypeMeta {
  id: number;
  name: string;
  internal: boolean;
  hasRoughPanels: boolean;
  img: string;
}

const ROUND_TYPES: RoundTypeMeta[] = [
  { id: 1, name: '외경 구형 볼', internal: false, hasRoughPanels: true, img: './assets/round/type_1.png' },
  { id: 2, name: '축 일체형 볼', internal: false, hasRoughPanels: true, img: './assets/round/type_2.png' },
  { id: 3, name: '단부 돔 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_3.png' },
  { id: 4, name: '볼 엔드 샤프트', internal: false, hasRoughPanels: false, img: './assets/round/type_4.png' },
  { id: 5, name: '볼록 단차 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_5.png' },
  { id: 6, name: '플랜지 단차 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_6.png' },
  { id: 7, name: '경사 돔 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_7.png' },
  { id: 8, name: '플랜지 돔 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_8.png' },
  { id: 9, name: '오목 단차 라운드', internal: false, hasRoughPanels: false, img: './assets/round/type_9.png' },
  { id: 10, name: '오목 R 홈 (풀리)', internal: false, hasRoughPanels: true, img: './assets/round/type_10.png' },
  { id: 11, name: '내경 구형 포켓', internal: true, hasRoughPanels: false, img: './assets/round/type_11.png' },
  { id: 12, name: '내경 벨마우스 (오목)', internal: true, hasRoughPanels: false, img: './assets/round/type_12.png' },
  { id: 13, name: '내경 플레어 (볼록)', internal: true, hasRoughPanels: false, img: './assets/round/type_13.png' },
  { id: 14, name: '내경 폐쇄 플레어', internal: true, hasRoughPanels: false, img: './assets/round/type_14.png' },
  { id: 15, name: '내경 구형 홈', internal: true, hasRoughPanels: true, img: './assets/round/type_15.png' },
];

export const RoundView: React.FC<{ onRegisterBack?: (handler: (() => boolean) | null) => void }> = ({ onRegisterBack }) => {
  const [page, setPage] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<RoundTypeMeta | null>(null);
  const [zoomImg, setZoomImg] = useState(false);
  const [showShapeNote, setShowShapeNote] = useState(false);

  // 메인 입력
  const [d1, setD1] = useState('20');
  const [d2, setD2] = useState('50');
  const [lenL, setLenL] = useState('30');
  const [mainR, setMainR] = useState('25');
  const [cornerR1, setCornerR1] = useState('2');
  const [cornerR2, setCornerR2] = useState('2');
  const [noseR, setNoseR] = useState('0.4');
  const [zStart, setZStart] = useState('0');
  const [roughMode, setRoughMode] = useState<'Fin' | 'Rgh'>('Fin');

  // 전면부 황삭 (TYPE 1/2/10/15)
  const [frontOpen, setFrontOpen] = useState(true);
  const [frontNose, setFrontNose] = useState('0.8');
  const [frontZAbs, setFrontZAbs] = useState('12');
  const [frontResult, setFrontResult] = useState('');

  // 후면부 계단식 황삭
  const [backOpen, setBackOpen] = useState(true);
  const [insertT, setInsertT] = useState('3');
  const [backNose, setBackNose] = useState('0.4');
  const [stepZ, setStepZ] = useState('2');
  const [stepIdx, setStepIdx] = useState(1);
  const [allCoordOpen, setAllCoordOpen] = useState(false);
  const [zCutStep, setZCutStep] = useState('1.5');
  const [stepCoords, setStepCoords] = useState<string>('');

  const [calculated, setCalculated] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!onRegisterBack) return;
    onRegisterBack(() => {
      if (zoomImg) {
        setZoomImg(false);
        return true;
      }
      if (selected) {
        setSelected(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBack(null);
  }, [zoomImg, selected, onRegisterBack]);

  const visibleTypes = page === 1 ? ROUND_TYPES.slice(0, 10) : ROUND_TYPES.slice(10, 15);

  const calcFrontRough = () => {
    const r = Math.max(1, parseFloat(mainR) || 15);
    const zVal = Math.abs(parseFloat(frontZAbs) || 0);
    const rn = parseFloat(frontNose) || 0.4;
    const xAtZ = round(2 * Math.sqrt(Math.max(0, (r + rn) ** 2 - Math.max(0, r - zVal) ** 2)), 3);
    setFrontResult(`Z -${zVal.toFixed(3)} 위치 전면부 보정 X = Ø ${xAtZ}`);
  };

  const genBackStepCoords = () => {
    const r = Math.max(1, parseFloat(mainR) || 15);
    const l = Math.max(2, parseFloat(lenL) || 25);
    const dz = Math.max(0.2, parseFloat(zCutStep) || 1.5);
    const tW = parseFloat(insertT) || 3;
    const lines = [`(BACK STEP ROUGHING / INSERT T=${tW} / STEP Z=${dz})`];
    for (let z = l / 2; z <= l; z += dz) {
      const dist = z - l / 2;
      const xDia = round(2 * Math.sqrt(Math.max(0, r * r - dist * dist)), 3);
      lines.push(`G00 Z-${round(z + tW, 3).toFixed(3)} / G01 X${xDia.toFixed(3)}`);
    }
    setStepCoords(lines.join('\n'));
  };

  let res = null;
  let error = '';
  if (selected && calculated) {
    try {
      res = calculateMultiRoundType({
        typeId: selected.id,
        d1: parseFloat(d1) || 20,
        d2: parseFloat(d2) || 50,
        mainR: parseFloat(mainR) || 15,
        cornerR1: parseFloat(cornerR1) || 0,
        cornerR2: parseFloat(cornerR2) || 0,
        lengthL: parseFloat(lenL) || 30,
        noseR: parseFloat(noseR) || 0.4,
        zStart: parseFloat(zStart) || 0,
        allowance: roughMode === 'Rgh' ? 0.2 : 0,
      });
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : '계산 오류';
    }
  }

  // 후면부 스텝 미리보기 계산
  const rVal = Math.max(1, parseFloat(mainR) || 15);
  const sZ = Math.max(0.5, parseFloat(stepZ) || 2);
  const curBackZ = round(stepIdx * sZ, 3);
  const curBackX = round(2 * Math.sqrt(Math.max(0, rVal * rVal - Math.min(rVal, curBackZ) ** 2)), 3);

  return (
    <div className="page-pad">
      {!selected ? (
        <>
          <div className="round-top-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontWeight: 800, fontSize: 14 }}>형상 선택</span>
              <button className="next-page-pill" onClick={() => setPage(page === 1 ? 2 : 1)}>
                {page === 1 ? '다음 페이지 >>' : '<< 이전 페이지'}
              </button>
              <span style={{ color: '#34d399', fontWeight: 800, fontSize: 13 }}>{page} / 2</span>
            </div>
            <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 700 }}>
              {page === 1 ? '외경 (1~10)' : '내경 (11~15)'}
            </span>
          </div>

          <div className="shape-grid">
            {visibleTypes.map((t) => (
              <div
                key={t.id}
                className="round-type-card"
                onClick={() => { setSelected(t); setCalculated(false); setFrontResult(''); setStepCoords(''); }}
              >
                <div className="round-card-head">
                  <span className="type-tag">TYPE {t.id}</span>
                  <span className="free-tag">{t.internal ? '내경 FREE' : '외경 FREE'}</span>
                </div>
                <div className="blueprint-white">
                  <img src={t.img} alt={`TYPE ${t.id}`} className="blueprint-img" />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* 상세 계산 화면 (사진 19942.jpg / 19944.jpg / 19946.jpg 동일 구조) */
        <>
          <div className="round-detail-bar">
            <div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#38bdf8' }}>TYPE {selected.id}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>CNC ROUND CALC · {selected.name}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}><button className="ex-btn" onClick={() => { setD1('20'); setD2('50'); setLenL('30'); setMainR('25'); setCornerR1('2'); setCornerR2('2'); setNoseR('0.4'); setCalculated(true); }}>예제</button><button className="btn" onClick={() => setSelected(null)}>뒤로</button></div>
          </div>

          {/* 상단 대형 흰색 도면 카드 + 확대 버튼 */}
          <div className="round-hero-white">
            <img src={selected.img} alt={`TYPE ${selected.id}`} className="round-hero-img" />
            <button className="zoom-fab" onClick={() => setZoomImg(true)} title="도면 확대">
              <Search size={18} />
            </button>
          </div>

          <button className="shape-view-btn" onClick={() => setShowShapeNote(!showShapeNote)}>
            📐 형상 보기 {showShapeNote ? '닫기' : ''}
          </button>

          {showShapeNote && (
            <div className="card" style={{ fontSize: 12, color: '#cbd5e1' }}>
              • <b>TYPE {selected.id} ({selected.name})</b>: {selected.internal ? '내경 보링 바(Tip 2)' : '외경 선삭 공구(Tip 3)'} 기준 노즈 R 자동 보정이 적용됩니다.<br />
              • Z 좌표는 공작물 우측 단면(Z0) 기준으로 좌측 방향(-)으로 자동 계산됩니다.
            </div>
          )}

          {/* 다크 둥근 타일형 입력 그리드 (사진 19942.jpg / 19946.jpg 동일) */}
          <div className="round-tile-card">
            <div className="tile-grid-3">
              <div className="dark-tile">
                <label style={{ color: '#34d399' }}>{selected.id <= 4 ? 'D (외경)' : 'D2 (대경)'}</label>
                <input type="number" inputMode="decimal" value={d2} onChange={(e) => setD2(e.target.value)} />
              </div>
              <div className="dark-tile">
                <label style={{ color: '#34d399' }}>L (길이)</label>
                <input type="number" inputMode="decimal" value={lenL} onChange={(e) => setLenL(e.target.value)} />
              </div>
              <div className="dark-tile">
                <label style={{ color: '#38bdf8' }}>Main R</label>
                <input type="number" inputMode="decimal" value={mainR} onChange={(e) => setMainR(e.target.value)} />
              </div>
            </div>

            <div className="tile-grid-2">
              {selected.id >= 5 && (
                <div className="dark-tile">
                  <label style={{ color: '#38bdf8' }}>D1 (소경)</label>
                  <input type="number" inputMode="decimal" value={d1} onChange={(e) => setD1(e.target.value)} />
                </div>
              )}
              <div className="dark-tile">
                <label style={{ color: '#facc15' }}>{selected.id >= 5 ? 'Corner R(1)' : 'Corner R'}</label>
                <input type="number" inputMode="decimal" value={cornerR1} onChange={(e) => setCornerR1(e.target.value)} />
              </div>
              {selected.id >= 5 && (
                <div className="dark-tile">
                  <label style={{ color: '#facc15' }}>Corner R(2)</label>
                  <input type="number" inputMode="decimal" value={cornerR2} onChange={(e) => setCornerR2(e.target.value)} />
                </div>
              )}
              <div className="dark-tile">
                <label style={{ color: '#facc15' }}>노즈 R</label>
                <input type="number" inputMode="decimal" step="0.2" inputMode="decimal" value={noseR} onChange={(e) => setNoseR(e.target.value)} />
              </div>
            </div>

            {selected.hasRoughPanels && (
              <div className="tile-grid-2">
                <div className="dark-tile">
                  <label style={{ color: '#facc15' }}>Z 시작점</label>
                  <input type="number" inputMode="decimal" value={zStart} onChange={(e) => setZStart(e.target.value)} />
                </div>
                <div className="dark-tile">
                  <label style={{ color: '#facc15' }}>황삭 여유</label>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 }}>
                    <div className="rgh-fin-toggle">
                      <button className={roughMode === 'Fin' ? 'active' : ''} onClick={() => setRoughMode('Fin')}>Fin</button>
                      <button className={roughMode === 'Rgh' ? 'active' : ''} onClick={() => setRoughMode('Rgh')}>Rgh</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 전면부 황삭 / 후면부 계단식 황삭 (TYPE 1, 2, 10, 15 — 사진 19942/19944.jpg 동일) */}
          {selected.hasRoughPanels && (
            <>
              <div className="round-tile-card">
                <div className="card-title" style={{ marginBottom: frontOpen ? 10 : 0 }}>
                  <span style={{ color: '#38bdf8' }}>전면부 황삭</span>
                  <button className="btn" onClick={() => setFrontOpen(!frontOpen)}>
                    {frontOpen ? <>닫기 <ChevronUp size={13} /></> : <>열기 <ChevronDown size={13} /></>}
                  </button>
                </div>
                {frontOpen && (
                  <>
                    <div className="tile-grid-2">
                      <div className="dark-tile">
                        <label>노즈 R</label>
                        <input type="number" inputMode="decimal" step="0.2" value={frontNose} onChange={(e) => setFrontNose(e.target.value)} />
                      </div>
                      <div className="dark-tile">
                        <label style={{ color: '#fda4af' }}>Z가공거리 (Z-Abs)</label>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                          <span style={{ color: '#fda4af', fontWeight: 900 }}>-</span>
                          <input type="number" inputMode="decimal" value={frontZAbs} onChange={(e) => setFrontZAbs(e.target.value)} style={{ width: 70 }} />
                        </div>
                      </div>
                    </div>
                    <div className="range-box">
                      <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 6, fontWeight: 700 }}>가공범위</div>
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                        <span className="z-pill-blue">Z +{Number(zStart || 0).toFixed(3)}</span>
                        <span>▶</span>
                        <span className="z-pill-red">Z -{Math.abs(parseFloat(frontZAbs) || 0).toFixed(3)}</span>
                      </div>
                    </div>
                    <button className="blue-full-btn" onClick={calcFrontRough}>
                      <Calculator size={15} /> 전면부 계산
                    </button>
                    {frontResult && <div className="stat-box" style={{ marginTop: 8, textAlign: 'center', color: '#38bdf8', fontWeight: 800 }}>{frontResult}</div>}
                  </>
                )}
              </div>

              <div className="round-tile-card">
                <div className="card-title" style={{ marginBottom: backOpen ? 10 : 0 }}>
                  <span style={{ color: '#38bdf8' }}>후면부 계단식 황삭</span>
                  <button className="btn" onClick={() => setBackOpen(!backOpen)}>
                    {backOpen ? <>닫기 <ChevronUp size={13} /></> : <>열기 <ChevronDown size={13} /></>}
                  </button>
                </div>
                {backOpen && (
                  <>
                    <div className="tile-grid-2">
                      <div className="dark-tile"><label>INSERT T (두께)</label><input type="number" inputMode="decimal" value={insertT} onChange={(e) => setInsertT(e.target.value)} /></div>
                      <div className="dark-tile"><label>노즈 R</label><input type="number" inputMode="decimal" step="0.2" value={backNose} onChange={(e) => setBackNose(e.target.value)} /></div>
                    </div>
                    <div className="tile-grid-3">
                      <div className="dark-tile"><label style={{ color: '#38bdf8' }}>STEP-Z (증분)</label><input type="number" inputMode="decimal" value={stepZ} onChange={(e) => setStepZ(e.target.value)} /></div>
                      <div className="dark-tile"><label>X 결과 (X-Val)</label><div className="tile-val">{curBackX}</div></div>
                      <div className="dark-tile"><label style={{ color: '#fda4af' }}>Z-ABS (절대)</label><div className="tile-val" style={{ color: '#fda4af' }}>-{curBackZ}</div></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '8px 0' }}>
                      <button className="btn btn-primary" onClick={() => setStepIdx(Math.max(0, stepIdx - 1))}><ArrowLeft size={15} /></button>
                      <button className="btn btn-primary" onClick={() => setStepIdx(stepIdx + 1)}><ArrowRight size={15} /></button>
                    </div>

                    <div className="accordion-green">
                      <button className="accordion-head" onClick={() => setAllCoordOpen(!allCoordOpen)}>
                        <span>전체 좌표 생성</span>
                        {allCoordOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                      {allCoordOpen && (
                        <div style={{ marginTop: 10 }}>
                          <div className="tile-grid-2">
                            <div className="dark-tile"><label>Z 절입량</label><input type="number" inputMode="decimal" step="0.5" value={zCutStep} onChange={(e) => setZCutStep(e.target.value)} /></div>
                            <div className="dark-tile"><label>추천 절입량</label><div className="tile-val" style={{ color: '#34d399' }}>1.5</div></div>
                          </div>
                          <button className="green-full-btn" style={{ marginTop: 6 }} onClick={genBackStepCoords}>좌표 생성</button>
                          {stepCoords && <div className="gcode-box" style={{ marginTop: 8 }}>{stepCoords}</div>}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* 하단 대형 계산하기 + 초기화 버튼 (사진 19942/19946.jpg 동일) */}
          <div className="bottom-calc-bar">
            <button className="green-full-btn" style={{ flex: 2 }} onClick={() => setCalculated(true)}>
              <Calculator size={16} /> 계산하기
            </button>
            <button
              className="btn"
              style={{ flex: 1, padding: '13px 10px', fontSize: 14 }}
              onClick={() => { setD1(''); setD2(''); setLenL(''); setMainR(''); setCornerR1(''); setCornerR2(''); setCalculated(false); }}
            >
              <RotateCcw size={15} /> 초기화
            </button>
          </div>

          {error && <div className="error-box" style={{ marginTop: 10 }}>{error}</div>}

          {res && (
            <div className="card" style={{ marginTop: 10 }}>
              <div className="card-title">
                <span>정밀 보정 접점 (유효 Main R{res.effMainR})</span>
                <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(res.gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                  <Copy size={13} /> {copied ? '복사됨!' : 'G코드 복사'}
                </button>
              </div>
              <div className="result-grid" style={{ marginBottom: 10 }}>
                {res.points.map((p) => (
                  <div className="stat-box" key={p.label}>
                    <div className="stat-label">{p.label} ({p.mode})</div>
                    <div className="stat-value">X{p.pt.x} Z{p.pt.z}</div>
                  </div>
                ))}
              </div>
              <div className="gcode-box">{res.gcode}</div>
            </div>
          )}

          {zoomImg && (
            <div className="modal-backdrop" onClick={() => setZoomImg(false)}>
              <div className="modal-box" style={{ background: '#ffffff', padding: 12 }} onClick={(e) => e.stopPropagation()}>
                <img src={selected.img} alt={`TYPE ${selected.id}`} style={{ width: '100%', display: 'block', borderRadius: 8 }} />
                <button className="btn btn-primary" style={{ width: '100%', marginTop: 10 }} onClick={() => setZoomImg(false)}>닫기</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
