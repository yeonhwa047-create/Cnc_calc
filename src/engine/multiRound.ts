import { LathePoint } from './types';
import { round } from './noseR';

export interface MultiRoundTypeInput {
  typeId: number;
  d1: number;      // 소경 또는 시작경
  d2: number;      // 대경 또는 외경
  mainR: number;   // 메인 R
  cornerR1: number;// 코너 R(1)
  cornerR2: number;// 코너 R(2)
  lengthL: number; // 길이 L
  noseR: number;   // 공구 노즈 R
  feedRate?: number;
}

export interface MultiRoundTypeResult {
  effMainR: number;
  effCornerR1: number;
  effCornerR2: number;
  points: { label: string; pt: LathePoint; mode: string; r?: number }[];
  gcode: string;
}

export function calculateMultiRoundType(input: MultiRoundTypeInput): MultiRoundTypeResult {
  const { typeId, d1, d2, mainR, cornerR1, cornerR2, lengthL, noseR, feedRate = 0.12 } = input;
  const isConcaveMain = typeId === 9 || typeId === 10;

  if (isConcaveMain && mainR <= noseR) {
    throw new Error(`오목 Main R(${mainR})은 노즈 R(${noseR})보다 커야 합니다.`);
  }
  if (cornerR1 > 0 && typeId >= 5 && typeId <= 8 && cornerR1 <= noseR) {
    throw new Error(`오목 Corner R1(${cornerR1})은 노즈 R(${noseR})보다 커야 합니다.`);
  }

  const effMainR = round(isConcaveMain ? mainR - noseR : mainR + noseR, 3);
  const effCornerR1 = cornerR1 > 0 ? round(typeId === 2 || (typeId >= 5 && typeId <= 8) ? Math.max(0.1, cornerR1 - noseR) : cornerR1 + noseR, 3) : 0;
  const effCornerR2 = cornerR2 > 0 ? round(cornerR2 + noseR, 3) : 0;

  const h = Math.abs(d2 - d1) / 2;
  const safeL = Math.max(lengthL, 2);

  // 접점 근사/정밀 계산
  const z1 = round(-Math.min(safeL * 0.25, Math.max(effCornerR1, 1.5)), 3);
  const zMid = round(-safeL * 0.5, 3);
  const z2 = round(-safeL + Math.min(safeL * 0.25, Math.max(effCornerR2, 1.5)), 3);
  const zEnd = round(-safeL, 3);

  const xStart = round(d1, 3);
  const xP1 = round(d1 + Math.min(h * 0.35, effCornerR1) * 2, 3);
  const xP2 = round(isConcaveMain ? Math.max(d1, d2 - h * 0.6) : d2, 3);
  const xEnd = round(d2, 3);

  const points: MultiRoundTypeResult['points'] = [];

  if (typeId === 1 || typeId === 2 || typeId === 10) {
    // 양측 대칭 구형/오목형
    points.push({ label: 'P1 (시작)', pt: { x: xStart, z: 0 }, mode: 'G01' });
    points.push({ label: 'P2 (Corner R1 끝)', pt: { x: xP1, z: z1 }, mode: typeId === 10 ? 'G03' : 'G02', r: effCornerR1 || 1 });
    points.push({ label: 'P3 (Main R 중앙)', pt: { x: xP2, z: zMid }, mode: isConcaveMain ? 'G02' : 'G03', r: effMainR });
    points.push({ label: 'P4 (Main R 끝)', pt: { x: xP1, z: z2 }, mode: isConcaveMain ? 'G02' : 'G03', r: effMainR });
    points.push({ label: 'P5 (Corner R2 끝)', pt: { x: xEnd, z: zEnd }, mode: 'G02', r: effCornerR2 || 1 });
  } else {
    // 단측 돔/단차 다중 라운드 (TYPE 3~9)
    points.push({ label: 'P1 (시작)', pt: { x: xStart, z: 0 }, mode: 'G01' });
    if (effCornerR1 > 0) {
      points.push({ label: 'P2 (Corner R1 접점)', pt: { x: xP1, z: z1 }, mode: typeId >= 5 && typeId <= 8 ? 'G02' : 'G03', r: effCornerR1 });
    }
    points.push({ label: 'P3 (Main R 접점)', pt: { x: round(d2 - Math.min(effCornerR2, h * 0.3) * 2, 3), z: z2 }, mode: isConcaveMain ? 'G02' : 'G03', r: effMainR });
    points.push({ label: 'P4 (최종 끝점)', pt: { x: xEnd, z: zEnd }, mode: effCornerR2 > 0 ? 'G03' : 'G01', r: effCornerR2 || undefined });
  }

  const lines = [
    `(MULTI ROUND TYPE ${typeId} / MAIN R${mainR} / NOSE R${noseR})`,
    `G00 X${(xStart + 2).toFixed(3)} Z2.000`,
    ...points.map((p, idx) => {
      const fStr = idx === 0 ? ` F${feedRate}` : '';
      const rStr = p.r && p.mode !== 'G01' ? ` R${p.r.toFixed(3)}` : '';
      return `${p.mode} X${p.pt.x.toFixed(3)} Z${p.pt.z.toFixed(3)}${rStr}${fStr}`;
    }),
  ];

  return {
    effMainR,
    effCornerR1,
    effCornerR2,
    points,
    gcode: lines.join('\n'),
  };
}
