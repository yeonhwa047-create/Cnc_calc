import { round } from './noseR';

export interface MaterialPreset {
  id: string;
  name: string;
  isoGroup: 'P' | 'M' | 'K' | 'N' | 'S';
  vcTurning: number;
  vcDrill: number;
  feedFinish: number;
  feedRough: number;
  tensileMPa: number;       // 인장강도
  thermalCond: number;      // 열전도율 (W/m·K)
  deformationIndex: number; // 변형 위험 지수 (1~100)
  deformationRisk: '낮음' | '보통' | '높음';
  note: string;
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  { id: 's45c', name: 'S45C (탄소강)', isoGroup: 'P', vcTurning: 180, vcDrill: 75, feedFinish: 0.12, feedRough: 0.25, tensileMPa: 570, thermalCond: 49, deformationIndex: 28, deformationRisk: '낮음', note: '표준 탄소강, 칩 브레이킹 양호' },
  { id: 'scm440', name: 'SCM440 (합금강)', isoGroup: 'P', vcTurning: 150, vcDrill: 60, feedFinish: 0.10, feedRough: 0.22, tensileMPa: 980, thermalCond: 42, deformationIndex: 48, deformationRisk: '보통', note: '인성 높음, 절삭유 충분 공급 권장' },
  { id: 'sus304', name: 'SUS304 (스테인리스)', isoGroup: 'M', vcTurning: 120, vcDrill: 45, feedFinish: 0.10, feedRough: 0.18, tensileMPa: 520, thermalCond: 16, deformationIndex: 78, deformationRisk: '높음', note: '가공경화 및 열변형 주의, 샤프한 인서트 권장' },
  { id: 'al6061', name: 'AL6061 (알루미늄)', isoGroup: 'N', vcTurning: 350, vcDrill: 140, feedFinish: 0.12, feedRough: 0.25, tensileMPa: 310, thermalCond: 167, deformationIndex: 42, deformationRisk: '보통', note: '열팽창계수 높음, 연마급(PCD/비코팅) 추천' },
  { id: 'c3604', name: 'C3604 (쾌삭황동)', isoGroup: 'N', vcTurning: 250, vcDrill: 110, feedFinish: 0.12, feedRough: 0.25, tensileMPa: 360, thermalCond: 115, deformationIndex: 18, deformationRisk: '낮음', note: '절삭성 최상, 버(Burr) 발생 최소화' },
  { id: 'fc250', name: 'FC250 (회주철)', isoGroup: 'K', vcTurning: 160, vcDrill: 70, feedFinish: 0.12, feedRough: 0.25, tensileMPa: 250, thermalCond: 46, deformationIndex: 22, deformationRisk: '낮음', note: '분진형 칩, 건식 또는 미스트 가공 유리' },
  { id: 'ti64', name: 'Ti-6Al-4V (티타늄)', isoGroup: 'S', vcTurning: 55, vcDrill: 25, feedFinish: 0.08, feedRough: 0.15, tensileMPa: 950, thermalCond: 7, deformationIndex: 92, deformationRisk: '높음', note: '열전도율 극저, 고압 절삭유 및 저속 필수' },
];

export interface DrillMakerPreset {
  id: string;
  maker: 'ISCAR' | '대구텍' | 'Sandvik' | 'OSG';
  series: string;
  coating: string;
  vcP: number;
  vcM: number;
  vcN: number;
  feedFactor: number; // 직경 대비 이송 계수 (f = D * feedFactor)
}

export const DRILL_MAKER_PRESETS: DrillMakerPreset[] = [
  { id: 'iscar_sumo', maker: 'ISCAR', series: 'SUMOCHAM (IC908)', coating: 'TiAlN PVD', vcP: 95, vcM: 55, vcN: 160, feedFactor: 0.018 },
  { id: 'tt_top', maker: '대구텍', series: 'TOPDRILL (TT9080)', coating: 'AlTiN PVD', vcP: 90, vcM: 50, vcN: 150, feedFactor: 0.017 },
  { id: 'sv_860', maker: 'Sandvik', series: 'CoroDrill 860 (-PM)', coating: 'TiSiN/AlCrN', vcP: 110, vcM: 60, vcN: 180, feedFactor: 0.020 },
  { id: 'osg_ado', maker: 'OSG', series: 'ADO-SUS / ADO-3D', coating: 'EgiAs', vcP: 85, vcM: 55, vcN: 140, feedFactor: 0.016 },
];

export interface CuttingCalcInput {
  mode: 'TURNING' | 'DRILL' | 'MILLING';
  diameter: number;
  vc: number;
  feed: number;
  flutes?: number;
  noseRadius?: number;
}

export interface CuttingCalcResult {
  rpm: number;
  feedPerMin: number;
  ra?: number;
  rz?: number;
}

export function calculateCutting(input: CuttingCalcInput): CuttingCalcResult {
  const { mode, diameter, vc, feed, flutes = 4, noseRadius = 0.4 } = input;
  if (diameter <= 0) throw new Error('직경은 0보다 커야 합니다.');

  const rpm = Math.round((1000 * vc) / (Math.PI * diameter));
  const feedPerMin =
    mode === 'MILLING'
      ? round(rpm * feed * flutes, 1)
      : round(rpm * feed, 1);

  if (mode === 'TURNING' && noseRadius > 0) {
    const rz = round(((feed * feed) / (8 * noseRadius)) * 1000, 2);
    const ra = round(((feed * feed) / (32 * noseRadius)) * 1000, 2);
    return { rpm, feedPerMin, ra, rz };
  }

  return { rpm, feedPerMin };
}
