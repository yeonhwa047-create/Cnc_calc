import React, { useState } from 'react';
import { Layers, Box, Compass, Gauge, Hexagon } from 'lucide-react';
import { DEFAULT_CAD_PROJECT, CadProject } from './cad/cadEngine';
import { CadCamView } from './ui/CadCamView';
import { SimulatorView } from './ui/SimulatorView';
import { TaperView } from './ui/TaperView';
import { RoundView } from './ui/RoundView';
import { CuttingView } from './ui/CuttingView';
import { ThreadView } from './ui/ThreadView';
import { TriangleView } from './ui/TriangleView';
import { PolarView } from './ui/PolarView';

type MainTab = 'cad' | 'sim' | 'taper_round' | 'cut_thread' | 'tri_polar';

export const App: React.FC = () => {
  const [tab, setTab] = useState<MainTab>('cad');
  const [project, setProject] = useState<CadProject>(DEFAULT_CAD_PROJECT);
  const [subTaper, setSubTaper] = useState<'taper' | 'round'>('taper');
  const [subCut, setSubCut] = useState<'cut' | 'thread'>('cut');
  const [subTri, setSubTri] = useState<'tri' | 'polar'>('tri');

  const navItems: { key: MainTab; label: string; icon: React.ReactNode }[] = [
    { key: 'cad', label: 'CAD/CAM', icon: <Layers size={18} /> },
    { key: 'sim', label: '2D/3D시뮬', icon: <Box size={18} /> },
    { key: 'taper_round', label: '테이퍼·R', icon: <Compass size={18} /> },
    { key: 'cut_thread', label: '절삭·나사', icon: <Gauge size={18} /> },
    { key: 'tri_polar', label: '삼각·극좌표', icon: <Hexagon size={18} /> },
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>OPEN CNC CALC</h1>
        <span className="badge">v2.0 MIT</span>
      </header>

      <main className="main-content">
        {tab === 'cad' && (
          <CadCamView
            project={project}
            onChange={setProject}
            onOpenSim={() => setTab('sim')}
          />
        )}

        {tab === 'sim' && <SimulatorView project={project} />}

        {tab === 'taper_round' && (
          <>
            <div className="segmented">
              <button className={subTaper === 'taper' ? 'active' : ''} onClick={() => setSubTaper('taper')}>테이퍼 보정</button>
              <button className={subTaper === 'round' ? 'active' : ''} onClick={() => setSubTaper('round')}>코너 라운드 R</button>
            </div>
            {subTaper === 'taper' ? <TaperView /> : <RoundView />}
          </>
        )}

        {tab === 'cut_thread' && (
          <>
            <div className="segmented">
              <button className={subCut === 'cut' ? 'active' : ''} onClick={() => setSubCut('cut')}>재료·절삭조건</button>
              <button className={subCut === 'thread' ? 'active' : ''} onClick={() => setSubCut('thread')}>나사 (G76/G92)</button>
            </div>
            {subCut === 'cut' ? <CuttingView /> : <ThreadView />}
          </>
        )}

        {tab === 'tri_polar' && (
          <>
            <div className="segmented">
              <button className={subTri === 'tri' ? 'active' : ''} onClick={() => setSubTri('tri')}>직각삼각형 역산</button>
              <button className={subTri === 'polar' ? 'active' : ''} onClick={() => setSubTri('polar')}>극좌표 다각 (G12.1)</button>
            </div>
            {subTri === 'tri' ? <TriangleView /> : <PolarView />}
          </>
        )}

        <div className="disclaimer">
          ⚠ 생성된 좌표 및 NC 코드는 가공 전 반드시 시뮬레이션 및 드라이런(Dry Run)으로 확인하세요.
        </div>
      </main>

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <button
            key={item.key}
            className={`nav-btn ${tab === item.key ? 'active' : ''}`}
            onClick={() => setTab(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
