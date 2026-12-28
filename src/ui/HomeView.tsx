import React from 'react';
import { Crown } from 'lucide-react';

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

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  return (
    <div className="page-pad">
      {/* 상단 SMART CAD/CAM LITE 히어로 배너 */}
      <button className="hero-banner" onClick={() => onNavigate('cadcam')}>
        <div className="hero-gold">
          <span>SMART CAD/CAM LITE</span>
          <Crown size={18} color="#facc15" fill="#facc15" />
        </div>
        <div className="hero-sim-row">
          <span className="hero-sim-big">SIMULATOR</span>
          <span className="hero-sim-sub">2D / 3D (FANUC 호환)</span>
        </div>
        <p className="hero-p">
          도면을 그리고 가공 경로를 설정해 NC 프로그램을 생성하고, 2D·3D로 확인합니다.
        </p>

        {/* 금속 선반 가공물 일러스트 SVG */}
        <svg className="hero-art" viewBox="0 0 180 120">
          <defs>
            <linearGradient id="metalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="35%" stopColor="#e2e8f0" />
              <stop offset="65%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          <g transform="rotate(14 90 60)">
            <rect x="20" y="22" width="46" height="72" rx="4" fill="url(#metalGrad)" stroke="#334155" />
            <rect x="66" y="34" width="38" height="48" rx="3" fill="url(#metalGrad)" stroke="#334155" />
            <polygon points="104,34 128,44 128,72 104,82" fill="url(#metalGrad)" stroke="#334155" />
            <rect x="128" y="44" width="34" height="28" rx="2" fill="url(#metalGrad)" stroke="#334155" />
            <path d="M62,28 L104,28 L128,38 L162,38" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 2" />
          </g>
        </svg>
      </button>

      {/* 2x3 전문 계산기 카드 그리드 */}
      <div className="home-grid">
        {/* 1. 테이퍼 계산 */}
        <button className="home-card" onClick={() => onNavigate('taper')}>
          <div>
            <div className="home-card-title">테이퍼 계산</div>
            <p className="home-card-desc">테이퍼 좌표와 노즈 R 보정값을 계산합니다.</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <defs>
              <linearGradient id="gTap" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="40%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <rect x="14" y="30" width="26" height="20" fill="url(#gTap)" />
            <polygon points="40,30 135,14 135,66 40,50" fill="url(#gTap)" />
            <rect x="135" y="10" width="45" height="60" fill="url(#gTap)" />
          </svg>
        </button>

        {/* 2. 다중 라운드 */}
        <button className="home-card" onClick={() => onNavigate('round')}>
          <div>
            <div className="home-card-title" style={{ color: '#facc15' }}>
              <span>다중 라운드</span>
              <Crown size={15} color="#facc15" fill="#facc15" />
            </div>
            <p className="home-card-desc">연속된 라운드 형상의 정밀 좌표를 계산합니다.</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <path d="M0,28 Q25,28 38,16 Q60,4 82,22 Q100,34 118,16 Q142,4 162,24 L180,24 L180,54 L162,54 Q142,72 118,60 Q100,44 82,56 Q60,72 38,60 Q25,48 0,48 Z" fill="url(#gTap)" />
          </svg>
        </button>

        {/* 3. 재료·절삭조건 */}
        <button className="home-card" onClick={() => onNavigate('cutting')}>
          <div>
            <div className="home-card-title">재료·절삭조건</div>
            <p className="home-card-desc">재료정보와 절삭조건을 계산합니다.</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <rect x="20" y="24" width="26" height="36" rx="2" fill="url(#gTap)" />
            <rect x="52" y="12" width="28" height="48" rx="2" fill="url(#gTap)" />
            <rect x="86" y="30" width="24" height="30" rx="2" fill="url(#gTap)" />
            <rect x="18" y="60" width="144" height="10" rx="3" fill="url(#gTap)" />
            <path d="M125,60 L138,70 M140,60 L153,70" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
        </button>

        {/* 4. 직각 삼각형 */}
        <button className="home-card" onClick={() => onNavigate('triangle')}>
          <div>
            <div className="home-card-title">직각 삼각형</div>
            <p className="home-card-desc">변·각도를 입력해 나머지 치수를 구합니다.</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <polygon points="36,68 148,68 148,12" fill="url(#gTap)" stroke="#64748b" strokeWidth="1.5" />
            <rect x="134" y="54" width="14" height="14" fill="none" stroke="#0f172a" strokeWidth="2" />
          </svg>
        </button>

        {/* 5. 나사 가공 */}
        <button className="home-card" onClick={() => onNavigate('thread')}>
          <div>
            <div className="home-card-title">나사 가공</div>
            <p className="home-card-desc">나사 사이클을 생성·분석합니다.</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <g transform="rotate(-12 90 42)">
              <rect x="14" y="24" width="102" height="36" rx="4" fill="url(#gTap)" />
              <rect x="116" y="28" width="54" height="28" fill="url(#gTap)" />
              {[24, 34, 44, 54, 64, 74, 84, 94, 104].map((x) => (
                <line key={x} x1={x} y1="24" x2={x + 5} y2="60" stroke="#0f172a" strokeWidth="2.2" />
              ))}
            </g>
          </svg>
        </button>

        {/* 6. 턴밀 극좌표 다각가공 */}
        <button className="home-card" onClick={() => onNavigate('polar')}>
          <div>
            <div className="home-card-title">턴밀 극좌표 다각가공</div>
            <p className="home-card-desc">극좌표 G12.1 다각가공 프로그램과 시뮬레이션</p>
          </div>
          <svg className="home-card-art" viewBox="0 0 180 76">
            <rect x="0" y="0" width="180" height="76" fill="#0f151f" />
            <rect x="110" y="22" width="70" height="32" fill="url(#gTap)" />
            <polygon points="88,12 114,24 114,52 88,64 62,52 62,24" fill="url(#gTap)" stroke="#475569" strokeWidth="1.5" />
            <polygon points="88,20 106,29 106,47 88,56 70,47 70,29" fill="none" stroke="#94a3b8" strokeWidth="1" />
          </svg>
        </button>
      </div>
    </div>
  );
};
