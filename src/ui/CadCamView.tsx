import React, { useState } from 'react';
import { Play, Copy, Trash2, Ghost, Plus, Undo2 } from 'lucide-react';
import {
  CadProject,
  CadSegment,
  SAMPLE_PROJECTS,
  SegmentType,
  generateBatchNc,
} from '../cad/cadEngine';
import { MATERIAL_PRESETS } from '../engine/cutting';

interface CadCamViewProps {
  project: CadProject;
  onChange: (next: CadProject) => void;
  onOpenSim: () => void;
}

type PadDir = 'NW' | 'N' | 'NE' | 'W' | 'ARC' | 'E' | 'SW' | 'S' | 'SE';

export const CadCamView: React.FC<CadCamViewProps> = ({ project, onChange, onOpenSim }) => {
  const [subTab, setSubTab] = useState<'DRAW' | 'CAM'>('DRAW');
  const [padDir, setPadDir] = useState<PadDir>('W');
  const [arcMode, setArcMode] = useState<'ARC_CW' | 'ARC_CCW'>('ARC_CCW');
  const [stepX, setStepX] = useState('40');
  const [stepZ, setStepZ] = useState('-20');
  const [arcR, setArcR] = useState('10');
  const [cornerC, setCornerC] = useState('0');
  const [cornerR, setCornerR] = useState('0');
  const [copied, setCopied] = useState(false);

  const lastPt =
    project.segments.length > 0
      ? project.segments[project.segments.length - 1]
      : { x: project.startX, z: project.startZ };

  const handlePadSelect = (dir: PadDir) => {
    setPadDir(dir);
    if (dir === 'W') {
      setStepX(String(lastPt.x));
      setStepZ(String(lastPt.z - 15));
    } else if (dir === 'E') {
      setStepX(String(lastPt.x));
      setStepZ(String(lastPt.z + 10));
    } else if (dir === 'N') {
      setStepX(String(lastPt.x + 10));
      setStepZ(String(lastPt.z));
    } else if (dir === 'S') {
      setStepX(String(Math.max(0, lastPt.x - 10)));
      setStepZ(String(lastPt.z));
    } else if (dir === 'NW') {
      setStepX(String(lastPt.x + 10));
      setStepZ(String(lastPt.z - 10));
    } else if (dir === 'SW') {
      setStepX(String(Math.max(0, lastPt.x - 10)));
      setStepZ(String(lastPt.z - 10));
    } else if (dir === 'NE') {
      setStepX(String(lastPt.x + 10));
      setStepZ(String(lastPt.z + 10));
    } else if (dir === 'SE') {
      setStepX(String(Math.max(0, lastPt.x - 10)));
      setStepZ(String(lastPt.z + 10));
    }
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

  const undoSegment = () => {
    onChange({ ...project, segments: project.segments.slice(0, -1) });
  };

  const saveGhost = () => {
    onChange({ ...project, ghostSegments: [...project.segments] });
  };

  const loadSample = (idx: number) => {
    const s = SAMPLE_PROJECTS[idx].project;
    onChange({ ...project, ...s, segments: s.segments ? [...s.segments] : [] });
  };

  const ncResult = generateBatchNc(project);

  // SVG 스케일링 계산
  const maxX = Math.max(project.stockDia, ...project.segments.map((s) => s.x), 30);
  const maxL = Math.max(project.stockLen, ...project.segments.map((s) => Math.abs(s.z)), 40);
  const mapZ = (z: number) => 285 + (z / maxL) * 240;
  const mapX = (x: number) => 160 - ((x / 2) / (maxX / 2)) * 125;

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

  const copyNc = () => {
    navigator.clipboard?.writeText(ncResult.gcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div>
      <div className="segmented">
        <button className={subTab === 'DRAW' ? 'active' : ''} onClick={() => setSubTab('DRAW')}>
          1. 8방향 도면 작도
        </button>
        <button className={subTab === 'CAM' ? 'active' : ''} onClick={() => setSubTab('CAM')}>
          2. 공정·일괄 NC 생성
        </button>
      </div>

      {/* 상단 2D 도면 뷰어 (공통) */}
      <div className="card">
        <div className="card-title">
          <span>2D 선반 단면 도면 (X-Z)</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn" onClick={saveGhost} title="고스트선 기록">
              <Ghost size={13} /> 고스트
            </button>
            <button className="btn btn-accent" onClick={onOpenSim}>
              <Play size={13} /> 2D/3D 시뮬
            </button>
          </div>
        </div>

        <svg className="svg-preview" viewBox="0 0 320 185">
          {/* 중심선 */}
          <line x1="20" y1="160" x2="305" y2="160" stroke="#475569" strokeDasharray="6 3" />
          <text x="24" y="176" fill="#64748b" fontSize="10">중심선 (X0)</text>
          {/* 소재 외곽 */}
          <rect
            x={mapZ(-project.stockLen)}
            y={mapX(project.stockDia)}
            width={mapZ(0) - mapZ(-project.stockLen)}
            height={160 - mapX(project.stockDia)}
            fill="rgba(148, 163, 184, 0.08)"
            stroke="#475569"
            strokeDasharray="3 3"
          />
          {/* 고스트선 */}
          {ghostPoints && (
            <polyline points={ghostPoints} fill="none" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="4 3" />
          )}
          {/* 현재 도면 형상 */}
          <polyline points={profilePoints} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          {/* 꼭짓점 표시 */}
          {project.segments.map((s) => (
            <circle key={s.id} cx={mapZ(s.z)} cy={mapX(s.x)} r="3.2" fill={s.type === 'LINE' ? '#22c55e' : '#f59e0b'} />
          ))}
          <text x="12" y="16" fill="#38bdf8" fontSize="10">
            소재 Ø{project.stockDia} × L{project.stockLen} | 현재 끝점: X{lastPt.x} Z{lastPt.z}
          </text>
        </svg>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {SAMPLE_PROJECTS.map((sp, i) => (
            <button key={sp.name} className="btn" onClick={() => loadSample(i)}>
              샘플: {sp.name}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'DRAW' ? (
        <>
          <div className="card">
            <div className="card-title">
              <span>8방향 작도 패드</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn" onClick={undoSegment}><Undo2 size={13} /> 취소</button>
                <button
                  className="btn btn-danger"
                  onClick={() => onChange({ ...project, segments: [] })}
                >
                  <Trash2 size={13} /> 비우기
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
              <div className="field">
                <label>목표 직경 X (mm)</label>
                <input type="number" step="0.5" value={stepX} onChange={(e) => setStepX(e.target.value)} />
              </div>
              <div className="field">
                <label>목표 위치 Z (mm)</label>
                <input type="number" step="0.5" value={stepZ} onChange={(e) => setStepZ(e.target.value)} />
              </div>
              {padDir === 'ARC' ? (
                <>
                  <div className="field">
                    <label>원호 방향</label>
                    <select value={arcMode} onChange={(e) => setArcMode(e.target.value as 'ARC_CW' | 'ARC_CCW')}>
                      <option value="ARC_CCW">G03 (반시계/볼록)</option>
                      <option value="ARC_CW">G02 (시계/오목)</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>원호 반경 R (mm)</label>
                    <input type="number" step="0.5" value={arcR} onChange={(e) => setArcR(e.target.value)} />
                  </div>
                </>
              ) : (
                <>
                  <div className="field">
                    <label>끝점 코너 모따기 C</label>
                    <input type="number" step="0.5" value={cornerC} onChange={(e) => setCornerC(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>끝점 코너 라운드 R</label>
                    <input type="number" step="0.5" value={cornerR} onChange={(e) => setCornerR(e.target.value)} />
                  </div>
                </>
              )}
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 10, padding: '10px' }}
              onClick={addSegment}
            >
              <Plus size={15} /> 형상 세그먼트 추가
            </button>
          </div>

          <div className="card">
            <div className="card-title">작도된 세그먼트 목록 ({project.segments.length}개)</div>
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
                    style={{ padding: '3px 6px' }}
                    onClick={() => onChange({ ...project, segments: project.segments.filter((x) => x.id !== s.id) })}
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="card">
            <div className="card-title">소재 · 재질 · 공정 배치</div>
            <div className="grid-3" style={{ marginBottom: 10 }}>
              <div className="field">
                <label>소재 외경 (mm)</label>
                <input
                  type="number"
                  value={project.stockDia}
                  onChange={(e) => onChange({ ...project, stockDia: parseFloat(e.target.value) || 50 })}
                />
              </div>
              <div className="field">
                <label>소재 길이 (mm)</label>
                <input
                  type="number"
                  value={project.stockLen}
                  onChange={(e) => onChange({ ...project, stockLen: parseFloat(e.target.value) || 60 })}
                />
              </div>
              <div className="field">
                <label>정삭 노즈 R</label>
                <input
                  type="number"
                  step="0.2"
                  value={project.noseR}
                  onChange={(e) => onChange({ ...project, noseR: parseFloat(e.target.value) || 0.4 })}
                />
              </div>
            </div>

            <div className="field" style={{ marginBottom: 10 }}>
              <label>피삭재 (자동 절삭조건 반영)</label>
              <select
                value={project.materialId}
                onChange={(e) => onChange({ ...project, materialId: e.target.value })}
              >
                {MATERIAL_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} (Vc {m.vcTurning})</option>
                ))}
              </select>
            </div>

            <div className="toggle-row">
              <span>1. 단면 가공 (Facing)</span>
              <input
                type="checkbox"
                checked={project.useFacing}
                onChange={(e) => onChange({ ...project, useFacing: e.target.checked })}
              />
            </div>
            <div className="toggle-row">
              <span>2. 센터/드릴링 (G83, Ø{project.drillDia} Z{project.drillDepth})</span>
              <input
                type="checkbox"
                checked={project.useDrill}
                onChange={(e) => onChange({ ...project, useDrill: e.target.checked })}
              />
            </div>
            <div className="toggle-row">
              <span>3. 외경 황삭(G71) & 정삭(G70)</span>
              <input
                type="checkbox"
                checked={project.useRoughFinish}
                onChange={(e) => onChange({ ...project, useRoughFinish: e.target.checked })}
              />
            </div>
            <div className="toggle-row">
              <span>4. 외경 홈가공 (G75, Z{project.grooveZ} / Ø{project.grooveBottomX})</span>
              <input
                type="checkbox"
                checked={project.useGroove}
                onChange={(e) => onChange({ ...project, useGroove: e.target.checked })}
              />
            </div>

            <div className="result-grid" style={{ marginTop: 10 }}>
              <div className="stat-box">
                <div className="stat-label">추천 절삭속도 / 정삭이송</div>
                <div className="stat-value">Vc {ncResult.vc} / F{ncResult.feedFinish}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">예상 이론 조도 (Ra)</div>
                <div className="stat-value">{ncResult.raEstimate} μm</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>일괄 FANUC NC 프로그램</span>
              <button className="btn btn-primary" onClick={copyNc}>
                <Copy size={13} /> {copied ? '복사됨!' : '전체 복사'}
              </button>
            </div>
            <div className="gcode-box">{ncResult.gcode}</div>
          </div>
        </>
      )}
    </div>
  );
};
