import { describe, it, expect } from 'vitest';
import { calculateTaper, calculateDoubleTaper } from '../taper';
import { calculateMultiRoundType } from '../multiRound';

describe('Open CNC Calc v4 Core Verification', () => {
  it('외경 45도 테이퍼 (R0.8, 인선 3번) 정확도 검증', () => {
    const res = calculateTaper({
      side: 'OD',
      startX: 40,
      endX: 50,
      startZ: 0,
      endZ: -5,
      tool: { noseRadius: 0.8, tipNumber: 3 },
    });
    expect(res.angleDeg).toBe(45);
    expect(res.compensatedStart.x).toBeCloseTo(39.063, 3);
    expect(res.compensatedEnd.z).toBeCloseTo(-5.469, 3);
  });

  it('2중 테이퍼 계산 검증', () => {
    const res = calculateDoubleTaper({
      side: 'OD',
      x1: 30, z1: 0,
      x2: 40, z2: -10,
      x3: 50, z3: -15,
      tool: { noseRadius: 0.4, tipNumber: 3 },
    });
    expect(res.angle1).toBeCloseTo(26.565, 2);
    expect(res.angle2).toBeCloseTo(45, 2);
  });

  it('다중 라운드 TYPE 계산 검증', () => {
    const res = calculateMultiRoundType({
      typeId: 5,
      d1: 20, d2: 50, mainR: 15, cornerR1: 3, cornerR2: 3, lengthL: 25, noseR: 0.4,
    });
    expect(res.gcode).toContain('G02');
    expect(res.points.length).toBeGreaterThan(2);
  });
});
