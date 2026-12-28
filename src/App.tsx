import React, { useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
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
import { NumKeypad } from './ui/NumKeypad';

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

function setNativeInputValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setter) {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [unit, setUnit] = useState<UnitMode>('mm');
  const [lightTheme, setLightTheme] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [exitToast, setExitToast] = useState(false);
  const [project, setProject] = useState<CadProject>(DEFAULT_CAD_PROJECT);
  const [keypadOpen, setKeypadOpen] = useState(false);

  const activeInputRef = useRef<HTMLInputElement | null>(null);
  const subBackRef = useRef<(() => boolean) | null>(null);
  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', lightTheme ? 'light' : 'dark');
  }, [lightTheme]);

  // 전역 CNC 숫자 키패드 + 터치 시 기존 값 자동 지움
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement)) return;
      if (el.type !== 'text' && el.type !== 'number') return;

      activeInputRef.current = el;
      setKeypadOpen(true);

      // 이미 숫자가 적힌 칸을 다시 터치하면 기존 값 자동 지움
      if (el.value !== '') {
        setNativeInputValue(el, '');
      }

      // 키패드에 가리지 않게 입력창을 화면 중앙으로 스크롤
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    };

    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as HTMLElement | null;
      if (next && next.closest('.cnc-keypad')) return;
      setTimeout(() => {
        const cur = document.activeElement;
        if (!(cur instanceof HTMLInputElement) || (cur.type !== 'text' && cur.type !== 'number')) {
          activeInputRef.current = null;
          setKeypadOpen(false);
        }
      }, 60);
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // 화면 전환 시 키패드 닫기
  useEffect(() => {
    activeInputRef.current?.blur();
    activeInputRef.current = null;
    setKeypadOpen(false);
  }, [screen]);

  // 안드로이드 하드웨어/제스처 뒤로가기 버튼 처리
  useEffect(() => {
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', () => {
      if (keypadOpen) {
        activeInputRef.current?.blur();
        activeInputRef.current = null;
        setKeypadOpen(false);
        return;
      }
      if (showHelp) {
        setShowHelp(false);
        return;
      }
      if (subBackRef.current && subBackRef.current()) {
        return;
      }
      if (screen !== 'home') {
        setScreen('home');
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        CapApp.exitApp();
      } else {
        lastBackPressRef.current = now;
        setExitToast(true);
        setTimeout(() => setExitToast(false), 2000);
      }
    }).then((h) => {
      listenerHandle = h;
    });

    return () => {
      listenerHandle?.remove();
    };
  }, [screen, showHelp, keypadOpen]);

  const registerSubBack = (handler: (() => boolean) | null) => {
    subBackRef.current = handler;
  };

  const handleKpKey = (ch: string) => {
    const el = activeInputRef.current;
    if (!el) return;
    const cur = el.value;
    if (ch === '.' && cur.includes('.')) return;
    setNativeInputValue(el, cur + ch);
  };

  const handleKpBackspace = () => {
    const el = activeInputRef.current;
    if (!el) return;
    setNativeInputValue(el, el.value.slice(0, -1));
  };

  const handleKpClear = () => {
    const el = activeInputRef.current;
    if (!el) return;
    setNativeInputValue(el, '');
  };

  const handleKpToggleMinus = () => {
    const el = activeInputRef.current;
    if (!el) return;
    const cur = el.value;
    if (cur.startsWith('-')) {
      setNativeInputValue(el, cur.slice(1));
    } else {
      setNativeInputValue(el, '-' + cur);
    }
  };

  const handleKpNext = () => {
    const el = activeInputRef.current;
    if (!el) return;
    const inputs = Array.from(
      document.querySelectorAll<HTMLInputElement>('input[type="text"], input[type="number"]')
    ).filter((inp) => inp.offsetParent !== null && !inp.disabled);
    const idx = inputs.indexOf(el);
    if (idx >= 0 && idx + 1 < inputs.length) {
      inputs[idx + 1].focus();
    } else {
      el.blur();
      activeInputRef.current = null;
      setKeypadOpen(false);
    }
  };

  const handleKpDone = () => {
    activeInputRef.current?.blur();
    activeInputRef.current = null;
    setKeypadOpen(false);
  };

  const meta = HEADER_META[screen];

  return (
    <div className={`app-shell ${keypadOpen ? 'keypad-open' : ''}`}>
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
      {screen === 'taper' && <TaperView unit={unit} onRegisterBack={registerSubBack} />}
      {screen === 'round' && <RoundView onRegisterBack={registerSubBack} />}
      {screen === 'cutting' && <CuttingView />}
      {screen === 'triangle' && <TriangleView />}
      {screen === 'thread' && <ThreadView />}
      {screen === 'polar' && <PolarView />}

      <NumKeypad
        visible={keypadOpen}
        onKey={handleKpKey}
        onBackspace={handleKpBackspace}
        onClear={handleKpClear}
        onToggleMinus={handleKpToggleMinus}
        onNext={handleKpNext}
        onDone={handleKpDone}
      />

      {exitToast && (
        <div className="exit-toast">뒤로가기 버튼을 한 번 더 누르면 종료됩니다.</div>
      )}

      {showHelp && (
        <div className="modal-backdrop" onClick={() => setShowHelp(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0, color: '#38bdf8' }}>Open CNC Calc v8.1 (MIT)</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
              • 앱 자체 CNC 전용 숫자 키패드(0~9, ., -, C, 다음, 완료)가 내장되어 기종과 무관하게 음수(-)를 바로 입력할 수 있습니다.<br />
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
