import React, { useState } from 'react';
import { ChevronUp, RotateCcw, Calculator, Copy } from 'lucide-react';
import { calculateMultiRoundType } from '../engine/multiRound';

interface RoundTypeMeta {
  id: number;
  name: string;
  desc: string;
  svgPath: string;
}

const ROUND_TYPES: RoundTypeMeta[] = [
  { id: 1, name: '구형 볼 (양코너 R)', desc: 'Main R + 좌/우 Corner R', svgPath: 'M55,28 Q90,10 125,28 L125,82 Q90,100 55,82 Z' },
  { id: 2, name: '축 일체형 볼', desc: 'D1 축 + Main R 볼 + Corner R1', svgPath: 'M25,44 L52,44 Q62,44 66,30 Q90,12 114,30 Q118,44 128,44 L152,44 L152,66 L128,66 Q118,66 114,80 Q90,98 66,80 Q62,66 52,66 L25,66 Z' },
  { id: 3, name: '단부 돔 라운드', desc: '외경 D + Corner R + Main R', svgPath: 'M36,24 L105,24 Q138,32 142,55 Q138,78 105,86 L36,86 Z' },
  { id: 4, name: '볼 엔드 샤프트', desc: '축 D + Corner R + 구형 Main R', svgPath: 'M22,40 L84,40 Q94,40 98,28 Q126,14 146,36 Q154,55 146,74 Q126,96 98,82 Q94,70 84,70 L22,70 Z' },
  { id: 5, name: '볼록 단차 라운드', desc: 'D1→D2 + R1 + Main R + R2', svgPath: 'M32,20 L74,20 Q108,24 122,46 L148,46 L148,64 L122,64 Q108,86 74,90 L32,90 Z' },
  { id: 6, name: '플랜지 단차 라운드', desc: '플랜지 D2 + 오목/볼록 연속 R', svgPath: 'M42,14 L64,14 L64,28 Q100,30 116,46 L146,46 L146,64 L116,64 Q100,80 64,82 L64,96 L42,96 Z' },
  { id: 7, name: '경사 돔 라운드', desc: 'D1→D2 경사 + Main R + R1/R2', svgPath: 'M36,22 L84,22 Q116,28 134,42 L134,68 Q116,82 84,88 L36,88 Z' },
  { id: 8, name: '플랜지 돔 라운드', desc: '플랜지 + D1→D2 돔 R', svgPath: 'M38,14 L64,14 L64,28 Q106,32 132,46 L132,64 Q106,78 64,82 L64,96 L38,96 Z' },
  { id: 9, name: '오목 단차 라운드', desc: 'D1→D2 오목 Main R + R1/R2', svgPath: 'M32,22 L84,22 Q98,42 134,44 L134,66 Q98,68 84,88 L32,88 Z' },
  { id: 10, name: '오목 R 홈 (풀리형)', desc: 'D1/D2 + 중앙 오목 Main R', svgPath: 'M32,24 L60,24 Q90,46 120,24 L148,24 L148,86 L120,86 Q90,64 60,86 L32,86 Z' },
];

export const RoundView: React.FC = () => {
  const [page, setPage] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<RoundTypeMeta | null>(null);

  const [d1, setD1] = useState('20');
  const [d2, setD2] = useState('50');
  const [mainR, setMainR] = useState('15');
  const [r1, setR1] = useState('3');
  const [r2, setR2] = useState('3');
  const [lenL, setLenL] = useState('25');
  const [noseR, setNoseR] = useState('0.4');
  const [calculated, setCalculated] = useState(false);
  const [copied, setCopied] = useState(false);

  const visibleTypes = page === 1 ? ROUND_TYPES.slice(0, 10) : ROUND_TYPES.slice(4, 10);

  let res = null;
  let error = '';
  if (selected && calculated) {
    try {
      res = calculateMultiRoundType({
        typeId: selected.id,
        d1: parseFloat(d1) || 20,
        d2: parseFloat(d2) || 50,
        mainR: parseFloat(mainR) || 10,
        cornerR1: parseFloat(r1) || 0,
        cornerR2: parseFloat(r2) || 0,
        lengthL: parseFloat(lenL) || 20,
        noseR: parseFloat(noseR) || 0.4,
      });
    } catch (e: unknown) {
      error = e instanceof Error ? e.message : '계산 오류';
    }
  }

  return (
    <div className="page-pad">
      {!selected ? (
        <>
          {/* 상단 형상 선택 바 (사진 19904.jpg 동일) */}
          <div className="round-top-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontWeight: 800, fontSize: 14 }}>형상 선택</span>
              <button className="next-page-pill" onClick={() => setPage(page === 1 ? 2 : 1)}>
                {page === 1 ? '다음 페이지 >>' : '<< 이전 페이지'}
              </button>
              <span style={{ color: '#34d399', fontWeight: 800, fontSize: 13 }}>{page} / 2</span>
            </div>
          </div>

          {/* TYPE 1~10 그리드 (모든 타입 무료 오픈) */}
          <div className="shape-grid">
            {visibleTypes.map((t) => (
              <div
                key={t.id}
                className="round-type-card"
                onClick={() => { setSelected(t); setCalculated(false); }}
              >
                <div className="round-card-head">
                  <span className="type-tag">TYPE {t.id}</span>
                  <span className="free-tag">OPEN FREE</span>
                </div>
                <div className="blueprint-white">
                  <svg viewBox="0 0 180 110" style={{ width: '100%', height: '100%' }}>
                    <defs>
                      <linearGradient id={`rtGrad${t.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#334155" />
                        <stop offset="42%" stopColor="#cbd5e1" />
                        <stop offset="100%" stopColor="#1e293b" />
                      </linearGradient>
                    </defs>
                    <path d={t.svgPath} fill={`url(#rtGrad${t.id})`} stroke="#0f172a" strokeWidth="1.5" />
                    <line x1="12" y1="55" x2="168" y2="55" stroke="#64748b" strokeWidth="0.8" strokeDasharray="4 2" />
                    <text x="68" y="13" fill="#0f172a" fontSize="9.5" fontWeight="800">Main R</text>
                    <text x="10" y="104" fill="#334155" fontSize="9" fontWeight="700">{t.name}</text>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="calc-panel">
            <div className="pill-action-row">
              <button className="pill-btn" onClick={() => setSelected(null)}>
                <ChevronUp size={15} /> 선택하기
              </button>
              <button className="pill-btn pill-btn-reset" onClick={() => { setD1(''); setD2(''); setMainR(''); setR1(''); setR2(''); setLenL(''); setCalculated(false); }}>
                <RotateCcw size={14} /> 초기화
              </button>
              <button className="pill-btn pill-btn-calc" onClick={() => setCalculated(true)}>
                <Calculator size={14} /> 계산하기
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ color: '#c084fc', fontWeight: 900, fontSize: 15 }}>TYPE {selected.id} · {selected.name}</span>
              <button className="ex-btn" onClick={() => { setD1('20'); setD2('50'); setMainR('15'); setR1('3'); setR2('3'); setLenL('25'); setNoseR('0.4'); setCalculated(true); }}>
                예제
              </button>
            </div>

            <div className="grid-2">
              <div className="ul-field"><span>D1 (소경)</span><input type="number" value={d1} onChange={(e) => setD1(e.target.value)} /></div>
              <div className="ul-field"><span>D2 (대경)</span><input type="number" value={d2} onChange={(e) => setD2(e.target.value)} /></div>
              <div className="ul-field"><span>Main R</span><input type="number" value={mainR} onChange={(e) => setMainR(e.target.value)} /></div>
              <div className="ul-field"><span>길이 L</span><input type="number" value={lenL} onChange={(e) => setLenL(e.target.value)} /></div>
              <div className="ul-field"><span>Corner R1</span><input type="number" value={r1} onChange={(e) => setR1(e.target.value)} /></div>
              <div className="ul-field"><span>Corner R2</span><input type="number" value={r2} onChange={(e) => setR2(e.target.value)} /></div>
              <div className="ul-field" style={{ gridColumn: '1 / -1' }}><span>공구 NOSE R</span><input type="number" step="0.2" value={noseR} onChange={(e) => setNoseR(e.target.value)} /></div>
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}

          {res && (
            <div className="card">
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

          <div className="card" style={{ padding: 8 }}>
            <div className="blueprint-white" style={{ borderRadius: 10, height: 150 }}>
              <svg viewBox="0 0 180 110" style={{ width: '100%', height: '100%' }}>
                <path d={selected.svgPath} fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="12" y1="55" x2="168" y2="55" stroke="#475569" strokeDasharray="4 2" />
                <text x="68" y="14" fill="#0f172a" fontSize="10" fontWeight="800">Main R{mainR || '?'}</text>
                <text x="12" y="102" fill="#0f172a" fontSize="9.5" fontWeight="700">{selected.desc}</text>
              </svg>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
