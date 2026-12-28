import { describe, it, expect } from 'vitest';
import { calculateTaper } from '../taper';
import { generateBatchNc, DEFAULT_CAD_PROJECT } from '../../cad/cadEngine';

describe('Open CNC Calc Core Verification', () => {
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

  it('Smart CAD/CAM 일괄 NC 생성 검증', () => {
    const nc = generateBatchNc(DEFAULT_CAD_PROJECT);
    expect(nc.gcode).toContain('G71');
    expect(nc.gcode).toContain('G70 P100 Q200');
    expect(nc.steps.length).toBeGreaterThan(5);
  });
});
