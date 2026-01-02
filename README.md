# P6IX SC Digital Twin - 스마트 건설 플랫폼

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r182-black?logo=three.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)

## 📋 프로젝트 소개

P6IX SC Digital Twin은 건설 현장의 실시간 모니터링, 4D BIM 시각화, AI 기반 안전 예측을 제공하는 **스마트 건설 플랫폼**입니다.

![Digital Twin Screenshot](docs/screenshot.png)

## ✨ 주요 기능

### 🏗️ 3D/4D BIM 시각화
- 실시간 3D 건설 현장 렌더링 (React Three Fiber)
- 공정 진행률에 따른 4D 시뮬레이션
- GLTF 모델 로딩 및 PBR 재질 적용

### 🤖 AI 분석
- 안전 위험 예측 및 경고
- 일정 지연 위험 분석
- 자원 최적화 추천

### 🚁 드론/로봇 제어
- 수동 드론 조종 모드 (WASD + 방향키)
- 1인칭 현장 탐색 모드
- AMR 로봇 경로 시각화

### 🚨 비상 대응 시스템
- 건물 층별 상세 정보 대시보드
- 소방관 배치 및 상태 모니터링
- 센서 기반 화재/가스 감지

### 📊 모니터링
- IoT 센서 실시간 데이터
- 충돌 구역 감지 및 경고
- 공정 진행률 Gantt 차트

## 🚀 시작하기

### 요구사항
- Node.js 18+
- npm 9+

### 설치
```bash
git clone https://github.com/hyunseung1119/digital_twin.git
cd digital_twin
npm install
```

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
```

### Electron 앱 실행
```bash
npm run electron
```

### Windows EXE 빌드
```bash
npm run dist
```

## 🛠️ 기술 스택

| 분류 | 기술 |
|-----|-----|
| Frontend | React 19, TypeScript, Vite |
| 3D Graphics | Three.js, React Three Fiber, Drei |
| Charts | Recharts |
| UI | Custom CSS (VS Code 스타일 + P6IX 브랜딩) |
| Desktop | Electron |

## 📂 프로젝트 구조

```
src/
├── components/
│   ├── ActivityBar.tsx      # 왼쪽 아이콘 바
│   ├── BottomPanel.tsx      # 하단 모니터링 패널
│   ├── EmergencyDashboard.tsx  # 비상 대응 대시보드
│   ├── RealisticModelsScene.tsx  # 3D 건설 현장
│   ├── DroneControls.tsx    # 드론 수동 조종
│   ├── WalkMode.tsx         # 1인칭 탐색
│   ├── GanttChart.tsx       # BIM 공정표
│   └── ...
├── hooks/
│   ├── useAIPrediction.ts   # AI 예측 훅
│   ├── usePhysicsSimulation.ts  # 물리 시뮬레이션
│   └── ...
├── data/
│   └── constructionData.ts  # 공정 데이터
├── App.tsx                  # 메인 앱
└── index.css                # 전역 스타일
```

## 🎮 조작법

### 3D 뷰어
- **마우스 드래그**: 화면 회전
- **스크롤**: 줌 인/아웃
- **우클릭 드래그**: 화면 이동

### 드론 조종 모드
- **WASD**: 전후좌우 이동
- **Space/Shift**: 상승/하강
- **Q/E**: 좌우 회전
- **Esc**: 모드 종료

### 1인칭 탐색 모드
- **WASD**: 이동
- **마우스**: 시점 회전
- **Shift**: 달리기
- **Esc**: 모드 종료

## 📝 라이선스

MIT License

## 👥 제작

P6IX SC Team
