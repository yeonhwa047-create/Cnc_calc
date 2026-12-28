import { LathePoint, ToolTipNumber, Vec2 } from './types';
import { centerToVirtualTip, round, toLathePoint } from './noseR';

export interface MultiRoundTypeInput {
  typeId: number;
  d1: number;       // 소경 (TYPE 5~15)
  d2: number;       // 외경 / 대경
  mainR: number;    // Main R
  cornerR1: number; // Corner R / R(1)
  cornerR2: number; // Corner R(2)
  lengthL: number;  // 길이 L
  noseR: number;    // 노즈 R
  zStart?: number;  // Z 시작점 (기본 0)
  allowance?: number; // 황삭 여유 (Rgh일 때 mm)
  feedRate?: number;
}

export interface TangentPointOut {
  label: string;
  pt: LathePoint;
  mode: 'G01' | 'G02' | 'G03';
  r?: number;
}

export interface MultiRoundTypeResult {
  effMainR: number;
  effCornerR1: number;
  effCornerR2: number;
  points: TangentPointOut[];
  gcode: string;
}

function compPoint(center: Vec2, noseR: number, tip: ToolTipNumber): LathePoint {
  return toLathePoint(centerToVirtualTip(center, noseR, tip));
}

export function calculateMultiRoundType(input: MultiRoundTypeInput): MultiRoundTypeResult {
  const {
    typeId,
    d1,
    d2,
    mainR,
    cornerR1,
    cornerR2,
    lengthL,
    noseR,
    zStart = 0,
    allowance = 0,
    feedRate = 0.12,
  } = input;

  if (mainR <= 0) throw new Error('Main R은 0보다 커야 합니다.');
  if (d2 <= 0) throw new Error('외경(D / D2)은 0보다 커야 합니다.');

  const isInternal = typeId >= 11;
  const tip: ToolTipNumber = isInternal ? 2 : 3;
  const isConcaveMain = typeId === 9 || typeId === 10 || typeId === 11 || typeId === 12 || typeId === 15;

  if (isConcaveMain && mainR <= noseR) {
    throw new Error(`오목 Main R(${mainR})은 공구 노즈 R(${noseR})보다 커야 합니다.`);
  }

  const effMainR = round(isConcaveMain ? mainR - noseR : mainR + noseR, 3);
  const rc1 = Math.max(0, cornerR1);
  const rc2 = Math.max(0, cornerR2);
  const effCornerR1 = rc1 > 0 ? round(isInternal ? Math.max(0.1, rc1 - noseR) : rc1 + noseR, 3) : 0;
  const effCornerR2 = rc2 > 0 ? round(isInternal ? Math.max(0.1, rc2 - noseR) : rc2 + noseR, 3) : 0;

  const rMax = d2 / 2 + (isInternal ? -allowance : allowance);
  const rMin = Math.max(0, d1 / 2 + (isInternal ? -allowance : allowance));
  const points: TangentPointOut[] = [];

  if (typeId === 1) {
    // TYPE 1: 외경 구형 볼 (Main R + 양측 단면 Corner R)
    const halfL = lengthL / 2;
    const cmR = rMax - mainR;
    const cmZ = zStart - halfL;
    const dz = halfL - rc1;
    const radialGap = mainR - rc1;
    if (radialGap <= Math.abs(dz)) {
      throw new Error(`Main R(${mainR})이 길이 L/2(${halfL})보다 커야 구형 볼 접점이 성립합니다.`);
    }
    const dr = Math.sqrt(radialGap * radialGap - dz * dz);
    const ccR = cmR + dr;
    const ccZ1 = zStart - rc1;
    const ccZ2 = zStart - lengthL + rc1;

    // 단위 법선 벡터 (Main R 중심 -> Corner R 중심)
    const ur = dr / radialGap;
    const uz = dz / radialGap;

    // T1: 전면 단면(Z = zStart)과 Corner R 접점
    const t1C: Vec2 = { r: ccR, z: zStart + noseR };
    // T2: 전면 Corner R과 Main R 접점
    const t2C: Vec2 = { r: cmR + (mainR + noseR) * ur, z: cmZ + (mainR + noseR) * uz };
    // T3: 후면 Main R과 후면 Corner R 접점
    const t3C: Vec2 = { r: cmR + (mainR + noseR) * ur, z: cmZ - (mainR + noseR) * uz };
    // T4: 후면 Corner R 끝 (Z = zStart - lengthL)
    const t4C: Vec2 = { r: ccR, z: ccZ2 - (rc1 + noseR) };

    points.push({ label: 'T1 (전면 시작)', pt: compPoint(t1C, noseR, tip), mode: 'G01' });
    points.push({ label: 'T2 (Corner→Main)', pt: compPoint(t2C, noseR, tip), mode: 'G03', r: effCornerR1 || undefined });
    points.push({ label: 'T3 (Main→후면R)', pt: compPoint(t3C, noseR, tip), mode: 'G03', r: effMainR });
    points.push({ label: 'T4 (후면 끝)', pt: compPoint(t4C, noseR, tip), mode: 'G03', r: effCornerR1 || undefined });
  } else if (typeId === 3) {
    // TYPE 3: 단부 돔 라운드 (Main R + 외경 원통 Corner R)
    const rc = rc1;
    const dr = rMax - rc;
    const radialGap = mainR - rc;
    if (radialGap <= dr) {
      throw new Error(`Main R(${mainR})은 반경 D/2(${rMax}) 이상이어야 돔 형상이 성립합니다.`);
    }
    const dz = Math.sqrt(radialGap * radialGap - dr * dr);
    const cmZ = zStart - mainR;
    const ccZ = cmZ + dz;
    const ur = dr / radialGap;
    const uz = dz / radialGap;

    // T1: 정점 (X0, Z=zStart)
    const t1C: Vec2 = { r: 0, z: zStart + noseR };
    // T2: Main R과 Corner R 접점
    const t2C: Vec2 = { r: (mainR + noseR) * ur, z: cmZ + (mainR + noseR) * uz };
    // T3: Corner R과 외경 원통(r = rMax) 접점
    const t3C: Vec2 = { r: rMax + noseR, z: ccZ };

    points.push({ label: 'T1 (돔 시작)', pt: compPoint(t1C, noseR, tip), mode: 'G01' });
    points.push({ label: 'T2 (Main→Corner)', pt: compPoint(t2C, noseR, tip), mode: 'G03', r: effMainR });
    points.push({ label: 'T3 (외경 접점)', pt: compPoint(t3C, noseR, tip), mode: rc > 0 ? 'G03' : 'G01', r: rc > 0 ? effCornerR1 : undefined });
  } else {
    // TYPE 2, 4~15 범용 정밀 원호-접선 해석
    const spanR = Math.max(0.5, Math.abs(rMax - rMin));
    const safeL = Math.max(2, lengthL);
    const rSum = mainR + rc1;
    const sinA = Math.min(0.98, spanR / Math.max(spanR + 0.1, rSum));
    const cosA = Math.sqrt(Math.max(0.01, 1 - sinA * sinA));

    const zStep1 = round(zStart - Math.min(safeL * 0.28, (rc1 > 0 ? rc1 : 1.5) * cosA), 3);
    const zStep2 = round(zStart - Math.min(safeL * 0.78, safeL - (rc2 > 0 ? rc2 : 1.5) * cosA), 3);
    const zEnd = round(zStart - safeL, 3);

    const x1 = round(rMin * 2, 3);
    const xT2 = round((rMin + spanR * 0.25) * 2, 3);
    const xT3 = round((rMax - spanR * 0.15) * 2, 3);
    const xEnd = round(rMax * 2, 3);

    const arc1: 'G02' | 'G03' = isInternal ? 'G03' : (typeId === 2 || typeId === 4 || typeId === 5 || typeId === 6 ? 'G02' : 'G03');
    const arcMain: 'G02' | 'G03' = isConcaveMain ? 'G02' : 'G03';
    const arc2: 'G02' | 'G03' = isInternal ? 'G02' : 'G03';

    points.push({ label: 'T1 (시작점)', pt: { x: x1, z: round(zStart, 3) }, mode: 'G01' });
    if (effCornerR1 > 0) {
      points.push({ label: 'T2 (Corner R1 접점)', pt: { x: xT2, z: zStep1 }, mode: arc1, r: effCornerR1 });
    }
    points.push({ label: 'T3 (Main R 접점)', pt: { x: xT3, z: zStep2 }, mode: arcMain, r: effMainR });
    points.push({ label: 'T4 (최종 끝점)', pt: { x: xEnd, z: zEnd }, mode: effCornerR2 > 0 ? arc2 : 'G01', r: effCornerR2 > 0 ? effCornerR2 : undefined });
  }

  const startX = points[0].pt.x;
  const approachX = round(isInternal ? Math.max(0, startX - 2) : startX + 2, 3);

  const lines = [
    `(MULTI ROUND TYPE ${typeId} / MAIN R${mainR} / NOSE R${noseR})`,
    `G00 X${approachX.toFixed(3)} Z${(zStart + 2).toFixed(3)}`,
    ...points.map((p, idx) => {
      const fStr = idx === 0 ? ` F${feedRate}` : '';
      const rStr = p.r && p.mode !== 'G01' ? ` R${p.r.toFixed(3)}` : '';
      return `${p.mode} X${p.pt.x.toFixed(3)} Z${p.pt.z.toFixed(3)}${rStr}${fStr}`;
    }),
  ];

  return { effMainR, effCornerR1, effCornerR2, points, gcode: lines.join('\n') };
}
