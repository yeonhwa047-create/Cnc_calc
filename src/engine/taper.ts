import { LathePoint, MachiningSide, ToolSpec, Vec2 } from './types';
import {
  centerToVirtualTip,
  getOutwardNormal,
  intersectOffsetLines,
  round,
  toLathePoint,
  toVec2,
} from './noseR';

export type BoundaryType = 'FACE' | 'CYL';

export interface TaperInput {
  side: MachiningSide;
  startX: number;
  endX: number;
  startZ: number;
  endZ: number;
  tool: ToolSpec;
  startBoundary?: BoundaryType;
  endBoundary?: BoundaryType;
  zMargin?: number;
  stockAllowance?: number; // Rgh 여유 (편측 반경 mm)
  reverseNose?: boolean;
  feedRate?: number;
}

export interface TaperResult {
  angleDeg: number;
  taperLength: number;
  deltaZ: number;
  deltaX: number;
  theoreticalStart: LathePoint;
  theoreticalEnd: LathePoint;
  compensatedStart: LathePoint;
  compensatedEnd: LathePoint;
  gcode: string;
}

export function calculateTaper(input: TaperInput): TaperResult {
  const {
    side,
    startX,
    endX,
    startZ,
    endZ,
    tool,
    startBoundary = 'FACE',
    endBoundary = 'CYL',
    zMargin = 0,
    stockAllowance = 0,
    reverseNose = false,
    feedRate = 0.15,
  } = input;

  const effSide: MachiningSide = reverseNose ? (side === 'OD' ? 'ID' : 'OD') : side;
  const xOffset = effSide === 'OD' ? stockAllowance * 2 : -stockAllowance * 2;
  const pStart = toVec2({ x: startX + xOffset, z: startZ + zMargin });
  const pEnd = toVec2({ x: endX + xOffset, z: endZ + zMargin });

  const dr = Math.abs(pEnd.r - pStart.r);
  const dz = Math.abs(pEnd.z - pStart.z);
  if (dr < 1e-6 || dz < 1e-6) {
    throw new Error('시작점(T1)과 끝점(T2)의 X, Z 값이 서로 달라야 테이퍼를 계산할 수 있습니다.');
  }

  const angleDeg = round((Math.atan2(dr, dz) * 180) / Math.PI, 4);
  const taperLength = round(Math.hypot(dr, dz), 3);

  const zDir = startZ >= endZ ? 1 : -1;
  const rSign = effSide === 'OD' ? 1 : -1;

  // 시작 경계선 (FACE: 수직 단면, CYL: 수평 원통)
  const startP1: Vec2 =
    startBoundary === 'FACE'
      ? { r: pStart.r - 10, z: pStart.z }
      : { r: pStart.r, z: pStart.z + 10 * zDir };
  const startP2: Vec2 =
    startBoundary === 'FACE'
      ? { r: pStart.r + 10, z: pStart.z }
      : { r: pStart.r, z: pStart.z };
  const startNormal: Vec2 =
    startBoundary === 'FACE' ? { r: 0, z: zDir } : { r: rSign, z: 0 };

  // 끝 경계선 (CYL: 수평 원통, FACE: 수직 단면)
  const endP1: Vec2 =
    endBoundary === 'CYL'
      ? { r: pEnd.r, z: pEnd.z }
      : { r: pEnd.r - 10, z: pEnd.z };
  const endP2: Vec2 =
    endBoundary === 'CYL'
      ? { r: pEnd.r, z: pEnd.z - 10 * zDir }
      : { r: pEnd.r + 10, z: pEnd.z };
  const endNormal: Vec2 =
    endBoundary === 'CYL' ? { r: rSign, z: 0 } : { r: 0, z: zDir };

  const taperNormal = getOutwardNormal(pStart, pEnd, effSide);

  const centerStart = intersectOffsetLines(
    startP1, startP2, startNormal,
    pStart, pEnd, taperNormal,
    tool.noseRadius
  );
  const centerEnd = intersectOffsetLines(
    pStart, pEnd, taperNormal,
    endP1, endP2, endNormal,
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
    `G00 X${approachX.toFixed(3)} Z${(compStart.z + 2 * zDir).toFixed(3)}`,
    `G01 Z${compStart.z.toFixed(3)} F${feedRate}`,
    `G01 X${compStart.x.toFixed(3)}`,
    `G01 X${compEnd.x.toFixed(3)} Z${compEnd.z.toFixed(3)}`,
  ].join('\n');

  return {
    angleDeg,
    taperLength,
    deltaZ: round(dz, 3),
    deltaX: round(Math.abs(endX - startX), 3),
    theoreticalStart: { x: startX, z: startZ },
    theoreticalEnd: { x: endX, z: endZ },
    compensatedStart: compStart,
    compensatedEnd: compEnd,
    gcode,
  };
}

export interface DoubleTaperInput {
  side: MachiningSide;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  x3: number;
  z3: number;
  tool: ToolSpec;
  feedRate?: number;
}

export interface DoubleTaperResult {
  angle1: number;
  angle2: number;
  p1Comp: LathePoint;
  p2Comp: LathePoint;
  p3Comp: LathePoint;
  gcode: string;
}

export function calculateDoubleTaper(input: DoubleTaperInput): DoubleTaperResult {
  const { side, x1, z1, x2, z2, x3, z3, tool, feedRate = 0.15 } = input;
  const v1 = toVec2({ x: x1, z: z1 });
  const v2 = toVec2({ x: x2, z: z2 });
  const v3 = toVec2({ x: x3, z: z3 });

  const angle1 = round((Math.atan2(Math.abs(v2.r - v1.r), Math.abs(v2.z - v1.z)) * 180) / Math.PI, 3);
  const angle2 = round((Math.atan2(Math.abs(v3.r - v2.r), Math.abs(v3.z - v2.z)) * 180) / Math.PI, 3);

  const faceP1: Vec2 = { r: v1.r - 10, z: v1.z };
  const faceP2: Vec2 = { r: v1.r + 10, z: v1.z };
  const faceN: Vec2 = { r: 0, z: 1 };

  const n1 = getOutwardNormal(v1, v2, side);
  const n2 = getOutwardNormal(v2, v3, side);

  const cylP1: Vec2 = { r: v3.r, z: v3.z };
  const cylP2: Vec2 = { r: v3.r, z: v3.z - 10 };
  const cylN: Vec2 = { r: side === 'OD' ? 1 : -1, z: 0 };

  const c1 = intersectOffsetLines(faceP1, faceP2, faceN, v1, v2, n1, tool.noseRadius);
  const c2 = intersectOffsetLines(v1, v2, n1, v2, v3, n2, tool.noseRadius);
  const c3 = intersectOffsetLines(v2, v3, n2, cylP1, cylP2, cylN, tool.noseRadius);

  const p1Comp = toLathePoint(centerToVirtualTip(c1, tool.noseRadius, tool.tipNumber));
  const p2Comp = toLathePoint(centerToVirtualTip(c2, tool.noseRadius, tool.tipNumber));
  const p3Comp = toLathePoint(centerToVirtualTip(c3, tool.noseRadius, tool.tipNumber));

  const approachX = round(side === 'OD' ? p1Comp.x - 2 : p1Comp.x + 2, 3);
  const gcode = [
    `(DOUBLE TAPER ${side} / R${tool.noseRadius} / TIP ${tool.tipNumber})`,
    `G00 X${approachX.toFixed(3)} Z${(p1Comp.z + 2).toFixed(3)}`,
    `G01 Z${p1Comp.z.toFixed(3)} F${feedRate}`,
    `G01 X${p1Comp.x.toFixed(3)}`,
    `G01 X${p2Comp.x.toFixed(3)} Z${p2Comp.z.toFixed(3)}`,
    `G01 X${p3Comp.x.toFixed(3)} Z${p3Comp.z.toFixed(3)}`,
  ].join('\n');

  return { angle1, angle2, p1Comp, p2Comp, p3Comp, gcode };
}
