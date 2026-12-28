import { LathePoint, MachiningSide, ToolSpec } from './types';
import { round } from './noseR';

export interface CornerRoundInput {
  side: MachiningSide;
  cornerType: 'CONVEX' | 'CONCAVE';
  diameterX: number;
  zPos: number;
  radiusR: number;
  tool: ToolSpec;
  feedRate?: number;
}

export interface CornerRoundResult {
  effectiveR: number;
  startPoint: LathePoint;
  endPoint: LathePoint;
  gCodeDir: 'G02' | 'G03';
  gcode: string;
}

export function calculateCornerRound(input: CornerRoundInput): CornerRoundResult {
  const { side, cornerType, diameterX, zPos, radiusR, tool, feedRate = 0.12 } = input;
  const rn = tool.noseRadius;

  if (cornerType === 'CONCAVE' && radiusR <= rn) {
    throw new Error(`오목 라운드(${radiusR})는 공구 노즈 R(${rn})보다 커야 합니다.`);
  }

  const effectiveR = round(cornerType === 'CONVEX' ? radiusR + rn : radiusR - rn, 3);

  let startX = diameterX;
  let startZ = zPos;
  let endX = diameterX;
  let endZ = zPos;
  let gCodeDir: 'G02' | 'G03' = 'G03';

  if (side === 'OD' && cornerType === 'CONVEX') {
    startX = round(diameterX - 2 * effectiveR, 3);
    startZ = round(zPos, 3);
    endX = round(diameterX, 3);
    endZ = round(zPos - effectiveR, 3);
    gCodeDir = 'G03';
  } else if (side === 'OD' && cornerType === 'CONCAVE') {
    startX = round(diameterX, 3);
    startZ = round(zPos + effectiveR, 3);
    endX = round(diameterX + 2 * effectiveR, 3);
    endZ = round(zPos, 3);
    gCodeDir = 'G02';
  } else if (side === 'ID' && cornerType === 'CONVEX') {
    startX = round(diameterX + 2 * effectiveR, 3);
    startZ = round(zPos, 3);
    endX = round(diameterX, 3);
    endZ = round(zPos - effectiveR, 3);
    gCodeDir = 'G02';
  } else {
    startX = round(diameterX, 3);
    startZ = round(zPos + effectiveR, 3);
    endX = round(diameterX - 2 * effectiveR, 3);
    endZ = round(zPos, 3);
    gCodeDir = 'G03';
  }

  const gcode = [
    `(CORNER R${radiusR} / ${side} ${cornerType} / NOSE R${rn} -> EFF R${effectiveR})`,
    `G01 X${startX.toFixed(3)} Z${startZ.toFixed(3)} F${feedRate}`,
    `${gCodeDir} X${endX.toFixed(3)} Z${endZ.toFixed(3)} R${effectiveR.toFixed(3)}`,
  ].join('\n');

  return { effectiveR, startPoint: { x: startX, z: startZ }, endPoint: { x: endX, z: endZ }, gCodeDir, gcode };
}

export interface ContinuousRoundInput {
  x1: number; // 소경
  x2: number; // 대경
  zStart: number;
  r1: number; // 오목 R (소경 측)
  r2: number; // 볼록 R (대경 측)
  noseR: number;
  feedRate?: number;
}

export interface ContinuousRoundResult {
  effR1: number;
  effR2: number;
  tangentPt: LathePoint;
  endPt: LathePoint;
  totalZ: number;
  gcode: string;
}

/** 외경 연속 S-커브 라운드(오목 R1 -> 볼록 R2) 접점 및 보정 좌표 계산 */
export function calculateContinuousRound(input: ContinuousRoundInput): ContinuousRoundResult {
  const { x1, x2, zStart, r1, r2, noseR, feedRate = 0.12 } = input;
  const h = (x2 - x1) / 2;
  if (h <= 0) throw new Error('대경(X2)은 소경(X1)보다 커야 합니다.');
  if (r1 <= noseR) throw new Error('오목 R1은 노즈 R보다 커야 합니다.');

  const sumR = r1 + r2;
  if (h > sumR) {
    throw new Error(`단차 높이(${round(h, 2)}mm)가 R1+R2(${sumR}mm)보다 커서 두 원호가 접할 수 없습니다.`);
  }

  const dzTotal = Math.sqrt(Math.max(0, sumR * sumR - (sumR - h) * (sumR - h)));
  const sinA = dzTotal / sumR;
  const cosA = (sumR - h) / sumR;

  const effR1 = round(r1 - noseR, 3);
  const effR2 = round(r2 + noseR, 3);

  const tanR = x1 / 2 + effR1 * (1 - cosA);
  const tanZ = zStart - effR1 * sinA;

  const endZ = zStart - dzTotal;

  const tangentPt: LathePoint = { x: round(tanR * 2, 3), z: round(tanZ, 3) };
  const endPt: LathePoint = { x: round(x2, 3), z: round(endZ, 3) };

  const gcode = [
    `(CONTINUOUS S-ROUND R1=${r1} + R2=${r2} / NOSE R${noseR})`,
    `G01 X${x1.toFixed(3)} Z${zStart.toFixed(3)} F${feedRate}`,
    `G02 X${tangentPt.x.toFixed(3)} Z${tangentPt.z.toFixed(3)} R${effR1.toFixed(3)}`,
    `G03 X${endPt.x.toFixed(3)} Z${endPt.z.toFixed(3)} R${effR2.toFixed(3)}`,
  ].join('\n');

  return { effR1, effR2, tangentPt, endPt, totalZ: round(dzTotal, 3), gcode };
}
