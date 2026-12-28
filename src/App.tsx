import React, { useEffect, useState } from 'react';
import { Home, HelpCircle, Sun, Moon } from 'lucide-react';
import { DEFAULT_CAD_PROJECT, CadProject } from './cad/cadEngine';
import { UnitMode } from './engine/types';
import { HomeView, ScreenId } from './ui/HomeView';
import { CadCamWorkspace } from './ui/CadCamWorkspace';
import { TaperView } from './ui/TaperView';
import { RoundView } from './ui/RoundView';
import { CuttingView } from './ui/CuttingView';
import { TriangleView } from './ui/TriangleView';
import { ThreadView } from './ui/ThreadView';
import { PolarView } from './ui/PolarView';

const HEADER_META: Record<ScreenId, { title: string; sub: string; color: string }> = {
  home: { title: 'OPEN CNC CALC', sub: '', color: '#38bdf8' },
  cadcam: { title: 'SMART CAD/CAM', sub: '2D/3D FANUC 호환', color: '#facc15' },
  taper: { title: 'CNC TAPER CALC', sub: '단일/복합 테이퍼 계산', color: '#34d399' },
  round: { title: 'CNC ROUND CALC', sub: '다중 라운드 계산', color: '#c084fc' },
  cutting: { title: 'CNC CUTTING', sub: '재료·절삭조건·메이커 드릴', color: '#38bdf8' },
  triangle: { title: 'CNC TRIANGLE', sub: '직각 삼각형 & 테이퍼 역산', color: '#f59e0b' },
  thread: { title: 'CNC THREAD CALC', sub: '나사 사이클 생성·분석', color: '#fb7185' },
  polar: { title: 'CNC POLAR CALC', sub: '턴밀 극좌표 G12.1 다각가공', color: '#c084fc' },
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [unit, setUnit] = useState<UnitMode>('mm');
  const [lightTheme, setLightTheme] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [project, setProject] = useState<CadProject>(DEFAULT_CAD_PROJECT);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', lightTheme ? 'light' : 'dark');
  }, [lightTheme]);

  const meta = HEADER_META[screen];

  return (
    <div className="app-shell">
      <header className="master-topbar">
        <div>
          {screen === 'home' ? (
            <h1 className="brand-title">OPEN CNC CALC</h1>
          ) : (
            <>
              <h1 className="mod-title" style={{ color: meta.color }}>{meta.title}</h1>
              <div className="mod-sub">{meta.sub}</div>
            </>
          )}
        </div>

        <div className="topbar-controls">
          <button className="unit-pill" onClick={() => setUnit(unit === 'mm' ? 'in' : 'mm')}>
            {unit}
          </button>
          {screen === 'home' && <span style={{ fontWeight: 800, fontSize: 13 }}>KO</span>}
          <button className="theme-pill" onClick={() => setLightTheme(!lightTheme)} title="테마 전환">
            <Sun size={15} color={lightTheme ? '#f59e0b' : '#475569'} />
            <Moon size={15} color={!lightTheme ? '#e2e8f0' : '#94a3b8'} />
          </button>
          <button className="icon-circle-btn" onClick={() => setShowHelp(true)} title="도움말">
            <HelpCircle size={18} />
          </button>
          {screen !== 'home' && (
            <button className="home-icon-btn" onClick={() => setScreen('home')} title="홈으로">
              <Home size={18} />
            </button>
          )}
        </div>
      </header>

      {screen === 'home' && <HomeView onNavigate={setScreen} />}
      {screen === 'cadcam' && <CadCamWorkspace project={project} onChange={setProject} />}
      {screen === 'taper' && <TaperView unit={unit} />}
      {screen === 'round' && <RoundView />}
      {screen === 'cutting' && <CuttingView />}
      {screen === 'triangle' && <TriangleView />}
      {screen === 'thread' && <ThreadView />}
      {screen === 'polar' && <PolarView />}

      {showHelp && (
        <div className="modal-backdrop" onClick={() => setShowHelp(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0, color: '#38bdf8' }}>Open CNC Calc v4.0 (MIT)</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
              • 광고 및 유료 잠금 없이 모든 기능(테이퍼 5종, 다중 라운드 10종, Smart CAD/CAM 2D/3D)을 무료로 사용할 수 있습니다.<br />
              • <b>안전 주의:</b> 생성된 보정 좌표와 FANUC G코드는 실제 가공 전 반드시 시뮬레이션 및 드라이런(Dry Run)으로 확인하세요.
            </p>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowHelp(false)}>
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
