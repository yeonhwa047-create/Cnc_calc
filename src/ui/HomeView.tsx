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
      <button className="hero-banner" onClick={() => onNavigate('cadcam')}>
        <img src="./assets/home/cadcam.jpg" alt="CAD CAM" className="hero-photo-bg" />
        <div className="hero-photo-overlay" />
        <div style={{ position: 'relative', zIndex: 2 }}>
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
        </div>
      </button>

      <div className="home-grid">
        <button className="home-card" onClick={() => onNavigate('taper')}>
          <div className="home-card-top">
            <div className="home-card-title">테이퍼 계산</div>
            <p className="home-card-desc">테이퍼 좌표와 노즈 R 보정값을 계산합니다.</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/taper.jpg" alt="테이퍼" className="home-photo" />
          </div>
        </button>

        <button className="home-card" onClick={() => onNavigate('round')}>
          <div className="home-card-top">
            <div className="home-card-title" style={{ color: '#facc15' }}>
              <span>다중 라운드</span>
              <Crown size={15} color="#facc15" fill="#facc15" />
            </div>
            <p className="home-card-desc">연속된 라운드 형상의 정밀 좌표를 계산합니다.</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/round.jpg" alt="다중 라운드" className="home-photo" />
          </div>
        </button>

        <button className="home-card" onClick={() => onNavigate('cutting')}>
          <div className="home-card-top">
            <div className="home-card-title">재료·절삭조건</div>
            <p className="home-card-desc">재료정보와 절삭조건을 계산합니다.</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/cutting.jpg" alt="절삭조건" className="home-photo" />
          </div>
        </button>

        <button className="home-card" onClick={() => onNavigate('triangle')}>
          <div className="home-card-top">
            <div className="home-card-title">직각 삼각형</div>
            <p className="home-card-desc">변·각도를 입력해 나머지 치수를 구합니다.</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/triangle.jpg" alt="직각 삼각형" className="home-photo" />
          </div>
        </button>

        <button className="home-card" onClick={() => onNavigate('thread')}>
          <div className="home-card-top">
            <div className="home-card-title">나사 가공</div>
            <p className="home-card-desc">나사 사이클을 생성·분석합니다.</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/thread.jpg" alt="나사 가공" className="home-photo" />
          </div>
        </button>

        <button className="home-card" onClick={() => onNavigate('polar')}>
          <div className="home-card-top">
            <div className="home-card-title">턴밀 극좌표 다각가공</div>
            <p className="home-card-desc">극좌표 G12.1 다각가공 프로그램과 시뮬레이션</p>
          </div>
          <div className="home-photo-wrap">
            <img src="./assets/home/polar.jpg" alt="극좌표" className="home-photo" />
          </div>
        </button>
      </div>
    </div>
  );
};
