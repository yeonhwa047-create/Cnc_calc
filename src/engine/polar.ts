import { round } from './noseR';

export interface PolarPolygonInput {
  sides: number;
  acrossFlats: number;
  toolDia: number;
  zDepth: number;
  feedRate: number;
}

export interface PolarVertex {
  x: number;
  c: number;
  rawX: number;
  rawY: number;
}

export interface PolarPolygonResult {
  circumRadius: number;
  effectiveRadius: number;
  vertices: PolarVertex[];
  gcode: string;
}

export function calculatePolarPolygon(input: PolarPolygonInput): PolarPolygonResult {
  const { sides, acrossFlats, toolDia, zDepth, feedRate } = input;
  if (sides < 3) throw new Error('다각형은 최소 3각형 이상이어야 합니다.');

  const rTool = toolDia / 2;
  const halfS = acrossFlats / 2;
  const circumRadius = round(halfS / Math.cos(Math.PI / sides), 3);
  const effectiveRadius = round((halfS + rTool) / Math.cos(Math.PI / sides), 3);

  const vertices: PolarVertex[] = [];
  for (let i = 0; i < sides; i++) {
    const theta = (2 * Math.PI * i) / sides + Math.PI / sides;
    const rawX = effectiveRadius * Math.cos(theta);
    const rawY = effectiveRadius * Math.sin(theta);
    vertices.push({
      x: round(rawX * 2, 3),
      c: round(rawY, 3),
      rawX: round(rawX, 3),
      rawY: round(rawY, 3),
    });
  }

  const approachX = round((effectiveRadius + 5) * 2, 3);
  const first = vertices[0];

  const lines = [
    `(TURN-MILL POLAR ${sides}-GON / S=${acrossFlats} / EM D${toolDia})`,
    `G98 G18`,
    `M28 (C-AXIS ON)`,
    `G00 C0.0`,
    `G00 X${approachX.toFixed(3)} Z2.000`,
    `G01 Z${zDepth.toFixed(3)} F${feedRate}`,
    `G12.1 (POLAR INTERPOLATION ON)`,
    `G01 X${first.x.toFixed(3)} C${first.c.toFixed(3)} F${feedRate}`,
    ...vertices.slice(1).map((v) => `G01 X${v.x.toFixed(3)} C${v.c.toFixed(3)}`),
    `G01 X${first.x.toFixed(3)} C${first.c.toFixed(3)}`,
    `G13.1 (POLAR INTERPOLATION OFF)`,
    `G00 Z10.000`,
  ];

  return {
    circumRadius,
    effectiveRadius,
    vertices,
    gcode: lines.join('\n'),
  };
}
