import React from 'react';
import {
  Layers,
  ChevronRight,
  Compass,
  CircleDot,
  Gauge,
  Triangle,
  Wrench,
  Hexagon,
} from 'lucide-react';

export type ScreenId =
  | 'home'
  | 'cadcam'
  | 'taper'
  | 'round'
  | 'cutting'
  | 'triangle'
  | 'thread'
  | 'polar';

interface HomeViewProps {
  onNavigate: (screen: ScreenId) => void;
}

const MODULES: {
  id: ScreenId;
  title: string;
  sub: string;
  bg: string;
  color: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'taper',
    title: '테이퍼 계산',
    sub: '외경·내경·2중 테이퍼\n노즈 R 보정 & G코드',
    bg: 'rgba(56, 189, 248, 0.15)',
    color: '#38bdf8',
    icon: <Compass size={22} />,
  },
  {
    id: 'round',
    title: '다중 라운드',
    sub: '코너 R·연속 S라운드\n접점 및 유효 R 보정',
    bg: 'rgba(129, 140, 248, 0.16)',
    color: '#818cf8',
    icon: <CircleDot size={22} />,
  },
  {
    id: 'cutting',
    title: '재료·절삭조건',
    sub: '선삭·드릴·재료비교\n메이커별 드릴 조건',
    bg: 'rgba(34, 197, 94, 0.15)',
    color: '#22c55e',
    icon: <Gauge size={22} />,
  },
  {
    id: 'triangle',
    title: '직각 삼각형',
    sub: '삼각함수 기본 계산\n선반 테이퍼 치수 역산',
    bg: 'rgba(245, 158, 11, 0.15)',
    color: '#f59e0b',
    icon: <Triangle size={22} />,
  },
  {
    id: 'thread',
    title: '나사 가공',
    sub: 'M·PT·PF·NPT·UNC\nG76 / G92 사이클 생성',
    bg: 'rgba(244, 63, 94, 0.15)',
    color: '#fb7185',
    icon: <Wrench size={22} />,
  },
  {
    id: 'polar',
    title: '극좌표 다각가공',
    sub: '턴밀 G12.1 보간\n사각·육각·팔각 NC',
    bg: 'rgba(168, 85, 247, 0.15)',
    color: '#c084fc',
    icon: <Hexagon size={22} />,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  return (
    <div>
      <div className="home-header">
        <div className="home-brand">
          <h1>OPEN CNC CALC</h1>
          <p>FANUC 호환 스마트 CAD/CAM & 현장 계산기</p>
        </div>
        <span className="badge">v3.0 MIT</span>
      </div>

      <div className="page-body">
        {/* 메인 히어로 카드: Smart CAD/CAM Lite */}
        <button className="hero-card" onClick={() => onNavigate('cadcam')}>
          <div className="hero-top">
            <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.18)', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.4)' }}>
              2D / 3D FANUC 호환
            </span>
            <ChevronRight size={20} color="#38bdf8" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Layers size={24} color="#38bdf8" />
            <h2 className="hero-title" style={{ margin: 0 }}>Smart CAD/CAM Lite</h2>
          </div>
          <p className="hero-desc">
            8방향 도면 작도, 고스트선 비교, 일괄 NC 프로그램 생성 및 2D/3D 단면 시뮬레이션
          </p>
          <div className="chip-row">
            <span className="chip">8방향 패드</span>
            <span className="chip">G71·G70·G75</span>
            <span className="chip">이론 조도 Ra</span>
            <span className="chip">3D 단면 보기</span>
          </div>
        </button>

        {/* 6종 전문 계산기 그리드 */}
        <div className="section-label">CNC 전문 계산기 모듈 (6종)</div>
        <div className="launcher-grid">
          {MODULES.map((m) => (
            <button key={m.id} className="module-card" onClick={() => onNavigate(m.id)}>
              <div className="module-icon" style={{ background: m.bg, color: m.color }}>
                {m.icon}
              </div>
              <div className="module-name">{m.title}</div>
              <div className="module-sub" style={{ whiteSpace: 'pre-line' }}>
                {m.sub}
              </div>
            </button>
          ))}
        </div>

        <div className="disclaimer">
          ⚠ 본 앱은 MIT 오픈소스 무료 배포판입니다.<br />
          생성된 NC 코드는 가공 전 반드시 드라이런(Dry Run)으로 확인하세요.
        </div>
      </div>
    </div>
  );
};
