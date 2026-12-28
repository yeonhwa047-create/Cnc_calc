import React, { useEffect, useState } from 'react';
import { RotateCcw, Calculator, ChevronUp, Copy } from 'lucide-react';
import { BoundaryType, calculateTaper, calculateDoubleTaper } from '../engine/taper';
import { ToolTipNumber, UnitMode } from '../engine/types';
import { round } from '../engine/noseR';

type TaperCategory = 'OD' | 'ID' | 'GROOVE' | 'OD_DOUBLE' | 'ID_DOUBLE';
type DriveMode = 'COORDS' | 'ANGLE' | 'LEN_Z' | 'LEN_X';

interface ShapeDef {
  id: number;
  label: string;
  pts: string;
  t1: [number, number];
  t2: [number, number];
  t3?: [number, number];
  anglePos: [number, number];
  defaultTip: ToolTipNumber;
  startBoundary: BoundaryType;
  endBoundary: BoundaryType;
}

const SINGLE_OD_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '32,35 78,35 122,78 122,120', t1: [122, 78], t2: [78, 35], anglePos: [92, 72], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'CYL' },
  { id: 2, label: '형상 2', pts: '75,18 75,55 118,92 118,128', t1: [118, 92], t2: [75, 55], anglePos: [90, 86], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'FACE' },
  { id: 3, label: '형상 3', pts: '24,52 72,52 112,92 152,92', t1: [112, 92], t2: [72, 52], anglePos: [82, 84], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'CYL' },
  { id: 4, label: '형상 4', pts: '45,25 45,62 92,102 145,102', t1: [92, 102], t2: [45, 62], anglePos: [62, 95], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'FACE' },
  { id: 5, label: '형상 5', pts: '24,95 66,95 106,55 148,55', t1: [106, 55], t2: [66, 95], anglePos: [76, 65], defaultTip: 4, startBoundary: 'CYL', endBoundary: 'CYL' },
];

const SINGLE_ID_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '115,25 115,65 72,105 26,105', t1: [115, 65], t2: [72, 105], anglePos: [84, 76], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'CYL' },
  { id: 2, label: '형상 2', pts: '115,18 115,52 72,90 72,126', t1: [115, 52], t2: [72, 90], anglePos: [84, 64], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'FACE' },
  { id: 3, label: '형상 3', pts: '150,52 108,52 68,92 22,92', t1: [108, 52], t2: [68, 92], anglePos: [78, 64], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'CYL' },
  { id: 4, label: '형상 4', pts: '148,40 100,40 52,82 52,122', t1: [100, 40], t2: [52, 82], anglePos: [66, 52], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'FACE' },
  { id: 5, label: '형상 5', pts: '150,95 106,95 66,55 24,55', t1: [106, 95], t2: [66, 55], anglePos: [76, 86], defaultTip: 1, startBoundary: 'CYL', endBoundary: 'CYL' },
];

const GROOVE_SHAPES: ShapeDef[] = SINGLE_OD_SHAPES.slice(0, 4).map((s) => ({ ...s, defaultTip: 8 }));

const DOUBLE_OD_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '20,38 66,38 92,68 128,88 128,125', t1: [128, 88], t2: [92, 68], t3: [66, 38], anglePos: [92, 86], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'CYL' },
  { id: 2, label: '형상 2', pts: '72,16 72,48 98,74 134,92 134,126', t1: [134, 92], t2: [98, 74], t3: [72, 48], anglePos: [98, 90], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'FACE' },
  { id: 3, label: '형상 3', pts: '20,42 66,42 94,72 128,94 160,94', t1: [128, 94], t2: [94, 72], t3: [66, 42], anglePos: [94, 92], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'CYL' },
  { id: 4, label: '형상 4', pts: '58,22 58,64 88,88 122,106 160,106', t1: [122, 106], t2: [88, 88], t3: [58, 64], anglePos: [88, 104], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'FACE' },
];

const DOUBLE_ID_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '118,22 118,64 86,84 60,110 18,110', t1: [118, 64], t2: [86, 84], t3: [60, 110], anglePos: [86, 74], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'CYL' },
  { id: 2, label: '형상 2', pts: '118,16 118,48 88,68 62,92 62,126', t1: [118, 48], t2: [88, 68], t3: [62, 92], anglePos: [88, 58], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'FACE' },
  { id: 3, label: '형상 3', pts: '160,52 122,52 92,72 64,98 20,98', t1: [122, 52], t2: [92, 72], t3: [64, 98], anglePos: [92, 62], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'CYL' },
  { id: 4, label: '형상 4', pts: '160,44 120,44 90,64 62,88 62,124', t1: [120, 44], t2: [90, 64], t3: [62, 88], anglePos: [90, 54], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'FACE' },
];

const ToolIconSvg: React.FC<{ category: TaperCategory }> = ({ category }) => {
  if (category === 'ID' || category === 'ID_DOUBLE') {
    return (
      <g transform="translate(132, 95)">
        <rect x="14" y="6" width="22" height="14" rx="2" fill="#64748b" />
        <polygon points="0,4 16,6 16,20 4,18" fill="#d97706" stroke="#fbbf24" strokeWidth="1" />
        <circle cx="8" cy="11" r="2.2" fill="#0f172a" />
      </g>
    );
  }
  if (category === 'GROOVE') {
    return (
      <g transform="translate(148, 12)">
        <rect x="4" y="0" width="12" height="36" fill="#475569" stroke="#64748b" />
        <rect x="4" y="34" width="7" height="6" fill="#f59e0b" />
      </g>
    );
  }
  return (
    <g transform="translate(136, 10)">
      <rect x="8" y="0" width="14" height="16" fill="#94a3b8" />
      <polygon points="4,16 24,16 22,28 8,36 2,26" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
      <polygon points="4,22 14,26 8,36 2,34" fill="#d97706" stroke="#fbbf24" strokeWidth="1" />
      <circle cx="8" cy="29" r="2" fill="#0f172a" />
    </g>
  );
};

interface TaperViewProps {
  unit: UnitMode;
  onRegisterBack?: (handler: (() => boolean) | null) => void;
}

const cleanSignedNum = (v: string) => v.replace(/[^0-9.\-+]/g, '');

export const TaperView: React.FC<TaperViewProps> = ({ unit, onRegisterBack }) => {
  const [category, setCategory] = useState<TaperCategory>('OD');
  const [reverseDir, setReverseDir] = useState(false);
  const [selectedShape, setSelectedShape] = useState<ShapeDef | null>(null);

  const [t1x, setT1x] = useState('40');
  const [t1z, setT1z] = useState('0');
  const [t1r, setT1r] = useState('');

  const [t2x, setT2x] = useState('50');
  const [t2z, setT2z] = useState('');
  const [t2r, setT2r] = useState('');

  const [t3x, setT3x] = useState('60');
  const [t3z, setT3z] = useState('-15');

  const [angle, setAngle] = useState('45');
  const [lenZ, setLenZ] = useState('');
  const [lenX, setLenX] = useState('');
  const [driveMode, setDriveMode] = useState<DriveMode>('ANGLE');

  const [useMargin, setUseMargin] = useState(false);
  const [zMargin, setZMargin] = useState('0.1');
  const [cutType, setCutType] = useState<'Rgh' | 'Fin'>('Fin');
  const [noseR, setNoseR] = useState('0.8');
  const [tip, setTip] = useState<ToolTipNumber>(3);
  const [reverseNose, setReverseNose] = useState(false);
  const [solveTarget, setSolveTarget] = useState<'T2Z' | 'T2X'>('T2Z');

  const [singleRes, setSingleRes] = useState<ReturnType<typeof calculateTaper> | null>(null);
  const [doubleRes, setDoubleRes] = useState<ReturnType<typeof calculateDoubleTaper> | null>(null);
  const [solvedInfo, setSolvedInfo] = useState<{ x2: number; z2: number } | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // 안드로이드 뒤로가기 키: 계산 화면 -> 형상 선택창 복귀
  useEffect(() => {
    if (!onRegisterBack) return;
    onRegisterBack(() => {
      if (selectedShape) {
        setSelectedShape(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBack(null);
  }, [selectedShape, onRegisterBack]);

  const shapes =
    category === 'OD'
      ? SINGLE_OD_SHAPES
      : category === 'ID'
      ? SINGLE_ID_SHAPES
      : category === 'GROOVE'
      ? GROOVE_SHAPES
      : category === 'OD_DOUBLE'
      ? DOUBLE_OD_SHAPES
      : DOUBLE_ID_SHAPES;

  const isDouble = category === 'OD_DOUBLE' || category === 'ID_DOUBLE';
  const side = category === 'ID' || category === 'ID_DOUBLE' ? 'ID' : 'OD';

  const selectCategory = (cat: TaperCategory) => {
    setCategory(cat);
    setSelectedShape(null);
    setSingleRes(null);
    setDoubleRes(null);
    setError('');
  };

  const openShape = (sh: ShapeDef) => {
    setSelectedShape(sh);
    setTip(sh.defaultTip);
    setSingleRes(null);
    setDoubleRes(null);
    setError('');
  };

  const resetInputs = () => {
    setT1x('');
    setT1z('0');
    setT1r('');
    setT2x('');
    setT2z('');
    setT2r('');
    setT3x('');
    setT3z('');
    setAngle('45');
    setLenZ('');
    setLenX('');
    setDriveMode('ANGLE');
    setSingleRes(null);
    setDoubleRes(null);
    setSolvedInfo(null);
    setError('');
  };

  const runCalculation = (override?: {
    x1?: string; z1?: string; x2?: string; z2?: string; x3?: string; z3?: string; ang?: string; nr?: string; mode?: DriveMode;
  }) => {
    if (!selectedShape) return;
    setError('');
    try {
      const x1 = parseFloat(override?.x1 ?? t1x);
      const z1 = parseFloat(override?.z1 ?? t1z);
      const safeZ1 = Number.isNaN(z1) ? 0 : z1;
      let x2 = parseFloat(override?.x2 ?? t2x);
      let z2 = parseFloat(override?.z2 ?? t2z);
      const ang = parseFloat(override?.ang ?? angle);
      const lZ = Math.abs(parseFloat(lenZ));
      const lX = Math.abs(parseFloat(lenX));
      const nr = parseFloat(override?.nr ?? noseR) || 0;
      const activeMode = override?.mode ?? driveMode;

      if (Number.isNaN(x1)) throw new Error('T1 X 값을 입력해 주세요.');

      if (!isDouble) {
        if (activeMode === 'ANGLE') {
          if (Number.isNaN(ang) || ang <= 0 || ang >= 90) {
            throw new Error('각도는 0°보다 크고 90°보다 작아야 합니다.');
          }
          const tanA = Math.tan((ang * Math.PI) / 180);
          if (solveTarget === 'T2Z' && !Number.isNaN(x2)) {
            // 입력한 각도대로 T2 Z 강제 재계산!
            const dr = Math.abs(x2 - x1) / 2;
            const dz = dr / tanA;
            z2 = round(reverseDir ? safeZ1 + dz : safeZ1 - dz, 3);
            setT2z(String(z2));
            setLenZ(String(round(dz, 3)));
            setLenX(String(round(Math.abs(x2 - x1), 3)));
          } else if (!Number.isNaN(z2)) {
            // 입력한 각도대로 T2 X 강제 재계산!
            const dz = Math.abs(z2 - safeZ1);
            const dr = dz * tanA;
            x2 = round(side === 'OD' ? x1 + dr * 2 : x1 - dr * 2, 3);
            setT2x(String(x2));
            setLenZ(String(round(dz, 3)));
            setLenX(String(round(dr * 2, 3)));
          } else {
            throw new Error('각도로 계산하려면 T2 X 또는 T2 Z 중 하나를 입력해 주세요.');
          }
        } else if (activeMode === 'LEN_Z') {
          if (Number.isNaN(lZ) || lZ <= 0) throw new Error('길이(Z ↔)를 입력해 주세요.');
          z2 = round(reverseDir ? safeZ1 + lZ : safeZ1 - lZ, 3);
          setT2z(String(z2));
          if (Number.isNaN(x2) && !Number.isNaN(ang) && ang > 0 && ang < 90) {
            const dr = lZ * Math.tan((ang * Math.PI) / 180);
            x2 = round(side === 'OD' ? x1 + dr * 2 : x1 - dr * 2, 3);
            setT2x(String(x2));
          }
        } else if (activeMode === 'LEN_X') {
          if (Number.isNaN(lX) || lX <= 0) throw new Error('X(H) 값을 입력해 주세요.');
          x2 = round(side === 'OD' ? x1 + lX : x1 - lX, 3);
          setT2x(String(x2));
          if (Number.isNaN(z2) && !Number.isNaN(ang) && ang > 0 && ang < 90) {
            const dz = (lX / 2) / Math.tan((ang * Math.PI) / 180);
            z2 = round(reverseDir ? safeZ1 + dz : safeZ1 - dz, 3);
            setT2z(String(z2));
          }
        } else {
          // COORDS 모드: T1 X, T1 Z, T2 X, T2 Z 직접 좌표 우선
          if (Number.isNaN(z2) && !Number.isNaN(x2) && !Number.isNaN(ang) && ang > 0 && ang < 90) {
            const dz = (Math.abs(x2 - x1) / 2) / Math.tan((ang * Math.PI) / 180);
            z2 = round(reverseDir ? safeZ1 + dz : safeZ1 - dz, 3);
            setT2z(String(z2));
          } else if (Number.isNaN(x2) && !Number.isNaN(z2) && !Number.isNaN(ang) && ang > 0 && ang < 90) {
            const dr = Math.abs(z2 - safeZ1) * Math.tan((ang * Math.PI) / 180);
            x2 = round(side === 'OD' ? x1 + dr * 2 : x1 - dr * 2, 3);
            setT2x(String(x2));
          }
        }

        if (Number.isNaN(x2) || Number.isNaN(z2)) {
          throw new Error('T2 X, T2 Z 또는 각도를 입력해 주세요.');
        }

        const res = calculateTaper({
          side,
          startX: x1,
          endX: x2,
          startZ: safeZ1,
          endZ: z2,
          tool: { noseRadius: nr, tipNumber: tip },
          startBoundary: selectedShape.startBoundary,
          endBoundary: selectedShape.endBoundary,
          zMargin: useMargin ? parseFloat(zMargin) || 0 : 0,
          stockAllowance: cutType === 'Rgh' ? 0.2 : 0,
          reverseNose,
          feedRate: cutType === 'Fin' ? 0.1 : 0.22,
        });

        // COORDS로 계산했을 때 역산된 각도를 각도 칸에도 동기화
        if (activeMode === 'COORDS') {
          setAngle(String(res.angleDeg));
        }

        const r1v = parseFloat(t1r);
        const r2v = parseFloat(t2r);
        if (!Number.isNaN(r1v) && r1v > 0) {
          res.gcode = res.gcode.replace(
            `G01 X${res.compensatedStart.x.toFixed(3)}`,
            `G01 X${res.compensatedStart.x.toFixed(3)} ,R${r1v.toFixed(2)}`
          );
        }
        if (!Number.isNaN(r2v) && r2v > 0) {
          res.gcode += ` ,R${r2v.toFixed(2)}`;
        }

        setSolvedInfo({ x2, z2 });
        setSingleRes(res);
        setDoubleRes(null);
      } else {
        const x3 = parseFloat(override?.x3 ?? t3x);
        const z3 = parseFloat(override?.z3 ?? t3z);
        if (Number.isNaN(x2) || Number.isNaN(z2) || Number.isNaN(x3) || Number.isNaN(z3)) {
          throw new Error('2중 테이퍼는 T1, T2, T3의 X·Z 값을 모두 입력해 주세요.');
        }
        const dres = calculateDoubleTaper({
          side,
          x1,
          z1: safeZ1,
          x2,
          z2,
          x3,
          z3,
          tool: { noseRadius: nr, tipNumber: tip },
          feedRate: cutType === 'Fin' ? 0.1 : 0.22,
        });
        setDoubleRes(dres);
        setSingleRes(null);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '계산 오류');
      setSingleRes(null);
      setDoubleRes(null);
    }
  };

  const fillExample = () => {
    if (side === 'OD') {
      setT1x('40'); setT1z('0'); setT2x('50'); setT2z('-5'); setT3x('60'); setT3z('-15'); setAngle('45'); setNoseR('0.8');
      setDriveMode('ANGLE');
      runCalculation({ x1: '40', z1: '0', x2: '50', z2: '-5', x3: '60', z3: '-15', ang: '45', nr: '0.8', mode: 'ANGLE' });
    } else {
      setT1x('50'); setT1z('0'); setT2x('40'); setT2z('-5'); setT3x('30'); setT3z('-15'); setAngle('45'); setNoseR('0.4');
      setDriveMode('ANGLE');
      runCalculation({ x1: '50', z1: '0', x2: '40', z2: '-5', x3: '30', z3: '-15', ang: '45', nr: '0.4', mode: 'ANGLE' });
    }
  };

  const catLabel =
    category === 'OD' ? '외경가공' : category === 'ID' ? '내경가공' : category === 'GROOVE' ? '홈 가공' : category === 'OD_DOUBLE' ? '외경 2중 테이퍼' : '내경 2중 테이퍼';

  const activeGcode = singleRes?.gcode || doubleRes?.gcode;

  return (
    <div className="page-pad">
      <div className="taper-tab-wrap">
        <div className="tab-row-3">
          <button className={`metal-tab ${category === 'OD' ? 'active' : ''}`} onClick={() => selectCategory('OD')}>외경가공</button>
          <button className={`metal-tab ${category === 'ID' ? 'active' : ''}`} onClick={() => selectCategory('ID')}>내경가공</button>
          <button className={`metal-tab ${category === 'GROOVE' ? 'active' : ''}`} onClick={() => selectCategory('GROOVE')}>홈 가공</button>
        </div>
        <div className="tab-row-2">
          <button className={`metal-tab ${category === 'OD_DOUBLE' ? 'active' : ''}`} onClick={() => selectCategory('OD_DOUBLE')}>외경 2중 테이퍼</button>
          <button className={`metal-tab ${category === 'ID_DOUBLE' ? 'active' : ''}`} onClick={() => selectCategory('ID_DOUBLE')}>내경 2중 테이퍼</button>
        </div>
      </div>

      {!selectedShape ? (
        <>
          <div className="dir-bar">
            <div className="dir-title">
              {category === 'GROOVE' && <span style={{ color: '#f59e0b' }}>▶</span>}
              <span>{reverseDir ? '역방향 가공' : category === 'GROOVE' ? '정방향 테이퍼' : '정방향 가공'}</span>
            </div>
            <button className="dir-switch-btn" onClick={() => setReverseDir(!reverseDir)}>
              ⇄ {reverseDir ? '정방향 전환' : '역방향 전환'}
            </button>
          </div>

          {isDouble && <div className="info-banner">💡 V홈 및 상·하(↕) 테이퍼 지원</div>}

          <div className="shape-grid">
            {shapes.map((sh) => (
              <button key={sh.id} className="shape-card" onClick={() => openShape(sh)}>
                <svg viewBox="0 0 175 138" style={{ width: '100%', height: 126 }}>
                  <g transform={reverseDir ? 'translate(175,0) scale(-1,1)' : undefined}>
                    <polyline points={sh.pts} fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" />
                    <line x1={sh.t1[0] - 42} y1={sh.t1[1]} x2={sh.t1[0]} y2={sh.t1[1]} stroke="#ef4444" strokeWidth="1.3" strokeDasharray="3 3" />
                    <circle cx={sh.t1[0]} cy={sh.t1[1]} r="3.8" fill="#141923" stroke="#ef4444" strokeWidth="1.8" />
                    <circle cx={sh.t2[0]} cy={sh.t2[1]} r="3.8" fill="#141923" stroke="#ef4444" strokeWidth="1.8" />
                    {sh.t3 && <circle cx={sh.t3[0]} cy={sh.t3[1]} r="3.8" fill="#141923" stroke="#a855f7" strokeWidth="1.8" />}
                    <ToolIconSvg category={category} />
                  </g>
                  <text x={reverseDir ? 175 - sh.t1[0] - 18 : sh.t1[0] + 6} y={sh.t1[1] + 5} fill="#facc15" fontSize="13" fontWeight="800">T1</text>
                  <text x={reverseDir ? 175 - sh.t2[0] + 4 : sh.t2[0] - 14} y={sh.t2[1] - 8} fill="#38bdf8" fontSize="13" fontWeight="800">T2</text>
                  {sh.t3 && <text x={reverseDir ? 175 - sh.t3[0] + 4 : sh.t3[0] - 14} y={sh.t3[1] - 8} fill="#c084fc" fontSize="13" fontWeight="800">T3</text>}
                  <text x={sh.anglePos[0] - 18} y={sh.anglePos[1]} fill="#facc15" fontSize="10.5" fontWeight="700">{isDouble ? 'A / B' : '각도'}</text>
                </svg>
                <span className="shape-badge">{sh.label}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="calc-panel">
            <div className="pill-action-row">
              <button className="pill-btn" onClick={() => setSelectedShape(null)}><ChevronUp size={15} /> 선택하기</button>
              <button className="pill-btn pill-btn-reset" onClick={resetInputs}><RotateCcw size={14} /> 초기화</button>
              <button className="pill-btn pill-btn-calc" onClick={() => runCalculation()}><Calculator size={14} /> 계산하기</button>
            </div>

            <div className="inline-row">
              <span className="pt-label" style={{ color: '#facc15' }}>T1</span>
              <div className="ul-field">
                <span>X</span>
                <input type="text" placeholder="작은 값" value={t1x} onChange={(e) => setT1x(cleanSignedNum(e.target.value))} />
              </div>
              <div className="ul-field">
                <span>Z</span>
                <input type="text" placeholder="0" value={t1z} onChange={(e) => setT1z(cleanSignedNum(e.target.value))} />
              </div>
              <div className="ul-field">
                <span>R</span>
                <input type="text" placeholder="-" value={t1r} onChange={(e) => setT1r(cleanSignedNum(e.target.value))} />
              </div>
            </div>

            <div className="inline-row">
              <span className="pt-label" style={{ color: '#38bdf8' }}>T2</span>
              <div className="ul-field">
                <span>X</span>
                <input type="text" placeholder="큰 값" value={t2x} onChange={(e) => { setT2x(cleanSignedNum(e.target.value)); }} />
              </div>
              <div className="ul-field">
                <span>Z</span>
                <input
                  type="text"
                  placeholder="-5"
                  value={t2z}
                  onChange={(e) => {
                    setT2z(cleanSignedNum(e.target.value));
                    setDriveMode('COORDS');
                  }}
                />
              </div>
              <div className="ul-field">
                <span>R</span>
                <input type="text" placeholder="-" value={t2r} onChange={(e) => setT2r(cleanSignedNum(e.target.value))} />
              </div>
            </div>

            {isDouble && (
              <div className="inline-row">
                <span className="pt-label" style={{ color: '#c084fc' }}>T3</span>
                <div className="ul-field"><span>X</span><input type="text" placeholder="끝 X" value={t3x} onChange={(e) => setT3x(cleanSignedNum(e.target.value))} /></div>
                <div className="ul-field"><span>Z</span><input type="text" placeholder="-15" value={t3z} onChange={(e) => setT3z(cleanSignedNum(e.target.value))} /></div>
                <div className="ul-field"><span>R</span><input type="text" placeholder="-" /></div>
              </div>
            )}

            {!isDouble && (
              <div className="inline-row-3">
                <div className="ul-field" style={{ borderColor: driveMode === 'ANGLE' ? '#facc15' : undefined }}>
                  <span style={{ color: driveMode === 'ANGLE' ? '#facc15' : undefined }}>각도</span>
                  <input
                    type="text"
                    placeholder="45"
                    value={angle}
                    onChange={(e) => {
                      setAngle(cleanSignedNum(e.target.value));
                      setDriveMode('ANGLE');
                    }}
                  />
                </div>
                <div className="ul-field" style={{ borderColor: driveMode === 'LEN_Z' ? '#38bdf8' : undefined }}>
                  <span>길이</span>
                  <input
                    type="text"
                    placeholder="Z ↔"
                    value={lenZ}
                    onChange={(e) => {
                      setLenZ(cleanSignedNum(e.target.value));
                      setDriveMode('LEN_Z');
                    }}
                  />
                </div>
                <div className="ul-field" style={{ borderColor: driveMode === 'LEN_X' ? '#38bdf8' : undefined }}>
                  <span>X(H)</span>
                  <input
                    type="text"
                    placeholder="X ↕"
                    value={lenX}
                    onChange={(e) => {
                      setLenX(cleanSignedNum(e.target.value));
                      setDriveMode('LEN_X');
                    }}
                  />
                </div>
              </div>
            )}

            <div className="opt-bar">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                <input type="checkbox" checked={useMargin} onChange={(e) => setUseMargin(e.target.checked)} />
                Z 여유
                <input
                  type="text"
                  value={zMargin}
                  onChange={(e) => setZMargin(cleanSignedNum(e.target.value))}
                  style={{ width: 46, background: 'transparent', border: 'none', borderBottom: '1px solid #64748b', color: '#fff', textAlign: 'center', fontWeight: 700 }}
                />
              </label>

              <div className="rgh-fin-toggle">
                <button className={cutType === 'Rgh' ? 'active' : ''} onClick={() => setCutType('Rgh')}>Rgh</button>
                <button className={cutType === 'Fin' ? 'active' : ''} onClick={() => setCutType('Fin')}>Fin</button>
              </div>

              <div className="ul-field" style={{ width: 92 }}>
                <span style={{ color: '#fff' }}>NOSE R</span>
                <input type="text" value={noseR} onChange={(e) => setNoseR(cleanSignedNum(e.target.value))} />
              </div>
            </div>

            <div className="opt-bar" style={{ marginTop: 12 }}>
              <div className="rgh-fin-toggle" title="각도 입력 시 자동 산출할 대상">
                <button className={solveTarget === 'T2Z' ? 'active' : ''} onClick={() => { setSolveTarget('T2Z'); setDriveMode('ANGLE'); }}>T2 Z 산출</button>
                <button className={solveTarget === 'T2X' ? 'active' : ''} onClick={() => { setSolveTarget('T2X'); setDriveMode('ANGLE'); }}>T2 X 산출</button>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#fda4af', fontWeight: 700 }}>
                <input type="checkbox" checked={reverseNose} onChange={(e) => setReverseNose(e.target.checked)} />
                반대 노즈 R
              </label>
              <button className="ex-btn" onClick={fillExample}>예제</button>
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}

          {(singleRes || doubleRes) && (
            <div className="card">
              <div className="card-title">
                <span>노즈 R 보정 좌표 ({unit} · {cutType})</span>
                {activeGcode && (
                  <button
                    className="btn btn-primary"
                    onClick={() => { navigator.clipboard?.writeText(activeGcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                  >
                    <Copy size={13} /> {copied ? '복사됨!' : 'G코드 복사'}
                  </button>
                )}
              </div>

              {singleRes && solvedInfo && (
                <div className="result-grid" style={{ marginBottom: 10 }}>
                  <div className="stat-box">
                    <div className="stat-label" style={{ color: '#94a3b8' }}>계산 기준 T2</div>
                    <div className="stat-value" style={{ color: '#cbd5e1', fontSize: 14 }}>X{solvedInfo.x2} Z{solvedInfo.z2}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">적용 편각 / 빗변</div>
                    <div className="stat-value" style={{ color: '#facc15', fontSize: 14 }}>{singleRes.angleDeg}° / {singleRes.taperLength}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label" style={{ color: '#facc15' }}>보정 T1 (시작점)</div>
                    <div className="stat-value">X{singleRes.compensatedStart.x} Z{singleRes.compensatedStart.z}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label" style={{ color: '#38bdf8' }}>보정 T2 (끝점)</div>
                    <div className="stat-value">X{singleRes.compensatedEnd.x} Z{singleRes.compensatedEnd.z}</div>
                  </div>
                </div>
              )}

              {doubleRes && (
                <div className="result-grid" style={{ marginBottom: 10 }}>
                  <div className="stat-box"><div className="stat-label">보정 T1</div><div className="stat-value">X{doubleRes.p1Comp.x} Z{doubleRes.p1Comp.z}</div></div>
                  <div className="stat-box"><div className="stat-label">보정 T2 (교점)</div><div className="stat-value">X{doubleRes.p2Comp.x} Z{doubleRes.p2Comp.z}</div></div>
                  <div className="stat-box" style={{ gridColumn: '1 / -1' }}><div className="stat-label">보정 T3 (끝점)</div><div className="stat-value">X{doubleRes.p3Comp.x} Z{doubleRes.p3Comp.z}</div></div>
                </div>
              )}

              {activeGcode && <div className="gcode-box">{activeGcode}</div>}
            </div>
          )}

          <div className="card" style={{ background: '#0e131b' }}>
            <div className="card-title" style={{ marginBottom: 6 }}>
              <span style={{ color: '#34d399', fontSize: 16 }}>
                {catLabel} <span style={{ color: '#facc15' }}>{selectedShape.label}</span>
              </span>
              <select
                value={tip}
                onChange={(e) => setTip(Number(e.target.value) as ToolTipNumber)}
                style={{ background: '#171e29', color: '#34d399', border: '1px solid #34d399', borderRadius: 7, padding: '4px 8px', fontWeight: 800 }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>NOSE R Tip {n}</option>
                ))}
              </select>
            </div>

            <svg viewBox="0 0 220 155" style={{ width: '100%', height: 185 }}>
              <g transform="translate(20, 8)">
                <polyline points={selectedShape.pts} fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
                <line x1={selectedShape.t1[0] - 58} y1={selectedShape.t1[1]} x2={selectedShape.t1[0]} y2={selectedShape.t1[1]} stroke="#ef4444" strokeWidth="1.6" strokeDasharray="4 4" />
                <circle cx={selectedShape.t1[0]} cy={selectedShape.t1[1]} r="5" fill="#facc15" />
                <circle cx={selectedShape.t2[0]} cy={selectedShape.t2[1]} r="5" fill="#38bdf8" />
                {selectedShape.t3 && <circle cx={selectedShape.t3[0]} cy={selectedShape.t3[1]} r="5" fill="#c084fc" />}
                <text x={selectedShape.t1[0] + 8} y={selectedShape.t1[1] - 4} fill="#facc15" fontSize="14" fontWeight="900">T1</text>
                <text x={selectedShape.t2[0] - 6} y={selectedShape.t2[1] - 12} fill="#38bdf8" fontSize="14" fontWeight="900">T2</text>
                {selectedShape.t3 && <text x={selectedShape.t3[0] - 6} y={selectedShape.t3[1] - 12} fill="#c084fc" fontSize="14" fontWeight="900">T3</text>}
                <text x={selectedShape.anglePos[0] - 24} y={selectedShape.anglePos[1]} fill="#facc15" fontSize="13" fontWeight="800">
                  {singleRes ? `${singleRes.angleDeg}°` : `${angle}°`}
                </text>
                <ToolIconSvg category={category} />
              </g>
            </svg>
          </div>
        </>
      )}
    </div>
  );
};
