export type ToolTipNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface LathePoint {
  x: number; // 직경 (Diameter, mm)
  z: number; // 길이 (mm)
}

export interface Vec2 {
  r: number; // 반경 (X / 2)
  z: number;
}

export interface ToolSpec {
  noseRadius: number;
  tipNumber: ToolTipNumber;
}

export type MachiningSide = 'OD' | 'ID';
