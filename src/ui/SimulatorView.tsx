import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Scissors, Box } from 'lucide-react';
import { CadProject, generateBatchNc } from '../cad/cadEngine';

interface SimulatorViewProps {
  project: CadProject;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({ project }) => {
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const [cutMode, setCutMode] = useState<'FULL' | 'CUT270' | 'HALF180'>('CUT270');
  const [showStock, setShowStock] = useState(true);

  // 2D 애니메이션 상태
  const nc = generateBatchNc(project);
  const [playing, setPlaying] = useState(true);
  const [stepIdx, setStepIdx] = useState(nc.steps.length);

  // Three.js Ref
  const mountRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, rotX: 0.35, rotY: -0.55 });

  // 2D 자동 재생 타이머
  useEffect(() => {
    if (viewMode !== '2D' || !playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev >= nc.steps.length ? 0 : prev + 1));
    }, 320);
    return () => clearInterval(timer);
  }, [viewMode, playing, nc.steps.length]);

  // 3D Three.js 렌더링
  useEffect(() => {
    if (viewMode !== '3D' || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 290;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    const maxDim = Math.max(project.stockDia, project.stockLen, 50);
    camera.position.set(0, maxDim * 0.45, maxDim * 1.85);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 조명
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir1 = new THREE.DirectionalLight(0x38bdf8, 1.3);
    dir1.position.set(60, 80, 70);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xf59e0b, 0.7);
    dir2.position.set(-60, -40, -50);
    scene.add(dir2);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // 회전체 프로파일 포인트 생성 (LatheGeometry는 Y축 회전 -> 나중에 Z축 수평 회전)
    const lathePts: THREE.Vector2[] = [];
    const innerR = project.useDrill ? project.drillDia / 2 : 0;
    const zOffset = project.stockLen / 2;

    if (innerR > 0) {
      lathePts.push(new THREE.Vector2(innerR, 0 + zOffset));
    } else {
      lathePts.push(new THREE.Vector2(0, 0 + zOffset));
    }

    project.segments.forEach((s) => {
      lathePts.push(new THREE.Vector2(Math.max(s.x / 2, innerR + 0.1), s.z + zOffset));
    });

    const lastZ =
      project.segments.length > 0
        ? project.segments[project.segments.length - 1].z
        : -project.stockLen;
    lathePts.push(new THREE.Vector2(innerR, lastZ + zOffset));

    if (innerR > 0 && project.drillDepth < 0) {
      lathePts.push(new THREE.Vector2(innerR, Math.max(lastZ, project.drillDepth) + zOffset));
      lathePts.push(new THREE.Vector2(0, Math.max(lastZ, project.drillDepth) + zOffset));
    }

    const phiLength =
      cutMode === 'FULL' ? Math.PI * 2 : cutMode === 'CUT270' ? Math.PI * 1.5 : Math.PI;

    const geom = new THREE.LatheGeometry(lathePts, 48, 0, phiLength);
    // 수평 선반 배치 (Z축이 좌우 방향)
    geom.rotateZ(-Math.PI / 2);

    const mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.72,
      roughness: 0.28,
      side: THREE.DoubleSide,
    });
    const partMesh = new THREE.Mesh(geom, mat);
    pivot.add(partMesh);

    // 반투명 소재 실린더
    if (showStock) {
      const stockGeom = new THREE.CylinderGeometry(
        project.stockDia / 2,
        project.stockDia / 2,
        project.stockLen,
        36,
        1,
        true,
        0,
        phiLength
      );
      stockGeom.rotateZ(-Math.PI / 2);
      const stockMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      });
      pivot.add(new THREE.Mesh(stockGeom, stockMat));
    }

    // 축 가이드
    const axes = new THREE.AxesHelper(maxDim * 0.65);
    pivot.add(axes);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!dragRef.current.active) {
        dragRef.current.rotY += 0.004;
      }
      pivot.rotation.x = dragRef.current.rotX;
      pivot.rotation.y = dragRef.current.rotY;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, [viewMode, cutMode, showStock, project]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current.active = true;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.rotY += dx * 0.01;
    dragRef.current.rotX += dy * 0.01;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  // 2D SVG 좌표 변환
  const maxX = Math.max(project.stockDia + 8, 40);
  const maxL = Math.max(project.stockLen + 10, 50);
  const mapZ = (z: number) => 270 + (z / maxL) * 225;
  const mapX = (x: number) => 225 - ((x / 2) / (maxX / 2)) * 185;
  const visibleSteps = nc.steps.slice(0, stepIdx);
  const activeStep = visibleSteps[visibleSteps.length - 1];

  return (
    <div>
      <div className="segmented">
        <button className={viewMode === '3D' ? 'active' : ''} onClick={() => setViewMode('3D')}>
          3D 입체 & 단면 시뮬
        </button>
        <button className={viewMode === '2D' ? 'active' : ''} onClick={() => setViewMode('2D')}>
          2D 공구 경로 애니메이션
        </button>
      </div>

      {viewMode === '3D' ? (
        <div className="card">
          <div className="card-title">
            <span>3D 선반 가공물 미리보기 (드래그 회전)</span>
            <button className="btn" onClick={() => setShowStock(!showStock)}>
              <Box size={13} /> 소재 {showStock ? 'ON' : 'OFF'}
            </button>
          </div>

          <div
            ref={mountRef}
            className="sim-canvas-wrap"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          />

          <div className="segmented" style={{ marginTop: 10, marginBottom: 0 }}>
            <button className={cutMode === 'FULL' ? 'active' : ''} onClick={() => setCutMode('FULL')}>
              360° 전체
            </button>
            <button className={cutMode === 'CUT270' ? 'active' : ''} onClick={() => setCutMode('CUT270')}>
              <Scissors size={12} /> 270° 단면
            </button>
            <button className={cutMode === 'HALF180' ? 'active' : ''} onClick={() => setCutMode('HALF180')}>
              <Scissors size={12} /> 180° 반단면
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-title">
            <span>2D 공구 경로 검증 ({stepIdx} / {nc.steps.length})</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-primary" onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? '일시정지' : '재생'}
              </button>
              <button className="btn" onClick={() => { setStepIdx(0); setPlaying(true); }}>
                <RotateCcw size={13} />
              </button>
            </div>
          </div>

          <svg className="sim-canvas-wrap" viewBox="0 0 320 250">
            <line x1="15" y1="225" x2="305" y2="225" stroke="#475569" strokeDasharray="5 3" />
            <rect
              x={mapZ(-project.stockLen)}
              y={mapX(project.stockDia)}
              width={mapZ(0) - mapZ(-project.stockLen)}
              height={225 - mapX(project.stockDia)}
              fill="rgba(148,163,184,0.1)"
              stroke="#475569"
            />
            {visibleSteps.map((st, idx) => (
              <line
                key={idx}
                x1={mapZ(st.fromZ)}
                y1={mapX(st.fromX)}
                x2={mapZ(st.toZ)}
                y2={mapX(st.toX)}
                stroke={st.mode === 'G00' ? '#f59e0b' : st.process === 'FINISH' ? '#22c55e' : '#38bdf8'}
                strokeWidth={st.process === 'FINISH' ? 2.4 : 1.4}
                strokeDasharray={st.mode === 'G00' ? '4 3' : undefined}
              />
            ))}
            {activeStep && (
              <circle
                cx={mapZ(activeStep.toZ)}
                cy={mapX(activeStep.toX)}
                r="5"
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            )}
            <text x="12" y="18" fill="#f59e0b" fontSize="10">-- G00 급속</text>
            <text x="80" y="18" fill="#38bdf8" fontSize="10">― 황삭/드릴</text>
            <text x="155" y="18" fill="#22c55e" fontSize="10">― 정삭</text>
          </svg>

          <input
            type="range"
            min={0}
            max={nc.steps.length}
            value={stepIdx}
            onChange={(e) => { setPlaying(false); setStepIdx(Number(e.target.value)); }}
            style={{ width: '100%', marginTop: 10 }}
          />
          {activeStep && (
            <div className="stat-box" style={{ marginTop: 8 }}>
              <div className="stat-label">현재 공정: {activeStep.process} ({activeStep.mode})</div>
              <div className="stat-value">
                X {activeStep.toX.toFixed(3)} / Z {activeStep.toZ.toFixed(3)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
