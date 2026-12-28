import { round } from './noseR';

export interface TriangleInput {
  baseZ?: number;
  heightR?: number;
  hypotenuse?: number;
  angleDeg?: number;
}

export interface TriangleResult {
  baseZ: number;
  heightR: number;
  deltaX: number;
  hypotenuse: number;
  angleDeg: number;
  complementDeg: number;
}

export function solveRightTriangle(input: TriangleInput): TriangleResult {
  const { baseZ, heightR, hypotenuse, angleDeg } = input;
  let a = baseZ && baseZ > 0 ? baseZ : undefined;
  let b = heightR && heightR > 0 ? heightR : undefined;
  let c = hypotenuse && hypotenuse > 0 ? hypotenuse : undefined;
  let deg = angleDeg && angleDeg > 0 && angleDeg < 90 ? angleDeg : undefined;

  if (a !== undefined && b !== undefined) {
    c = Math.hypot(a, b);
    deg = (Math.atan2(b, a) * 180) / Math.PI;
  } else if (a !== undefined && deg !== undefined) {
    const rad = (deg * Math.PI) / 180;
    b = a * Math.tan(rad);
    c = a / Math.cos(rad);
  } else if (b !== undefined && deg !== undefined) {
    const rad = (deg * Math.PI) / 180;
    a = b / Math.tan(rad);
    c = b / Math.sin(rad);
  } else if (c !== undefined && deg !== undefined) {
    const rad = (deg * Math.PI) / 180;
    a = c * Math.cos(rad);
    b = c * Math.sin(rad);
  } else if (c !== undefined && a !== undefined) {
    if (c <= a) throw new Error('빗변은 밑변(Z)보다 커야 합니다.');
    b = Math.sqrt(c * c - a * a);
    deg = (Math.atan2(b, a) * 180) / Math.PI;
  } else if (c !== undefined && b !== undefined) {
    if (c <= b) throw new Error('빗변은 높이(R)보다 커야 합니다.');
    a = Math.sqrt(c * c - b * b);
    deg = (Math.atan2(b, a) * 180) / Math.PI;
  } else {
    throw new Error('최소 2개 이상의 값을 입력해 주세요.');
  }

  return {
    baseZ: round(a, 3),
    heightR: round(b, 3),
    deltaX: round(b * 2, 3),
    hypotenuse: round(c, 3),
    angleDeg: round(deg, 4),
    complementDeg: round(90 - deg, 4),
  };
}
