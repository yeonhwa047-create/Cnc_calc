import { LathePoint, MachiningSide, ToolSpec, Vec2 } from './types';
import {
  centerToVirtualTip,
  getOutwardNormal,
  intersectOffsetLines,
  round,
  toLathePoint,
  toVec2,
} from './noseR';

export interface TaperInput {
  side: MachiningSide;
  startX: number;
  endX: number;
  startZ: number;
  endZ: number;
  tool: ToolSpec;
  feedRate?: number;
}

export interface TaperResult {
  angleDeg: number;
  taperLength: number;
  theoreticalStart: LathePoint;
  theoreticalEnd: LathePoint;
  compensatedStart: LathePoint;
  compensatedEnd: LathePoint;
  gcode: string;
}

export function calculateTaper(input: TaperInput): TaperResult {
  const { side, startX, endX, startZ, endZ, tool, feedRate = 0.15 } = input;
  const pStart = toVec2({ x: startX, z: startZ });
  const pEnd = toVec2({ x: endX, z: endZ });

  const dr = Math.abs(pEnd.r - pStart.r);
  const dz = Math.abs(pEnd.z - pStart.z);
  if (dr < 1e-6 || dz < 1e-6) {
    throw new Error('시작점과 끝점의 X, Z 값이 서로 달라야 테이퍼를 계산할 수 있습니다.');
  }

  const angleDeg = round((Math.atan2(dr, dz) * 180) / Math.PI, 4);
  const taperLength = round(Math.hypot(dr, dz), 3);

  const faceP1: Vec2 = { r: pStart.r - 10, z: pStart.z };
  const faceP2: Vec2 = { r: pStart.r + 10, z: pStart.z };
  const faceNormal: Vec2 = { r: 0, z: startZ >= endZ ? 1 : -1 };

  const cylP1: Vec2 = { r: pEnd.r, z: pEnd.z };
  const cylP2: Vec2 = { r: pEnd.r, z: pEnd.z - 10 };
  const cylNormal: Vec2 = { r: side === 'OD' ? 1 : -1, z: 0 };

  const taperNormal = getOutwardNormal(pStart, pEnd, side);

  const centerStart = intersectOffsetLines(
    faceP1, faceP2, faceNormal,
    pStart, pEnd, taperNormal,
    tool.noseRadius
  );
  const centerEnd = intersectOffsetLines(
    pStart, pEnd, taperNormal,
    cylP1, cylP2, cylNormal,
    tool.noseRadius
  );

  const compStart = toLathePoint(
    centerToVirtualTip(centerStart, tool.noseRadius, tool.tipNumber)
  );
  const compEnd = toLathePoint(
    centerToVirtualTip(centerEnd, tool.noseRadius, tool.tipNumber)
  );

  const approachX = round(side === 'OD' ? compStart.x - 2 : compStart.x + 2, 3);
  const gcode = [
    `(TAPER ${side} / R${tool.noseRadius} / TIP ${tool.tipNumber} / ${angleDeg} DEG)`,
    `G00 X${approachX.toFixed(3)} Z${(compStart.z + 2).toFixed(3)}`,
    `G01 Z${compStart.z.toFixed(3)} F${feedRate}`,
    `G01 X${compStart.x.toFixed(3)}`,
    `G01 X${compEnd.x.toFixed(3)} Z${compEnd.z.toFixed(3)}`,
  ].join('\n');

  return {
    angleDeg,
    taperLength,
    theoreticalStart: { x: startX, z: startZ },
    theoreticalEnd: { x: endX, z: endZ },
    compensatedStart: compStart,
    compensatedEnd: compEnd,
    gcode,
  };
}
