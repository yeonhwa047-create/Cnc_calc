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

  return {
    effectiveR,
    startPoint: { x: startX, z: startZ },
    endPoint: { x: endX, z: endZ },
    gCodeDir,
    gcode,
  };
}
