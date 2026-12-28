import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Copy, Trash2, Ghost, Plus, Undo2, Scissors, Box } from 'lucide-react';
import {
  CadProject,
  CadSegment,
  SAMPLE_PROJECTS,
  SegmentType,
  generateBatchNc,
} from '../cad/cadEngine';
import { MATERIAL_PRESETS } from '../engine/cutting';

interface CadCamWorkspaceProps {
  project: CadProject;
  onChange: (next: CadProject) => void;
}

type ViewportMode = 'DRAW_2D' | 'SIM_2D' | 'SIM_3D';
type PanelTab = 'PAD' | 'LIST' | 'CAM';
type PadDir = 'NW' | 'N' | 'NE' | 'W' | 'ARC' | 'E' | 'SW' | 'S' | 'SE';

export const CadCamWorkspace: React.FC<CadCamWorkspaceProps> = ({ project, onChange }) => {
  const [viewMode, setViewMode] = useState<ViewportMode>('DRAW_2D');
  const [panelTab, setPanelTab] = useState<PanelTab>('PAD');

  // 8방향 패드 상태
  const [padDir, setPadDir] = useState<PadDir>('W');
  const [arcMode, setArcMode] = useState<'ARC_CW' | 'ARC_CCW'>('ARC_CCW');
  const [stepX, setStepX] = useState('40');
  const [stepZ, setStepZ] = useState('-20');
  const [arcR, setArcR] = useState('10');
  const [cornerC, setCornerC] = useState('0');
  const [cornerR, setCornerR] = useState('0');
  const [copied, setCopied] = useState(false);

  // 2D/3D 시뮬 상태
  const nc = generateBatchNc(project);
  const [playing, setPlaying] = useState(true);
  const [stepIdx, setStepIdx] = useState(nc.steps.length);
  const [cutMode, setCutMode] = useState<'FULL' | 'CUT270' | 'HALF180'>('CUT270');
  const [showStock, setShowStock] = useState(true);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, rotX: 0.35, rotY: -0.55 });

  useEffect(() => {
    if (viewMode !== 'SIM_2D' || !playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev >= nc.steps.length ? 0 : prev + 1));
    }, 300);
    return () => clearInterval(timer);
  }, [viewMode, playing, nc.steps.length]);

  useEffect(() => {
    if (viewMode !== 'SIM_3D' || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 250;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    const maxDim = Math.max(project.stockDia, project.stockLen, 50);
    camera.position.set(0, maxDim * 0.42, maxDim * 1.85);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const d1 = new THREE.DirectionalLight(0x38bdf8, 1.3);
    d1.position.set(60, 80, 70);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xf59e0b, 0.7);
    d2.position.set(-60, -40, -50);
    scene.add(d2);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const lathePts: THREE.Vector2[] = [];
    const innerR = project.useDrill ? project.drillDia / 2 : 0;
    const zOffset = project.stockLen / 2;

    lathePts.push(new THREE.Vector2(innerR, zOffset));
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

    const phiLength = cutMode === 'FULL' ? Math.PI * 2 : cutMode === 'CUT270' ? Math.PI * 1.5 : Math.PI;
    const geom = new THREE.LatheGeometry(lathePts, 48, 0, phiLength);
    geom.rotateZ(-Math.PI / 2);

    const mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.72,
      roughness: 0.28,
      side: THREE.DoubleSide,
    });
    pivot.add(new THREE.Mesh(geom, mat));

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

    pivot.add(new THREE.AxesHelper(maxDim * 0.6));

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!dragRef.current.active) dragRef.current.rotY += 0.004;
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

  const lastPt =
    project.segments.length > 0
      ? project.segments[project.segments.length - 1]
      : { x: project.startX, z: project.startZ };

  const handlePadSelect = (dir: PadDir) => {
    setPadDir(dir);
    if (dir === 'W') { setStepX(String(lastPt.x)); setStepZ(String(lastPt.z - 15)); }
    else if (dir === 'E') { setStepX(String(lastPt.x)); setStepZ(String(lastPt.z + 10)); }
    else if (dir === 'N') { setStepX(String(lastPt.x + 10)); setStepZ(String(lastPt.z)); }
    else if (dir === 'S') { setStepX(String(Math.max(0, lastPt.x - 10))); setStepZ(String(lastPt.z)); }
    else if (dir === 'NW') { setStepX(String(lastPt.x + 10)); setStepZ(String(lastPt.z - 10)); }
    else if (dir === 'SW') { setStepX(String(Math.max(0, lastPt.x - 10))); setStepZ(String(lastPt.z - 10)); }
    else if (dir === 'NE') { setStepX(String(lastPt.x + 10)); setStepZ(String(lastPt.z + 10)); }
    else if (dir === 'SE') { setStepX(String(Math.max(0, lastPt.x - 10))); setStepZ(String(lastPt.z + 10)); }
  };

  const addSegment = () => {
    const x = parseFloat(stepX);
    const z = parseFloat(stepZ);
    if (Number.isNaN(x) || Number.isNaN(z)) return;
    const type: SegmentType = padDir === 'ARC' ? arcMode : 'LINE';
    const nextSeg: CadSegment = {
      id: `seg_${Date.now()}`,
      type,
      x: Math.max(0, x),
      z,
      radius: type !== 'LINE' ? parseFloat(arcR) || 5 : undefined,
      cornerC: parseFloat(cornerC) || 0,
      cornerR: parseFloat(cornerR) || 0,
    };
    onChange({ ...project, segments: [...project.segments, nextSeg] });
  };

  const maxX = Math.max(project.stockDia + 6, ...project.segments.map((s) => s.x), 35);
  const maxL = Math.max(project.stockLen + 8, ...project.segments.map((s) => Math.abs(s.z)), 45);
  const mapZ = (z: number) => 280 + (z / maxL) * 235;
  const mapX = (x: number) => 205 - ((x / 2) / (maxX / 2)) * 165;

  const profilePoints = [
    `${mapZ(project.startZ)},${mapX(project.startX)}`,
    ...project.segments.map((s) => `${mapZ(s.z)},${mapX(s.x)}`),
  ].join(' ');

  const ghostPoints =
    project.ghostSegments.length > 0
      ? [
          `${mapZ(project.startZ)},${mapX(project.startX)}`,
          ...project.ghostSegments.map((s) => `${mapZ(s.z)},${mapX(s.x)}`),
        ].join(' ')
      : '';

  const visibleSteps = nc.steps.slice(0, stepIdx);
  const activeStep = visibleSteps[visibleSteps.length - 1];

  return (
    <div className="page-body">
      {/* 상단 통합 뷰포트 카드 */}
      <div className="card" style={{ padding: 11 }}>
        <div className="segmented" style={{ marginBottom: 10 }}>
          <button className={viewMode === 'DRAW_2D' ? 'active' : ''} onClick={() => setViewMode('DRAW_2D')}>
            2D 도면
          </button>
          <button className={viewMode === 'SIM_2D' ? 'active' : ''} onClick={() => setViewMode('SIM_2D')}>
            2D 경로시뮬
          </button>
          <button className={viewMode === 'SIM_3D' ? 'active' : ''} onClick={() => setViewMode('SIM_3D')}>
            3D 단면시뮬
          </button>
        </div>

        {viewMode === 'DRAW_2D' && (
          <>
            <svg className="sim-viewport" viewBox="0 0 320 230">
              <line x1="15" y1="205" x2="305" y2="205" stroke="#475569" strokeDasharray="6 3" />
              <rect
                x={mapZ(-project.stockLen)}
                y={mapX(project.stockDia)}
                width={mapZ(0) - mapZ(-project.stockLen)}
                height={205 - mapX(project.stockDia)}
                fill="rgba(148,163,184,0.08)"
                stroke="#475569"
                strokeDasharray="3 3"
              />
              {ghostPoints && (
                <polyline points={ghostPoints} fill="none" stroke="#c084fc" strokeWidth="1.6" strokeDasharray="4 3" />
              )}
              <polyline points={profilePoints} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
              {project.segments.map((s) => (
                <circle key={s.id} cx={mapZ(s.z)} cy={mapX(s.x)} r="3.5" fill={s.type === 'LINE' ? '#22c55e' : '#f59e0b'} />
              ))}
              <text x="12" y="18" fill="#38bdf8" fontSize="10.5">
                소재 Ø{project.stockDia}×L{project.stockLen} | 끝점 X{lastPt.x} Z{lastPt.z}
              </text>
            </svg>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {SAMPLE_PROJECTS.map((sp, i) => (
                <button
                  key={sp.name}
                  className="btn"
                  onClick={() => onChange({ ...project, ...sp.project, segments: [...(sp.project.segments || [])] })}
                >
                  샘플: {sp.name}
                </button>
              ))}
              <button className="btn" onClick={() => onChange({ ...project, ghostSegments: [...project.segments] })}>
                <Ghost size={14} /> 고스트선 저장
              </button>
            </div>
          </>
        )}

        {viewMode === 'SIM_2D' && (
          <>
            <svg className="sim-viewport" viewBox="0 0 320 230">
              <line x1="15" y1="205" x2="305" y2="205" stroke="#475569" strokeDasharray="5 3" />
              <rect
                x={mapZ(-project.stockLen)}
                y={mapX(project.stockDia)}
                width={mapZ(0) - mapZ(-project.stockLen)}
                height={205 - mapX(project.stockDia)}
                fill="rgba(148,163,184,0.09)"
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
                <circle cx={mapZ(activeStep.toZ)} cy={mapX(activeStep.toX)} r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
              )}
              <text x="12" y="18" fill="#f59e0b" fontSize="10">-- G00 급속</text>
              <text x="82" y="18" fill="#38bdf8" fontSize="10">― 황삭/드릴</text>
              <text x="155" y="18" fill="#22c55e" fontSize="10">― 정삭</text>
            </svg>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button className="btn" onClick={() => { setStepIdx(0); setPlaying(true); }}>
                <RotateCcw size={14} />
              </button>
              <input
                type="range"
                min={0}
                max={nc.steps.length}
                value={stepIdx}
                onChange={(e) => { setPlaying(false); setStepIdx(Number(e.target.value)); }}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{stepIdx}/{nc.steps.length}</span>
            </div>
          </>
        )}

        {viewMode === 'SIM_3D' && (
          <>
            <div
              ref={mountRef}
              className="sim-viewport"
              onPointerDown={(e) => { dragRef.current.active = true; dragRef.current.x = e.clientX; dragRef.current.y = e.clientY; }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                dragRef.current.rotY += (e.clientX - dragRef.current.x) * 0.01;
                dragRef.current.rotX += (e.clientY - dragRef.current.y) * 0.01;
                dragRef.current.x = e.clientX;
                dragRef.current.y = e.clientY;
              }}
              onPointerUp={() => { dragRef.current.active = false; }}
              onPointerLeave={() => { dragRef.current.active = false; }}
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className={`btn ${cutMode === 'FULL' ? 'btn-primary' : ''}`} onClick={() => setCutMode('FULL')}>360°</button>
              <button className={`btn ${cutMode === 'CUT270' ? 'btn-primary' : ''}`} onClick={() => setCutMode('CUT270')}>
                <Scissors size={13} /> 270° 단면
              </button>
              <button className={`btn ${cutMode === 'HALF180' ? 'btn-primary' : ''}`} onClick={() => setCutMode('HALF180')}>
                <Scissors size={13} /> 180° 반단면
              </button>
              <button className="btn" onClick={() => setShowStock(!showStock)}>
                <Box size={13} /> 소재 {showStock ? 'ON' : 'OFF'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* 하단 컨트롤 탭 */}
      <div className="segmented">
        <button className={panelTab === 'PAD' ? 'active' : ''} onClick={() => setPanelTab('PAD')}>8방향 작도</button>
        <button className={panelTab === 'LIST' ? 'active' : ''} onClick={() => setPanelTab('LIST')}>형상 ({project.segments.length})</button>
        <button className={panelTab === 'CAM' ? 'active' : ''} onClick={() => setPanelTab('CAM')}>공정·NC 생성</button>
      </div>

      {panelTab === 'PAD' && (
        <div className="card">
          <div className="card-title">
            <span>8방향 패드 작도</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn" onClick={() => onChange({ ...project, segments: project.segments.slice(0, -1) })}>
                <Undo2 size={14} /> 취소
              </button>
              <button className="btn btn-danger" onClick={() => onChange({ ...project, segments: [] })}>
                <Trash2 size={14} /> 초기화
              </button>
            </div>
          </div>

          <div className="dpad-grid">
            <button className={`dpad-btn ${padDir === 'NW' ? 'active' : ''}`} onClick={() => handlePadSelect('NW')}>↖<span>테이퍼+</span></button>
            <button className={`dpad-btn ${padDir === 'N' ? 'active' : ''}`} onClick={() => handlePadSelect('N')}>↑<span>+X 상승</span></button>
            <button className={`dpad-btn ${padDir === 'NE' ? 'active' : ''}`} onClick={() => handlePadSelect('NE')}>↗<span>역테이퍼+</span></button>
            <button className={`dpad-btn ${padDir === 'W' ? 'active' : ''}`} onClick={() => handlePadSelect('W')}>←<span>-Z 직선</span></button>
            <button className={`dpad-btn ${padDir === 'ARC' ? 'active' : ''}`} onClick={() => handlePadSelect('ARC')}>◔<span>원호 R</span></button>
            <button className={`dpad-btn ${padDir === 'E' ? 'active' : ''}`} onClick={() => handlePadSelect('E')}>→<span>+Z 직선</span></button>
            <button className={`dpad-btn ${padDir === 'SW' ? 'active' : ''}`} onClick={() => handlePadSelect('SW')}>↙<span>테이퍼-</span></button>
            <button className={`dpad-btn ${padDir === 'S' ? 'active' : ''}`} onClick={() => handlePadSelect('S')}>↓<span>-X 하강</span></button>
            <button className={`dpad-btn ${padDir === 'SE' ? 'active' : ''}`} onClick={() => handlePadSelect('SE')}>↘<span>역테이퍼-</span></button>
          </div>

          <div className="grid-2">
            <div className="field"><label>목표 직경 X (mm)</label><input type="number" step="0.5" value={stepX} onChange={(e) => setStepX(e.target.value)} /></div>
            <div className="field"><label>목표 위치 Z (mm)</label><input type="number" step="0.5" value={stepZ} onChange={(e) => setStepZ(e.target.value)} /></div>
            {padDir === 'ARC' ? (
              <>
                <div className="field">
                  <label>원호 방향</label>
                  <select value={arcMode} onChange={(e) => setArcMode(e.target.value as 'ARC_CW' | 'ARC_CCW')}>
                    <option value="ARC_CCW">G03 (반시계)</option>
                    <option value="ARC_CW">G02 (시계)</option>
                  </select>
                </div>
                <div className="field"><label>원호 R (mm)</label><input type="number" step="0.5" value={arcR} onChange={(e) => setArcR(e.target.value)} /></div>
              </>
            ) : (
              <>
                <div className="field"><label>끝점 모따기 C</label><input type="number" step="0.5" value={cornerC} onChange={(e) => setCornerC(e.target.value)} /></div>
                <div className="field"><label>끝점 라운드 R</label><input type="number" step="0.5" value={cornerR} onChange={(e) => setCornerR(e.target.value)} /></div>
              </>
            )}
          </div>

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 12, padding: 12 }} onClick={addSegment}>
            <Plus size={16} /> 형상 추가
          </button>
        </div>
      )}

      {panelTab === 'LIST' && (
        <div className="card">
          <div className="card-title">작도된 세그먼트 ({project.segments.length}개)</div>
          <div className="seg-list">
            {project.segments.map((s, idx) => (
              <div className="seg-item" key={s.id}>
                <span>
                  #{idx + 1} [{s.type === 'LINE' ? 'G01' : s.type === 'ARC_CW' ? 'G02' : 'G03'}] X{s.x} Z{s.z}
                  {s.radius ? ` R${s.radius}` : ''}
                  {s.cornerC ? ` ,C${s.cornerC}` : ''}
                  {s.cornerR ? ` ,R${s.cornerR}` : ''}
                </span>
                <button
                  className="btn btn-danger"
                  style={{ padding: '4px 8px' }}
                  onClick={() => onChange({ ...project, segments: project.segments.filter((x) => x.id !== s.id) })}
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {panelTab === 'CAM' && (
        <>
          <div className="card">
            <div className="card-title">소재 · 공정 설정</div>
            <div className="grid-3" style={{ marginBottom: 10 }}>
              <div className="field"><label>소재 외경</label><input type="number" value={project.stockDia} onChange={(e) => onChange({ ...project, stockDia: parseFloat(e.target.value) || 50 })} /></div>
              <div className="field"><label>소재 길이</label><input type="number" value={project.stockLen} onChange={(e) => onChange({ ...project, stockLen: parseFloat(e.target.value) || 60 })} /></div>
              <div className="field"><label>정삭 노즈 R</label><input type="number" step="0.2" value={project.noseR} onChange={(e) => onChange({ ...project, noseR: parseFloat(e.target.value) || 0.4 })} /></div>
            </div>

            <div className="field" style={{ marginBottom: 10 }}>
              <label>피삭재 (추천 절삭조건 자동 반영)</label>
              <select value={project.materialId} onChange={(e) => onChange({ ...project, materialId: e.target.value })}>
                {MATERIAL_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} (Vc {m.vcTurning})</option>
                ))}
              </select>
            </div>

            <div className="toggle-row"><span>1. 단면 가공 (Facing)</span><input type="checkbox" checked={project.useFacing} onChange={(e) => onChange({ ...project, useFacing: e.target.checked })} /></div>
            <div className="toggle-row"><span>2. 드릴링 (G83, Ø{project.drillDia} Z{project.drillDepth})</span><input type="checkbox" checked={project.useDrill} onChange={(e) => onChange({ ...project, useDrill: e.target.checked })} /></div>
            <div className="toggle-row"><span>3. 외경 황삭(G71) & 정삭(G70)</span><input type="checkbox" checked={project.useRoughFinish} onChange={(e) => onChange({ ...project, useRoughFinish: e.target.checked })} /></div>
            <div className="toggle-row"><span>4. 외경 홈가공 (G75, Z{project.grooveZ})</span><input type="checkbox" checked={project.useGroove} onChange={(e) => onChange({ ...project, useGroove: e.target.checked })} /></div>

            <div className="result-grid" style={{ marginTop: 12 }}>
              <div className="stat-box"><div className="stat-label">추천 Vc / 정삭 F</div><div className="stat-value">{nc.vc} / F{nc.feedFinish}</div></div>
              <div className="stat-box"><div className="stat-label">이론 조도 (Ra)</div><div className="stat-value">{nc.raEstimate} μm</div></div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>일괄 FANUC NC 코드</span>
              <button
                className="btn btn-primary"
                onClick={() => { navigator.clipboard?.writeText(nc.gcode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              >
                <Copy size={14} /> {copied ? '복사됨!' : '전체 복사'}
              </button>
            </div>
            <div className="gcode-box">{nc.gcode}</div>
          </div>
        </>
      )}
    </div>
  );
};
