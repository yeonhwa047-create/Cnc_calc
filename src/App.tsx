import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEFAULT_CAD_PROJECT, CadProject } from './cad/cadEngine';
import { HomeView, ScreenId } from './ui/HomeView';
import { CadCamWorkspace } from './ui/CadCamWorkspace';
import { TaperView } from './ui/TaperView';
import { RoundView } from './ui/RoundView';
import { CuttingView } from './ui/CuttingView';
import { TriangleView } from './ui/TriangleView';
import { ThreadView } from './ui/ThreadView';
import { PolarView } from './ui/PolarView';

const SCREEN_TITLES: Record<ScreenId, string> = {
  home: 'OPEN CNC CALC',
  cadcam: 'Smart CAD/CAM Lite',
  taper: '테이퍼 노즈 R 계산기',
  round: '다중 라운드 계산기',
  cutting: '재료 · 절삭조건',
  triangle: '직각 삼각형 역산',
  thread: '나사 가공 (G76/G92)',
  polar: '턴밀 극좌표 (G12.1)',
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [project, setProject] = useState<CadProject>(DEFAULT_CAD_PROJECT);

  return (
    <div className="app-shell">
      {screen === 'home' ? (
        <HomeView onNavigate={setScreen} />
      ) : (
        <>
          <header className="appbar">
            <button className="back-btn" onClick={() => setScreen('home')}>
              <ArrowLeft size={16} /> 홈
            </button>
            <h1 className="appbar-title">{SCREEN_TITLES[screen]}</h1>
          </header>

          {screen === 'cadcam' && <CadCamWorkspace project={project} onChange={setProject} />}
          {screen === 'taper' && <TaperView />}
          {screen === 'round' && <RoundView />}
          {screen === 'cutting' && <CuttingView />}
          {screen === 'triangle' && <TriangleView />}
          {screen === 'thread' && <ThreadView />}
          {screen === 'polar' && <PolarView />}
        </>
      )}
    </div>
  );
};

export default App;
