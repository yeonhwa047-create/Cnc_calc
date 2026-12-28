import { round } from './noseR';

export interface MaterialPreset {
  id: string;
  name: string;
  isoGroup: 'P' | 'M' | 'K' | 'N' | 'S';
  vcTurning: number;
  vcDrill: number;
  feedFinish: number;
  feedRough: number;
  deformationRisk: '낮음' | '보통' | '높음';
  note: string;
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  { id: 's45c', name: 'S45C (탄소강)', isoGroup: 'P', vcTurning: 180, vcDrill: 75, feedFinish: 0.12, feedRough: 0.25, deformationRisk: '낮음', note: '표준 탄소강, 칩 브레이킹 양호' },
  { id: 'scm440', name: 'SCM440 (합금강)', isoGroup: 'P', vcTurning: 150, vcDrill: 60, feedFinish: 0.10, feedRough: 0.22, deformationRisk: '보통', note: '인성 높음, 절삭유 충분 공급 권장' },
  { id: 'sus304', name: 'SUS304 (스테인리스)', isoGroup: 'M', vcTurning: 120, vcDrill: 45, feedFinish: 0.10, feedRough: 0.18, deformationRisk: '높음', note: '가공경화 및 열변형 주의, 샤프한 인서트 권장' },
  { id: 'al6061', name: 'AL6061 (알루미늄)', isoGroup: 'N', vcTurning: 350, vcDrill: 140, feedFinish: 0.12, feedRough: 0.25, deformationRisk: '보통', note: '구성인선 방지 위해 연마급(PCD/비코팅) 추천' },
  { id: 'c3604', name: 'C3604 (쾌삭황동)', isoGroup: 'N', vcTurning: 250, vcDrill: 110, feedFinish: 0.12, feedRough: 0.25, deformationRisk: '낮음', note: '절삭성 최상, 버(Burr) 발생 최소화' },
  { id: 'fc250', name: 'FC250 (회주철)', isoGroup: 'K', vcTurning: 160, vcDrill: 70, feedFinish: 0.12, feedRough: 0.25, deformationRisk: '낮음', note: '분진형 칩, 건식 또는 미스트 가공 유리' },
  { id: 'ti64', name: 'Ti-6Al-4V (티타늄)', isoGroup: 'S', vcTurning: 55, vcDrill: 25, feedFinish: 0.08, feedRough: 0.15, deformationRisk: '높음', note: '열전도율 극저, 고압 절삭유 및 저속 필수' },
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
