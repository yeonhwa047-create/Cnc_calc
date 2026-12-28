# Open CNC Calc v2.0 (통합본)

FANUC 호환 CNC 선반 및 턴밀 현장용 오픈소스 Smart CAD/CAM + 전문 계산기 통합 앱입니다. (MIT 라이선스, 100% 오프라인 동작)

## 주요 기능 (v2.0 통합본)
1. **Smart CAD/CAM Lite (2D/3D FANUC 호환)**
   - 시작점(X, Z) 설정 및 **8방향 패드**로 직선·테이퍼·원호(G02/G03) 작도
   - 코너 모따기(C) / 라운드(R) 자동 삽입 및 **고스트선(형상 기록)** 비교
   - 소재 치수·재질별 권장 절삭조건·이론 조도($R_a$)를 반영한 **일괄 NC 프로그램 생성** (단면, 드릴 G83, 외경 황삭/정삭 G71/G70, 홈가공 G75)
2. **2D / 3D 절삭 시뮬레이터**
   - 2D 공구 경로 애니메이션 (재생/일시정지/진행바, 급속 G00 / 절삭 G01 구분)
   - Three.js 기반 **3D 회전체 모델링 + 3D 단면 보기(360° / 270° / 180°)** + 터치 드래그 회전
3. **CNC 전문 계산기 6종**
   - **테이퍼 계산기**: 외경(OD)/내경(ID) 노즈 R 보정(인선 1~8번), 2D 미리보기, G코드 생성
   - **코너 라운드(R) 보정**: 볼록/오목 라운드 유효 R 및 G02/G03 코드 생성
   - **직각삼각형 & 치수 역산**: 기본 삼각함수 및 선반 직경 변화량($\Delta X$) 계산
   - **재료·절삭조건**: 소재별 프리셋(S45C, SCM440, SUS304, AL6061, 황동, 주철, 티타늄), 선삭/드릴/밀링 RPM·이송·조도($R_a, R_z$)
   - **나사 가공**: 미터(M), 관용(PT/PF), 인치(UNC) 수나사/암나사 제원 및 G76/G92 사이클
   - **턴밀 극좌표 다각가공 (G12.1)**: 4/6/8각형 공구경 보정, 2D 경로 및 G12.1 NC 코드

---

## APK 파일 만드는 방법

### 방법 1: PC 설치 없이 GitHub Actions로 자동 빌드 (가장 쉬움)
1. GitHub에 새 저장소를 만들고 압축 푼 파일들을 모두 업로드합니다.
2. 상단 **Actions** 탭 → **Build Android APK** 완료 대기 (약 3분).
3. 하단 **Artifacts**에서 `open-cnc-calc-v2-apk`를 다운로드해 스마트폰에 설치합니다.

### 방법 2: PC에서 직접 빌드 (Node.js + Android Studio)
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Android Studio → **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

> **안전 경고 (Disclaimer)**: 본 앱에서 생성된 모든 좌표 및 NC 코드는 참고용입니다. 실제 장비 가공 전 반드시 시뮬레이션 및 드라이런(Dry Run)으로 간섭 여부를 확인하시기 바랍니다.
