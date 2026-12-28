import { LathePoint, ToolTipNumber, Vec2 } from './types';

export const round = (val: number, decimals = 3): number => {
  if (!Number.isFinite(val)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
};

export const toVec2 = (p: LathePoint): Vec2 => ({ r: p.x / 2, z: p.z });

export const toLathePoint = (v: Vec2, decimals = 3): LathePoint => ({
  x: round(v.r * 2, decimals),
  z: round(v.z, decimals),
});

const TIP_OFFSET_UNIT: Record<ToolTipNumber, Vec2> = {
  0: { r: 0, z: 0 },
  1: { r: 1, z: 1 },
  2: { r: 1, z: -1 },
  3: { r: -1, z: -1 },
  4: { r: -1, z: 1 },
  5: { r: 0, z: 1 },
  6: { r: 1, z: 0 },
  7: { r: 0, z: -1 },
  8: { r: -1, z: 0 },
  9: { r: 0, z: 0 },
};

export function centerToVirtualTip(
  center: Vec2,
  noseRadius: number,
  tipNumber: ToolTipNumber
): Vec2 {
  const unit = TIP_OFFSET_UNIT[tipNumber];
  return {
    r: center.r + unit.r * noseRadius,
    z: center.z + unit.z * noseRadius,
  };
}

export function intersectOffsetLines(
  p1: Vec2,
  p2: Vec2,
  n1: Vec2,
  p3: Vec2,
  p4: Vec2,
  n2: Vec2,
  noseRadius: number
): Vec2 {
  const a1: Vec2 = { r: p1.r + n1.r * noseRadius, z: p1.z + n1.z * noseRadius };
  const d1: Vec2 = { r: p2.r - p1.r, z: p2.z - p1.z };

  const a2: Vec2 = { r: p3.r + n2.r * noseRadius, z: p3.z + n2.z * noseRadius };
  const d2: Vec2 = { r: p4.r - p3.r, z: p4.z - p3.z };

  const det = d1.r * d2.z - d1.z * d2.r;
  if (Math.abs(det) < 1e-9) {
    throw new Error('두 직선이 평행하여 보정 교점을 계산할 수 없습니다.');
  }

  const diffR = a2.r - a1.r;
  const diffZ = a2.z - a1.z;
  const t = (diffR * d2.z - diffZ * d2.r) / det;

  return {
    r: a1.r + t * d1.r,
    z: a1.z + t * d1.z,
  };
}

export function getOutwardNormal(p1: Vec2, p2: Vec2, side: 'OD' | 'ID'): Vec2 {
  const dr = p2.r - p1.r;
  const dz = p2.z - p1.z;
  const len = Math.hypot(dr, dz);
  if (len < 1e-9) throw new Error('선분 길이가 0입니다.');

  let nr = -dz / len;
  let nz = dr / len;

  if (Math.abs(nr) > 1e-9) {
    if ((side === 'OD' && nr < 0) || (side === 'ID' && nr > 0)) {
      nr = -nr;
      nz = -nz;
    }
  } else if (nz < 0) {
    nr = -nr;
    nz = -nz;
  }

  return { r: nr, z: nz };
}
