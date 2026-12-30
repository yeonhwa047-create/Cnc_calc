import { round } from './noseR';

export interface ThreadSpec {
  label: string;
  standard: 'M' | 'PT' | 'PF' | 'NPT' | 'UNC';
  majorDia: number;
  pitch: number;
  angle: 60 | 55;
  taper?: boolean;
}

export const THREAD_PRESETS: ThreadSpec[] = [
  { label: 'M6 x 1.0', standard: 'M', majorDia: 6, pitch: 1.0, angle: 60 },
  { label: 'M8 x 1.25', standard: 'M', majorDia: 8, pitch: 1.25, angle: 60 },
  { label: 'M10 x 1.5', standard: 'M', majorDia: 10, pitch: 1.5, angle: 60 },
  { label: 'M12 x 1.75 (표준)', standard: 'M', majorDia: 12, pitch: 1.75, angle: 60 },
  { label: 'M12 x 1.0 (가는나사)', standard: 'M', majorDia: 12, pitch: 1.0, angle: 60 },
  { label: 'M12 x 1.25 (가는나사)', standard: 'M', majorDia: 12, pitch: 1.25, angle: 60 },
  { label: 'M16 x 2.0', standard: 'M', majorDia: 16, pitch: 2.0, angle: 60 },
  { label: 'M20 x 2.5', standard: 'M', majorDia: 20, pitch: 2.5, angle: 60 },
  { label: 'M24 x 3.0', standard: 'M', majorDia: 24, pitch: 3.0, angle: 60 },
  { label: 'PT 1/4 (19산 테이퍼)', standard: 'PT', majorDia: 13.157, pitch: 1.337, angle: 55, taper: true },
  { label: 'PT 3/8 (19산 테이퍼)', standard: 'PT', majorDia: 16.662, pitch: 1.337, angle: 55, taper: true },
  { label: 'PT 1/2 (14산 테이퍼)', standard: 'PT', majorDia: 20.955, pitch: 1.814, angle: 55, taper: true },
  { label: 'PF 1/2 (14산 평행)', standard: 'PF', majorDia: 20.955, pitch: 1.814, angle: 55 },
  { label: 'NPT 1/2 (14산 테이퍼)', standard: 'NPT', majorDia: 21.336, pitch: 1.814, angle: 60, taper: true },
  { label: 'UNC 1/2-13', standard: 'UNC', majorDia: 12.7, pitch: 1.954, angle: 60 },
];

export interface ThreadCalcInput {
  type: 'EXTERNAL' | 'INTERNAL';
  majorDia: number;
  pitch: number;
  angle: 60 | 55;
  zStart?: number;
  zEnd: number;
  cycle: 'G76' | 'G92';
  taper?: boolean;
  firstCut?: number;
}

export interface ThreadCalcResult {
  threadHeight: number;
  minorDia: number;
  tapDrillDia: number;
  taperR: number;
  gcode: string;
}

export function calculateThread(input: ThreadCalcInput): ThreadCalcResult {
  const {
    type,
    majorDia,
    pitch,
    angle,
    zStart = 5,
    zEnd,
    cycle,
    taper = false,
    firstCut = 0.25,
  } = input;

  if (!Number.isFinite(majorDia) || majorDia <= 0) {
    throw new Error('호칭경(외경 D)은 0보다 커야 합니다.');
  }
  if (!Number.isFinite(pitch) || pitch <= 0) {
    throw new Error('피치(P)는 0보다 커야 합니다.');
  }

  const factor = angle === 60 ? 0.6495 : 0.6403;
  const threadHeight = round(factor * pitch, 3);
  const minorDia = round(majorDia - 2 * threadHeight, 3);
  if (minorDia <= 0) {
    throw new Error('피치가 호칭경에 비해 너무 큽니다. 입력값을 확인해 주세요.');
  }

  const tapDrillDia = round(majorDia - pitch, 2);
  const travelZ = Math.abs(zStart - zEnd);
  const taperR = taper ? round((travelZ / 32) * (type === 'EXTERNAL' ? -1 : 1), 3) : 0;
  const rParam = taper ? ` R${taperR.toFixed(3)}` : '';

  const pMicron = Math.round(threadHeight * 1000);
  const safeFirstCut = Math.max(0.05, Math.min(firstCut, threadHeight));
  const qFirstMicron = Math.round(safeFirstCut * 1000);
  const targetX = type === 'EXTERNAL' ? minorDia : majorDia;
  const startX = type === 'EXTERNAL' ? round(majorDia + 2, 3) : round(Math.max(1, minorDia - 2), 3);

  let gcode = '';
  if (cycle === 'G76') {
    const pCode = `0200${angle}`;
    gcode = [
      `(THREAD ${type} D${majorDia}xP${pitch} / ${angle}DEG / FANUC G76)`,
      `G00 X${startX.toFixed(3)} Z${zStart.toFixed(3)}`,
      `G76 P${pCode} Q80 R0.03`,
      `G76 X${targetX.toFixed(3)} Z${zEnd.toFixed(3)}${rParam} P${pMicron} Q${qFirstMicron} F${pitch.toFixed(3)}`,
    ].join('\n');
  } else {
    const passes = Math.max(4, Math.min(12, Math.ceil(threadHeight / 0.16)));
    const lines = [
      `(THREAD ${type} D${majorDia}xP${pitch} / ${angle}DEG / FANUC G92)`,
      `G00 X${startX.toFixed(3)} Z${zStart.toFixed(3)}`,
    ];
    for (let i = 1; i <= passes; i++) {
      const ratio = Math.sqrt(i / passes);
      const depth = threadHeight * ratio;
      const xVal =
        type === 'EXTERNAL'
          ? round(majorDia - 2 * depth, 3)
          : round(minorDia + 2 * depth, 3);
      if (i === 1) {
        lines.push(`G92 X${xVal.toFixed(3)} Z${zEnd.toFixed(3)}${rParam} F${pitch.toFixed(3)}`);
      } else {
        lines.push(`X${xVal.toFixed(3)}`);
      }
    }
    lines.push(`G00 X${startX.toFixed(3)} Z${zStart.toFixed(3)}`);
    gcode = lines.join('\n');
  }

  return { threadHeight, minorDia, tapDrillDia, taperR, gcode };
}
