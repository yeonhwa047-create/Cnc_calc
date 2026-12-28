import React, { useEffect, useState } from 'react';
import { RotateCcw, Calculator, ChevronUp, Copy } from 'lucide-react';
import { BoundaryType, calculateTaper, calculateDoubleTaper } from '../engine/taper';
import { ToolTipNumber, UnitMode } from '../engine/types';
import { round } from '../engine/noseR';

type TaperCategory = 'OD' | 'ID' | 'GROOVE' | 'OD_DOUBLE' | 'ID_DOUBLE';
type CoordKey = 't1x' | 't1z' | 't2x' | 't2z';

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
  /** true이면 T1 X < T2 X (외경 1~4, 내경 5), false이면 T1 X > T2 X (외경 5, 내경 1~4) */
  xIncreases: boolean;
}

const SINGLE_OD_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '32,35 78,35 122,78 122,120', t1: [122, 78], t2: [78, 35], anglePos: [92, 72], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'CYL', xIncreases: true },
  { id: 2, label: '형상 2', pts: '75,18 75,55 118,92 118,128', t1: [118, 92], t2: [75, 55], anglePos: [90, 86], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'FACE', xIncreases: true },
  { id: 3, label: '형상 3', pts: '24,52 72,52 112,92 152,92', t1: [112, 92], t2: [72, 52], anglePos: [82, 84], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: true },
  { id: 4, label: '형상 4', pts: '45,25 45,62 92,102 145,102', t1: [92, 102], t2: [45, 62], anglePos: [62, 95], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'FACE', xIncreases: true },
  { id: 5, label: '형상 5', pts: '24,95 66,95 106,55 148,55', t1: [106, 55], t2: [66, 95], anglePos: [76, 65], defaultTip: 4, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: false },
];

const SINGLE_ID_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '115,25 115,65 72,105 26,105', t1: [115, 65], t2: [72, 105], anglePos: [84, 76], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'CYL', xIncreases: false },
  { id: 2, label: '형상 2', pts: '115,18 115,52 72,90 72,126', t1: [115, 52], t2: [72, 90], anglePos: [84, 64], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'FACE', xIncreases: false },
  { id: 3, label: '형상 3', pts: '150,52 108,52 68,92 22,92', t1: [108, 52], t2: [68, 92], anglePos: [78, 64], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: false },
  { id: 4, label: '형상 4', pts: '148,40 100,40 52,82 52,122', t1: [100, 40], t2: [52, 82], anglePos: [66, 52], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'FACE', xIncreases: false },
  { id: 5, label: '형상 5', pts: '150,95 106,95 66,55 24,55', t1: [106, 95], t2: [66, 55], anglePos: [76, 86], defaultTip: 1, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: true },
];

const GROOVE_SHAPES: ShapeDef[] = SINGLE_OD_SHAPES.slice(0, 4).map((s) => ({ ...s, defaultTip: 8 }));

const DOUBLE_OD_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '20,38 66,38 92,68 128,88 128,125', t1: [128, 88], t2: [92, 68], t3: [66, 38], anglePos: [92, 86], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'CYL', xIncreases: true },
  { id: 2, label: '형상 2', pts: '72,16 72,48 98,74 134,92 134,126', t1: [134, 92], t2: [98, 74], t3: [72, 48], anglePos: [98, 90], defaultTip: 3, startBoundary: 'FACE', endBoundary: 'FACE', xIncreases: true },
  { id: 3, label: '형상 3', pts: '20,42 66,42 94,72 128,94 160,94', t1: [128, 94], t2: [94, 72], t3: [66, 42], anglePos: [94, 92], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: true },
  { id: 4, label: '형상 4', pts: '58,22 58,64 88,88 122,106 160,106', t1: [122, 106], t2: [88, 88], t3: [58, 64], anglePos: [88, 104], defaultTip: 3, startBoundary: 'CYL', endBoundary: 'FACE', xIncreases: true },
];

const DOUBLE_ID_SHAPES: ShapeDef[] = [
  { id: 1, label: '형상 1', pts: '118,22 118,64 86,84 60,110 18,110', t1: [118, 64], t2: [86, 84], t3: [60, 110], anglePos: [86, 74], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'CYL', xIncreases: false },
  { id: 2, label: '형상 2', pts: '118,16 118,48 88,68 62,92 62,126', t1: [118, 48], t2: [88, 68], t3: [62, 92], anglePos: [88, 58], defaultTip: 2, startBoundary: 'FACE', endBoundary: 'FACE', xIncreases: false },
  { id: 3, label: '형상 3', pts: '160,52 122,52 92,72 64,98 20,98', t1: [122, 52], t2: [92, 72], t3: [64, 98], anglePos: [92, 62], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'CYL', xIncreases: false },
  { id: 4, label: '형상 4', pts: '160,44 120,44 90,64 62,88 62,124', t1: [120, 44], t2: [90, 64], t3: [62, 88], anglePos: [90, 54], defaultTip: 2, startBoundary: 'CYL', endBoundary: 'FACE', xIncreases: false },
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

const cleanSignedNum = (v: string) => v.replace(/[^0-9.\-]/g, '');
const cleanUnsignedNum = (v: string) => v.replace(/[^0-9.]/g, '');
const parseNum = (v: string): number => {
  const t = v.trim();
  if (t === '' || t === '-' || t === '.' || t === '-.') return NaN;
  return parseFloat(t);
};

export const TaperView: React.FC<TaperViewProps> = ({ unit, onRegisterBack }) => {
  const [category, setCategory] = useState<TaperCategory>('OD');
  const [reverseDir, setReverseDir] = useState(false);
  const [selectedShape, setSelectedShape] = useState<ShapeDef | null>(null);

  const [t1x, setT1x] = useState('');
  const [t1z, setT1z] = useState('0');
  const [t1r, setT1r] = useState('');

  const [t2x, setT2x] = useState('');
  const [t2z, setT2z] = useState('');
  const [t2r, setT2r] = useState('');

  const [t3x, setT3x] = useState('');
  const [t3z, setT3z] = useState('');

  const [angle, setAngle] = useState('45');
  const [lenZ, setLenZ] = useState('');
  const [lenX, setLenX] = useState('');
  const [autoField, setAutoField] = useState<CoordKey | null>(null);

  const [useMargin, setUseMargin] = useState(false);
  const [zMargin, setZMargin] = useState('0.1');
  const [cutType, setCutType] = useState<'Rgh' | 'Fin'>('Fin');
  const [noseR, setNoseR] = useState('0.8');
  const [tip, setTip] = useState<ToolTipNumber>(3);
  const [reverseNose, setReverseNose] = useState(false);

  const [singleRes, setSingleRes] = useState<ReturnType<typeof calculateTaper> | null>(null);
  const [doubleRes, setDoubleRes] = useState<ReturnType<typeof calculateDoubleTaper> | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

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

  /**
   * 실시간 자동 계산 핵심 로직:
   * 4개 좌표(t1x, t1z, t2x, t2z) 중 3개가 입력되고 각도가 있으면 남은 1칸을 즉시 계산해서 기입.
   * 또한 방금 자동 기입된 칸(autoField)은 각도나 다른 3칸을 수정할 때마다 실시간으로 따라 갱신됨.
   */
  const syncRealtime = (
    next: { t1x: string; t1z: string; t2x: string; t2z: string; angle: string },
    edited: CoordKey | 'angle' | 'lenZ' | 'lenX',
    nextAutoField: CoordKey | null
  ) => {
    if (!selectedShape || isDouble) return;

    const xSign = selectedShape.xIncreases ? 1 : -1;
    const zSign = reverseDir ? 1 : -1; // 정방향이면 T2 Z < T1 Z (-1)

    const vals: Record<CoordKey, number> = {
      t1x: parseNum(next.t1x),
      t1z: parseNum(next.t1z),
      t2x: parseNum(next.t2x),
      t2z: parseNum(next.t2z),
    };
    const ang = parseNum(next.angle);

    // 사용자가 4칸 중 하나를 직접 수정했다면, 그 칸은 더 이상 자동기입 칸이 아님
    let targetAuto = nextAutoField;
    if (edited === 't1x' || edited === 't1z' || edited === 't2x' || edited === 't2z') {
      if (targetAuto === edited) targetAuto = null;
    }

    // 비어있는 칸 찾기 (단, 방금 사용자가 지운 칸은 즉시 채우지 않고 다른 칸이나 각도를 건드릴 때 채움)
    const keys: CoordKey[] = ['t1x', 't1z', 't2x', 't2z'];
    const emptyKeys = keys.filter((k) => Number.isNaN(vals[k]));

    // 케이스 A: 정확히 1칸이 비어있고 각도가 유효하며, 방금 그 빈 칸을 직접 지우는 중이 아닐 때
    let solveKey: CoordKey | null = null;
    if (emptyKeys.length === 1 && emptyKeys[0] !== edited && !Number.isNaN(ang) && ang > 0 && ang < 90) {
      solveKey = emptyKeys[0];
    } else if (
      emptyKeys.length === 0 &&
      targetAuto !== null &&
      targetAuto !== edited &&
      !Number.isNaN(ang) &&
      ang > 0 &&
      ang < 90
    ) {
      // 이미 3칸+각도로 자동 기입된 상태에서 각도나 다른 3칸을 바꾼 경우 -> 자동 기입 칸을 실시간 재계산!
      solveKey = targetAuto;
    }

    if (solveKey) {
      const tanA = Math.tan((ang * Math.PI) / 180);
      if (solveKey === 't1x' && !Number.isNaN(vals.t2x) && !Number.isNaN(vals.t1z) && !Number.isNaN(vals.t2z)) {
        const dz = Math.abs(vals.t2z - vals.t1z);
        if (dz > 0) {
          const dx = 2 * dz * tanA;
          const resX1 = round(vals.t2x - xSign * dx, 3);
          setT1x(String(resX1));
          setLenZ(String(round(dz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField('t1x');
          return;
        }
      } else if (solveKey === 't2x' && !Number.isNaN(vals.t1x) && !Number.isNaN(vals.t1z) && !Number.isNaN(vals.t2z)) {
        const dz = Math.abs(vals.t2z - vals.t1z);
        if (dz > 0) {
          const dx = 2 * dz * tanA;
          const resX2 = round(vals.t1x + xSign * dx, 3);
          setT2x(String(resX2));
          setLenZ(String(round(dz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField('t2x');
          return;
        }
      } else if (solveKey === 't2z' && !Number.isNaN(vals.t1x) && !Number.isNaN(vals.t2x) && !Number.isNaN(vals.t1z)) {
        const dx = Math.abs(vals.t2x - vals.t1x);
        if (dx > 0) {
          const dz = (dx / 2) / tanA;
          const resZ2 = round(vals.t1z + zSign * dz, 3);
          setT2z(String(resZ2));
          setLenZ(String(round(dz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField('t2z');
          return;
        }
      } else if (solveKey === 't1z' && !Number.isNaN(vals.t1x) && !Number.isNaN(vals.t2x) && !Number.isNaN(vals.t2z)) {
        const dx = Math.abs(vals.t2x - vals.t1x);
        if (dx > 0) {
          const dz = (dx / 2) / tanA;
          const resZ1 = round(vals.t2z - zSign * dz, 3);
          setT1z(String(resZ1));
          setLenZ(String(round(dz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField('t1z');
          return;
        }
      }
    }

    // 케이스 B: 4칸 모두 사용자가 직접 입력한 상태
    if (emptyKeys.length === 0) {
      const dx = Math.abs(vals.t2x - vals.t1x);
      const dz = Math.abs(vals.t2z - vals.t1z);
      if (dx > 0 && dz > 0) {
        if (edited === 'angle' && !Number.isNaN(ang) && ang > 0 && ang < 90) {
          // 4칸이 다 채워진 상태에서 각도를 직접 바꾸면 T2 Z를 각도에 맞춰 갱신
          const newDz = (dx / 2) / Math.tan((ang * Math.PI) / 180);
          const resZ2 = round(vals.t1z + zSign * newDz, 3);
          setT2z(String(resZ2));
          setLenZ(String(round(newDz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField('t2z');
        } else {
          // 좌표를 직접 바꿨으면 각도·길이·X(H) 실시간 역산
          const newAng = round((Math.atan2(dx / 2, dz) * 180) / Math.PI, 3);
          setAngle(String(newAng));
          setLenZ(String(round(dz, 3)));
          setLenX(String(round(dx, 3)));
          setAutoField(null);
        }
      }
    } else {
      setAutoField(targetAuto);
    }
  };

  const onCoordChange = (key: CoordKey, raw: string) => {
    const val = key === 't1x' || key === 't2x' ? cleanUnsignedNum(raw) : cleanSignedNum(raw);
    const next = { t1x, t1z, t2x, t2z, angle, [key]: val };
    if (key === 't1x') setT1x(val);
    if (key === 't1z') setT1z(val);
    if (key === 't2x') setT2x(val);
    if (key === 't2z') setT2z(val);
    syncRealtime(next, key, autoField);
  };

  const onAngleChange = (raw: string) => {
    const val = cleanUnsignedNum(raw);
    setAngle(val);
    syncRealtime({ t1x, t1z, t2x, t2z, angle: val }, 'angle', autoField);
  };

  const onLenZChange = (raw: string) => {
    const val = cleanUnsignedNum(raw);
    setLenZ(val);
    const dz = parseNum(val);
    const z1 = parseNum(t1z);
    if (!Number.isNaN(dz) && dz > 0 && !Number.isNaN(z1)) {
      const zSign = reverseDir ? 1 : -1;
      const newZ2 = String(round(z1 + zSign * dz, 3));
      setT2z(newZ2);
      syncRealtime({ t1x, t1z, t2x, t2z: newZ2, angle }, 'lenZ', autoField);
    }
  };

  const onLenXChange = (raw: string) => {
    const val = cleanUnsignedNum(raw);
    setLenX(val);
    const dx = parseNum(val);
    const x1 = parseNum(t1x);
    if (!selectedShape || Number.isNaN(dx) || dx <= 0) return;
    const xSign = selectedShape.xIncreases ? 1 : -1;
    if (!Number.isNaN(x1)) {
      const newX2 = String(round(x1 + xSign * dx, 3));
      setT2x(newX2);
      syncRealtime({ t1x, t1z, t2x: newX2, t2z, angle }, 'lenX', autoField);
    }
  };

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
    setAutoField(null);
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
    setAutoField(null);
    setSingleRes(null);
    setDoubleRes(null);
    setError('');
  };

  const runCalculation = (override?: {
    x1?: string; z1?: string; x2?: string; z2?: string; x3?: string; z3?: string; ang?: string; nr?: string;
  }) => {
    if (!selectedShape) return;
    setError('');
    try {
      let x1 = parseNum(override?.x1 ?? t1x);
      let z1 = parseNum(override?.z1 ?? t1z);
      let x2 = parseNum(override?.x2 ?? t2x);
      let z2 = parseNum(override?.z2 ?? t2z);
      const ang = parseNum(override?.ang ?? angle);
      const nr = parseNum(override?.nr ?? noseR) || 0;

      if (!isDouble) {
        const xSign = selectedShape.xIncreases ? 1 : -1;
        const zSign = reverseDir ? 1 : -1;

        // 4칸 중 1칸이 비어있으면 각도로 자동 완성
        const missing = [
          Number.isNaN(x1) ? 't1x' : null,
          Number.isNaN(z1) ? 't1z' : null,
          Number.isNaN(x2) ? 't2x' : null,
          Number.isNaN(z2) ? 't2z' : null,
        ].filter(Boolean) as CoordKey[];

        if (missing.length === 1) {
          if (Number.isNaN(ang) || ang <= 0 || ang >= 90) {
            throw new Error('빈 좌표를 자동 계산하려면 각도(0~90°)를 입력해 주세요.');
          }
          const tanA = Math.tan((ang * Math.PI) / 180);
          const m = missing[0];
          if (m === 't1x') {
            x1 = round(x2 - xSign * (2 * Math.abs(z2 - z1) * tanA), 3);
            setT1x(String(x1));
            setAutoField('t1x');
          } else if (m === 't2x') {
            x2 = round(x1 + xSign * (2 * Math.abs(z2 - z1) * tanA), 3);
            setT2x(String(x2));
            setAutoField('t2x');
          } else if (m === 't2z') {
            z2 = round(z1 + zSign * ((Math.abs(x2 - x1) / 2) / tanA), 3);
            setT2z(String(z2));
            setAutoField('t2z');
          } else if (m === 't1z') {
            z1 = round(z2 - zSign * ((Math.abs(x2 - x1) / 2) / tanA), 3);
            setT1z(String(z1));
            setAutoField('t1z');
          }
        } else if (missing.length > 1) {
          throw new Error('T1/T2 좌표 중 최소 3칸과 각도를 입력해 주세요.');
        }

        setLenZ(String(round(Math.abs(z2 - z1), 3)));
        setLenX(String(round(Math.abs(x2 - x1), 3)));

        const res = calculateTaper({
          side,
          startX: x1,
          endX: x2,
          startZ: z1,
          endZ: z2,
          tool: { noseRadius: nr, tipNumber: tip },
          startBoundary: selectedShape.startBoundary,
          endBoundary: selectedShape.endBoundary,
          zMargin: useMargin ? parseNum(zMargin) || 0 : 0,
          stockAllowance: cutType === 'Rgh' ? 0.2 : 0,
          reverseNose,
          feedRate: cutType === 'Fin' ? 0.1 : 0.22,
        });

        const r1v = parseNum(t1r);
        const r2v = parseNum(t2r);
        if (!Number.isNaN(r1v) && r1v > 0) {
          res.gcode = res.gcode.replace(
            `G01 X${res.compensatedStart.x.toFixed(3)}`,
            `G01 X${res.compensatedStart.x.toFixed(3)} ,R${r1v.toFixed(2)}`
          );
        }
        if (!Number.isNaN(r2v) && r2v > 0) {
          res.gcode += ` ,R${r2v.toFixed(2)}`;
        }

        setSingleRes(res);
        setDoubleRes(null);
      } else {
        const x3 = parseNum(override?.x3 ?? t3x);
        const z3 = parseNum(override?.z3 ?? t3z);
        if (Number.isNaN(x1) || Number.isNaN(z1) || Number.isNaN(x2) || Number.isNaN(z2) || Number.isNaN(x3) || Number.isNaN(z3)) {
          throw new Error('2중 테이퍼는 T1, T2, T3의 X·Z 값을 모두 입력해 주세요.');
        }
        const dres = calculateDoubleTaper({
          side,
          x1, z1, x2, z2, x3, z3,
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
      setAutoField(null);
      runCalculation({ x1: '40', z1: '0', x2: '50', z2: '-5', x3: '60', z3: '-15', ang: '45', nr: '0.8' });
    } else {
      setT1x('50'); setT1z('0'); setT2x('40'); setT2z('-5'); setT3x('30'); setT3z('-15'); setAngle('45'); setNoseR('0.4');
      setAutoField(null);
      runCalculation({ x1: '50', z1: '0', x2: '40', z2: '-5', x3: '30', z3: '-15', ang: '45', nr: '0.4' });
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
              <div className={`ul-field ${autoField === 't1x' ? 'auto-filled' : ''}`}>
                <span>X</span>
                <input type="text" inputMode="decimal" placeholder="작은 값" value={t1x} onChange={(e) => onCoordChange('t1x', e.target.value)} />
              </div>
              <div className={`ul-field ${autoField === 't1z' ? 'auto-filled' : ''}`}>
                <span>Z</span>
                <input type="text" inputMode="decimal" placeholder="0" value={t1z} onChange={(e) => onCoordChange('t1z', e.target.value)} />
              </div>
              <div className="ul-field">
                <span>R</span>
                <input type="text" inputMode="decimal" placeholder="-" value={t1r} onChange={(e) => setT1r(cleanUnsignedNum(e.target.value))} />
              </div>
            </div>

            <div className="inline-row">
              <span className="pt-label" style={{ color: '#38bdf8' }}>T2</span>
              <div className={`ul-field ${autoField === 't2x' ? 'auto-filled' : ''}`}>
                <span>X</span>
                <input type="text" inputMode="decimal" placeholder="큰 값" value={t2x} onChange={(e) => onCoordChange('t2x', e.target.value)} />
              </div>
              <div className={`ul-field ${autoField === 't2z' ? 'auto-filled' : ''}`}>
                <span>Z</span>
                <input type="text" inputMode="decimal" placeholder="-값 입력" value={t2z} onChange={(e) => onCoordChange('t2z', e.target.value)} />
              </div>
              <div className="ul-field">
                <span>R</span>
                <input type="text" inputMode="decimal" placeholder="-" value={t2r} onChange={(e) => setT2r(cleanUnsignedNum(e.target.value))} />
              </div>
            </div>

            {isDouble && (
              <div className="inline-row">
                <span className="pt-label" style={{ color: '#c084fc' }}>T3</span>
                <div className="ul-field"><span>X</span><input type="text" inputMode="decimal" placeholder="끝 X" value={t3x} onChange={(e) => setT3x(cleanUnsignedNum(e.target.value))} /></div>
                <div className="ul-field"><span>Z</span><input type="text" inputMode="decimal" placeholder="-값 입력" value={t3z} onChange={(e) => setT3z(cleanSignedNum(e.target.value))} /></div>
                <div className="ul-field"><span>R</span><input type="text" inputMode="decimal" placeholder="-" /></div>
              </div>
            )}

            {!isDouble && (
              <div className="inline-row-3">
                <div className="ul-field">
                  <span style={{ color: '#facc15' }}>각도</span>
                  <input type="text" inputMode="decimal" placeholder="45" value={angle} onChange={(e) => onAngleChange(e.target.value)} />
                </div>
                <div className="ul-field">
                  <span>길이</span>
                  <input type="text" inputMode="decimal" placeholder="Z ↔" value={lenZ} onChange={(e) => onLenZChange(e.target.value)} />
                </div>
                <div className="ul-field">
                  <span>X(H)</span>
                  <input type="text" inputMode="decimal" placeholder="X ↕" value={lenX} onChange={(e) => onLenXChange(e.target.value)} />
                </div>
              </div>
            )}

            <div className="opt-bar">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                <input type="checkbox" checked={useMargin} onChange={(e) => setUseMargin(e.target.checked)} />
                Z 여유
                <input
                  type="text"
                  inputMode="decimal"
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
                <input type="text" inputMode="decimal" value={noseR} onChange={(e) => setNoseR(cleanUnsignedNum(e.target.value))} />
              </div>
            </div>

            <div className="opt-bar" style={{ marginTop: 12 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#fda4af', fontWeight: 700 }}>
                <input type="checkbox" checked={reverseNose} onChange={(e) => setReverseNose(e.target.checked)} />
                반대방향 노즈 R로 가공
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

              {singleRes && (
                <div className="result-grid" style={{ marginBottom: 10 }}>
                  <div className="stat-box">
                    <div className="stat-label" style={{ color: '#94a3b8' }}>도면 T1 → T2</div>
                    <div className="stat-value" style={{ color: '#cbd5e1', fontSize: 13 }}>
                      X{singleRes.theoreticalStart.x} Z{singleRes.theoreticalStart.z}<br />→ X{singleRes.theoreticalEnd.x} Z{singleRes.theoreticalEnd.z}
                    </div>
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
