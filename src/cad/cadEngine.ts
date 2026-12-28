import { MATERIAL_PRESETS } from '../engine/cutting';
import { round } from '../engine/noseR';

export type SegmentType = 'LINE' | 'ARC_CW' | 'ARC_CCW';

export interface CadSegment {
  id: string;
  type: SegmentType;
  x: number;         // 목표 직경 X (mm)
  z: number;         // 목표 위치 Z (mm)
  radius?: number;   // 원호 R (ARC일 때)
  cornerC?: number;  // 끝점 코너 모따기 C
  cornerR?: number;  // 끝점 코너 라운드 R
}

export interface CadProject {
  startX: number;
  startZ: number;
  segments: CadSegment[];
  ghostSegments: CadSegment[];
  stockDia: number;
  stockLen: number;
  materialId: string;
  // 공정 설정
  useFacing: boolean;
  useDrill: boolean;
  drillDia: number;
  drillDepth: number;
  useRoughFinish: boolean;
  roughDepthU: number;
  finishAllowanceX: number;
  finishAllowanceZ: number;
  noseR: number;
  useGroove: boolean;
  grooveZ: number;
  grooveWidth: number;
  grooveBottomX: number;
}

export interface ToolpathStep {
  mode: 'G00' | 'G01' | 'G02' | 'G03';
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  r?: number;
  process: string;
}

export interface BatchNcResult {
  gcode: string;
  steps: ToolpathStep[];
  raEstimate: number;
  vc: number;
  feedFinish: number;
}

export const SAMPLE_PROJECTS: { name: string; project: Partial<CadProject> }[] = [
  {
    name: '단차 샤프트 (기본)',
    project: {
      startX: 0,
      startZ: 0,
      stockDia: 55,
      stockLen: 65,
      segments: [
        { id: 's1', type: 'LINE', x: 24, z: 0, cornerC: 1.5 },
        { id: 's2', type: 'LINE', x: 24, z: -18, cornerR: 2 },
        { id: 's3', type: 'LINE', x: 38, z: -18, cornerC: 1.0 },
        { id: 's4', type: 'LINE', x: 38, z: -38 },
        { id: 's5', type: 'LINE', x: 50, z: -46 },
        { id: 's6', type: 'LINE', x: 50, z: -60 },
      ],
      useFacing: true,
      useDrill: true,
      drillDia: 10,
      drillDepth: -25,
      useRoughFinish: true,
      useGroove: true,
      grooveZ: -35,
      grooveWidth: 3,
      grooveBottomX: 32,
    },
  },
  {
    name: '테이퍼 + R 노즐',
    project: {
      startX: 0,
      startZ: 0,
      stockDia: 60,
      stockLen: 55,
      segments: [
        { id: 'n1', type: 'LINE', x: 20, z: 0, cornerR: 2 },
        { id: 'n2', type: 'LINE', x: 32, z: -15 },
        { id: 'n3', type: 'ARC_CCW', x: 48, z: -30, radius: 16 },
        { id: 'n4', type: 'LINE', x: 48, z: -45, cornerC: 1.5 },
        { id: 'n5', type: 'LINE', x: 56, z: -45 },
        { id: 'n6', type: 'LINE', x: 56, z: -52 },
      ],
      useFacing: true,
      useDrill: true,
      drillDia: 12,
      drillDepth: -30,
      useRoughFinish: true,
      useGroove: false,
    },
  },
];

export const DEFAULT_CAD_PROJECT: CadProject = {
  startX: 0,
  startZ: 0,
  segments: SAMPLE_PROJECTS[0].project.segments!,
  ghostSegments: [],
  stockDia: 55,
  stockLen: 65,
  materialId: 's45c',
  useFacing: true,
  useDrill: true,
  drillDia: 10,
  drillDepth: -25,
  useRoughFinish: true,
  roughDepthU: 1.5,
  finishAllowanceX: 0.4,
  finishAllowanceZ: 0.1,
  noseR: 0.4,
  useGroove: true,
  grooveZ: -35,
  grooveWidth: 3,
  grooveBottomX: 32,
};

export function generateBatchNc(proj: CadProject): BatchNcResult {
  const mat = MATERIAL_PRESETS.find((m) => m.id === proj.materialId) || MATERIAL_PRESETS[0];
  const vc = mat.vcTurning;
  const feedRough = mat.feedRough;
  const feedFinish = mat.feedFinish;
  const raEstimate = round(((feedFinish * feedFinish) / (32 * Math.max(proj.noseR, 0.2))) * 1000, 2);

  const lines: string[] = [
    `%`,
    `O0001 (OPEN CNC CALC - SMART CAD/CAM LITE)`,
    `(MATERIAL: ${mat.name} / STOCK D${proj.stockDia}xL${proj.stockLen})`,
    `(ESTIMATED FINISH Ra: ${raEstimate} um / NOSE R${proj.noseR})`,
    `G21 G40 G99 G97`,
    ``,
  ];

  const steps: ToolpathStep[] = [];
  let curX = proj.stockDia + 4;
  let curZ = 5;

  const pushStep = (
    mode: ToolpathStep['mode'],
    toX: number,
    toZ: number,
    process: string,
    r?: number
  ) => {
    steps.push({ mode, fromX: curX, fromZ: curZ, toX, toZ, r, process });
    curX = toX;
    curZ = toZ;
  };

  // 1. 단면 가공
  if (proj.useFacing) {
    lines.push(`(=== 1. FACING ===)`);
    lines.push(`T0101 (OD ROUGH/FACE)`);
    lines.push(`G50 S2000`);
    lines.push(`G96 S${vc} M03`);
    lines.push(`M08`);
    lines.push(`G00 X${(proj.stockDia + 2).toFixed(3)} Z0.000`);
    lines.push(`G01 X-1.000 F${feedFinish}`);
    lines.push(`G00 Z2.000`);
    lines.push(`G00 X${(proj.stockDia + 4).toFixed(3)}`);
    lines.push(``);

    pushStep('G00', proj.stockDia + 2, 0, 'FACING');
    pushStep('G01', 0, 0, 'FACING');
    pushStep('G00', proj.stockDia + 4, 2, 'FACING');
  }

  // 2. 드릴링 (G83)
  if (proj.useDrill && proj.drillDia > 0) {
    const drillRpm = Math.min(2500, Math.round((1000 * mat.vcDrill) / (Math.PI * proj.drillDia)));
    lines.push(`(=== 2. DRILLING D${proj.drillDia} ===)`);
    lines.push(`T0202 (DRILL D${proj.drillDia})`);
    lines.push(`G97 S${drillRpm} M03`);
    lines.push(`G00 X0.000 Z5.000`);
    lines.push(`G83 Z${proj.drillDepth.toFixed(3)} Q3000 R2.0 F0.12`);
    lines.push(`G80`);
    lines.push(`G00 Z20.000`);
    lines.push(``);

    pushStep('G00', 0, 5, 'DRILL');
    pushStep('G01', 0, proj.drillDepth, 'DRILL');
    pushStep('G00', 0, 5, 'DRILL');
  }

  // 3. 외경 황삭(G71) & 정삭(G70)
  if (proj.useRoughFinish && proj.segments.length > 0) {
    lines.push(`(=== 3. OD ROUGHING G71 & FINISHING G70 ===)`);
    lines.push(`T0101 (OD ROUGH)`);
    lines.push(`G50 S2200`);
    lines.push(`G96 S${vc} M03`);
    lines.push(`G00 X${(proj.stockDia + 2).toFixed(3)} Z2.000`);
    lines.push(`G71 U${proj.roughDepthU.toFixed(2)} R0.5`);
    lines.push(
      `G71 P100 Q200 U${proj.finishAllowanceX.toFixed(2)} W${proj.finishAllowanceZ.toFixed(2)} F${feedRough}`
    );

    // 시뮬레이션용 간략 황삭 패스 생성
    const minSegX = Math.min(...proj.segments.map((s) => s.x));
    const maxNegZ = Math.min(...proj.segments.map((s) => s.z));
    for (let passX = proj.stockDia - proj.roughDepthU * 2; passX > Math.max(minSegX, 10); passX -= proj.roughDepthU * 2) {
      // 해당 X에 걸리는 최대 Z 찾기
      let stopZ = maxNegZ;
      for (const seg of proj.segments) {
        if (seg.x > passX) {
          stopZ = Math.max(stopZ, seg.z);
          break;
        }
      }
      pushStep('G00', passX, 2, 'ROUGH');
      pushStep('G01', passX, stopZ, 'ROUGH');
      pushStep('G00', passX + 1.5, 2, 'ROUGH');
    }

    // 형상 블록 N100 ~ N200
    lines.push(`N100 G00 X${proj.startX.toFixed(3)}`);
    lines.push(`G01 Z${proj.startZ.toFixed(3)} F${feedFinish}`);
    pushStep('G00', proj.startX, 2, 'FINISH');
    pushStep('G01', proj.startX, proj.startZ, 'FINISH');

    proj.segments.forEach((seg, idx) => {
      const isLast = idx === proj.segments.length - 1;
      const prefix = isLast ? 'N200 ' : '';
      const cornerStr =
        seg.cornerC && seg.cornerC > 0
          ? ` ,C${seg.cornerC.toFixed(2)}`
          : seg.cornerR && seg.cornerR > 0
          ? ` ,R${seg.cornerR.toFixed(2)}`
          : '';

      if (seg.type === 'LINE') {
        lines.push(`${prefix}G01 X${seg.x.toFixed(3)} Z${seg.z.toFixed(3)}${cornerStr}`);
        pushStep('G01', seg.x, seg.z, 'FINISH');
      } else {
        const gArc = seg.type === 'ARC_CW' ? 'G02' : 'G03';
        const rVal = seg.radius || 5;
        lines.push(`${prefix}${gArc} X${seg.x.toFixed(3)} Z${seg.z.toFixed(3)} R${rVal.toFixed(3)}`);
        pushStep(gArc, seg.x, seg.z, 'FINISH', rVal);
      }
    });

    lines.push(`G00 X${(proj.stockDia + 5).toFixed(3)} Z5.000`);
    lines.push(``);
    lines.push(`T0303 (OD FINISH / NOSE R${proj.noseR})`);
    lines.push(`G50 S2500`);
    lines.push(`G96 S${Math.round(vc * 1.15)} M03`);
    lines.push(`G00 X${(proj.stockDia + 2).toFixed(3)} Z2.000`);
    lines.push(`G70 P100 Q200`);
    lines.push(`G00 X100.000 Z50.000`);
    lines.push(``);

    pushStep('G00', proj.stockDia + 5, 5, 'FINISH');
  }

  // 4. 외경 홈가공 (G75)
  if (proj.useGroove) {
    lines.push(`(=== 4. OD GROOVING G75 ===)`);
    lines.push(`T0404 (GROOVE W${proj.grooveWidth})`);
    lines.push(`G97 S900 M03`);
    lines.push(`G00 X${(proj.stockDia + 2).toFixed(3)} Z${proj.grooveZ.toFixed(3)}`);
    lines.push(`G75 R0.5`);
    lines.push(
      `G75 X${proj.grooveBottomX.toFixed(3)} Z${(proj.grooveZ - Math.max(0, proj.grooveWidth - 3)).toFixed(3)} P1500 Q2000 F0.06`
    );
    lines.push(`G00 X${(proj.stockDia + 5).toFixed(3)}`);
    lines.push(``);

    pushStep('G00', proj.stockDia + 2, proj.grooveZ, 'GROOVE');
    pushStep('G01', proj.grooveBottomX, proj.grooveZ, 'GROOVE');
    pushStep('G00', proj.stockDia + 5, proj.grooveZ, 'GROOVE');
  }

  lines.push(`M09`);
  lines.push(`M05`);
  lines.push(`G28 U0. W0.`);
  lines.push(`M30`);
  lines.push(`%`);

  return {
    gcode: lines.join('\n'),
    steps,
    raEstimate,
    vc,
    feedFinish,
  };
}
