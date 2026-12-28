export type ToolTipNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface LathePoint {
  x: number;
  z: number;
}

export interface Vec2 {
  r: number;
  z: number;
}

export interface ToolSpec {
  noseRadius: number;
  tipNumber: ToolTipNumber;
}

export type MachiningSide = 'OD' | 'ID';
export type UnitMode = 'mm' | 'in';
