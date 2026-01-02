import { useState, useCallback, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Grid, Sky } from '@react-three/drei'
import {
    Play, Pause, SkipBack, SkipForward, Gamepad2, BarChart3, User,
    Building2, Box, ChevronDown, ChevronRight, Layers, X,
    Search, Wrench, Truck, AlertTriangle, Plane, Target, MoreHorizontal,
    RefreshCw, PanelBottom
} from 'lucide-react'
import './index.css'

// Components
import ActivityBar from './components/ActivityBar'
import StatusBar from './components/StatusBar'
import BottomPanel from './components/BottomPanel'
import AIChatPanel from './components/AIChatPanel'
import EmergencyDashboard from './components/EmergencyDashboard'
import RealisticModelsScene from './components/RealisticModelsScene'
import { DroneFleet, useDroneFleet } from './components/Drone'
import { AMRFleet } from './components/AMRRobot'
import { usePhysicsSimulation, CollisionZoneVisualizer, getCollisionAlerts } from './hooks/usePhysicsSimulation'
import { useAIPrediction } from './hooks/useAIPrediction'
import { IoTSensorsFleet, useIoTSensors, IoTSensorPanel } from './components/IoTSensors'
import { ControllableDrone, DroneHUD, useDroneControls } from './components/DroneControls'
import { useEmergencyResponse, EmergencyResponseScene } from './components/EmergencyResponse'
import { GanttPanel } from './components/GanttChart'
import { FirstPersonController, WalkModeHUD, useWalkMode } from './components/WalkMode'

// Data
import { CONSTRUCTION_PHASES } from './data/constructionData'

// Demo data
const progressData = [
    { day: '월', planned: 10, actual: 12 },
    { day: '화', planned: 20, actual: 18 },
    { day: '수', planned: 30, actual: 32 },
    { day: '목', planned: 45, actual: 42 },
    { day: '금', planned: 55, actual: 56 },
    { day: '토', planned: 62, actual: 67 },
    { day: '일', planned: 67, actual: 67 },
]

const constructionPhaseNames = CONSTRUCTION_PHASES.map(p => p.name)

// Risk level helpers
const getRiskColor = (level: string) => {
    switch (level) {
        case 'critical': return '#d32f2f'
        case 'high': return '#e67e00'
        case 'medium': return '#f5a623'
        case 'low': return '#388a34'
        default: return '#999'
    }
}

const getRiskLabel = (level: string) => {
    switch (level) {
        case 'critical': return '위험'
        case 'high': return '경고'
        case 'medium': return '주의'
        case 'low': return '안전'
        default: return '분석중'
    }
}

function App() {
    // Core State
    const [activeView, setActiveView] = useState('explorer')
    const [bottomPanelTab, setBottomPanelTab] = useState('monitoring')
    const [bottomPanelOpen, setBottomPanelOpen] = useState(true)
    const [showSidebar, setShowSidebar] = useState(true)
    const [showAIChat, setShowAIChat] = useState(false)

    const [isPlaying, setIsPlaying] = useState(false)
    const [timelineProgress, setTimelineProgress] = useState(67)
    const [selectedPhase, setSelectedPhase] = useState(2)

    // Sidebar Section Collapse State
    const [projectExpanded, setProjectExpanded] = useState(true)
    const [safetyExpanded, setSafetyExpanded] = useState(true)
    const [viewExpanded, setViewExpanded] = useState(true)
    const [layersExpanded, setLayersExpanded] = useState(true)

    // View Controls
    const [showDrones, setShowDrones] = useState(true)
    const [showCollisionZones, setShowCollisionZones] = useState(false)
    const [showAMRRobots, setShowAMRRobots] = useState(true)
    const [showIoTSensors, setShowIoTSensors] = useState(false)
    const [showEmergency, setShowEmergency] = useState(false)
    const [showGantt, setShowGantt] = useState(false)
    const [showEmergencyDashboard, setShowEmergencyDashboard] = useState(false)

    // Hooks
    const { drones } = useDroneFleet()
    const { zones, collisions, activeWarnings } = usePhysicsSimulation({ enabled: true })
    const { safetyPrediction, schedulePredictions, resourceOptimizations, sensorData, isAnalyzing } = useAIPrediction()
    const { sensors, selectedSensor, setSelectedSensor } = useIoTSensors()
    const { isManualMode, droneState, setDroneState, controls: droneControls, toggleManualMode, resetDrone } = useDroneControls()
    const { isWalkMode, walkState, setWalkState, controls: walkControls, toggleWalkMode, resetPosition } = useWalkMode()
    const {
        emergencies,
        floorInfo,
        selectedFloor,
        setSelectedFloor,
        firefighters,
        selectedFirefighter,
        setSelectedFirefighter,
    } = useEmergencyResponse()

    const collisionAlerts = useMemo(() => getCollisionAlerts(collisions), [collisions])
    const isImmersiveMode = isManualMode || isWalkMode

    // Handle Activity Bar view changes
    useEffect(() => {
        if (activeView === 'chat') {
            setShowAIChat(true)
        } else if (activeView === 'explorer') {
            setShowSidebar(true)
        }
    }, [activeView])

    // Exit immersive modes on Escape
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.code === 'Escape') {
                if (isManualMode) toggleManualMode()
                if (isWalkMode) toggleWalkMode()
            }
        }
        window.addEventListener('keydown', handleEscape)
        return () => window.removeEventListener('keydown', handleEscape)
    }, [isManualMode, isWalkMode, toggleManualMode, toggleWalkMode])

    // Timeline auto-play
    useEffect(() => {
        if (!isPlaying) return
        const interval = setInterval(() => {
            setTimelineProgress(prev => {
                if (prev >= 100) { setIsPlaying(false); return 100 }
                const newProgress = prev + 0.3
                setSelectedPhase(Math.min(5, Math.floor(newProgress / (100 / constructionPhaseNames.length))))
                return newProgress
            })
        }, 50)
        return () => clearInterval(interval)
    }, [isPlaying])

    const handleTimelineClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const percentage = (x / rect.width) * 100
        setTimelineProgress(Math.max(0, Math.min(100, percentage)))
        setSelectedPhase(Math.floor(percentage / (100 / constructionPhaseNames.length)))
    }, [])

    const handleDroneToggle = useCallback(() => {
        if (isWalkMode) toggleWalkMode()
        toggleManualMode()
    }, [isWalkMode, toggleWalkMode, toggleManualMode])

    const handleWalkToggle = useCallback(() => {
        if (isManualMode) toggleManualMode()
        toggleWalkMode()
    }, [isManualMode, toggleManualMode, toggleWalkMode])

    const alertCount = collisionAlerts.critical.length + collisionAlerts.danger.length + emergencies.filter(e => e.status === 'active').length

    return (
        <div className="app-container">
            {/* Modals */}
            <GanttPanel isOpen={showGantt} onClose={() => setShowGantt(false)} />

            {/* Immersive Mode HUDs */}
            <DroneHUD
                droneState={droneState}
                isManualMode={isManualMode}
                onToggleMode={handleDroneToggle}
                onReset={resetDrone}
            />
            <WalkModeHUD
                walkState={walkState}
                isWalkMode={isWalkMode}
                onExit={handleWalkToggle}
                onReset={resetPosition}
            />

            {/* AI Chat Panel */}
            <AIChatPanel isVisible={showAIChat} onClose={() => { setShowAIChat(false); setActiveView('explorer') }} />

            {/* Title Bar */}
            {!isImmersiveMode && (
                <div className="titlebar">
                    <div className="titlebar-left">
                        <div className="titlebar-icon">
                            <Box size={16} />
                        </div>
                        <div className="titlebar-menus">
                            <button className="titlebar-menu">파일</button>
                            <button className="titlebar-menu">편집</button>
                            <button className="titlebar-menu">보기</button>
                            <button className="titlebar-menu">시뮬레이션</button>
                            <button className="titlebar-menu">도구</button>
                            <button className="titlebar-menu">도움말</button>
                        </div>
                    </div>
                    <div className="titlebar-center">
                        P6IX Smart Construction Digital Twin - 송도 스마트시티 A블록
                    </div>
                    <div className="titlebar-right">
                        {isAnalyzing && (
                            <div className="titlebar-status analyzing">
                                <RefreshCw size={12} className="spin" />
                                AI 분석 중
                            </div>
                        )}
                        {alertCount > 0 && (
                            <div className="titlebar-status warning">
                                <AlertTriangle size={12} />
                                {alertCount}개 경고
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Main Wrapper */}
            <div className="main-wrapper">
                {/* Activity Bar */}
                {!isImmersiveMode && (
                    <ActivityBar
                        activeView={activeView}
                        setActiveView={(view) => {
                            if (view === 'explorer') {
                                setShowSidebar(!showSidebar)
                                setActiveView(showSidebar ? '' : 'explorer')
                            } else if (view === 'chat') {
                                setShowAIChat(!showAIChat)
                                setActiveView(showAIChat ? '' : 'chat')
                            } else {
                                setActiveView(view)
                            }
                        }}
                        alertCount={alertCount}
                    />
                )}

                {/* Sidebar */}
                {!isImmersiveMode && showSidebar && activeView === 'explorer' && (
                    <aside className="sidebar">
                        <div className="sidebar-header">
                            <span>탐색기</span>
                            <div className="sidebar-header-actions">
                                <button className="sidebar-header-btn" title="새로고침">
                                    <RefreshCw size={14} />
                                </button>
                                <button className="sidebar-header-btn" title="더보기">
                                    <MoreHorizontal size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="sidebar-content">
                            {/* Project Section */}
                            <div className="sidebar-section">
                                <div
                                    className={`sidebar-section-header ${!projectExpanded ? 'collapsed' : ''}`}
                                    onClick={() => setProjectExpanded(!projectExpanded)}
                                >
                                    {projectExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    <span>프로젝트</span>
                                </div>
                                {projectExpanded && (
                                    <div className="sidebar-section-content">
                                        <div className="project-card active">
                                            <div className="project-name">송도 스마트시티 A블록</div>
                                            <div className="project-info">인천광역시 연수구</div>
                                            <div className="progress-section">
                                                <div className="progress-header">
                                                    <span>공정률</span>
                                                    <span>{Math.round(timelineProgress)}%</span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `${timelineProgress}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* AI Safety Score */}
                            {safetyPrediction && (
                                <div className="sidebar-section">
                                    <div
                                        className={`sidebar-section-header ${!safetyExpanded ? 'collapsed' : ''}`}
                                        onClick={() => setSafetyExpanded(!safetyExpanded)}
                                    >
                                        {safetyExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        <span>AI 안전 점수</span>
                                    </div>
                                    {safetyExpanded && (
                                        <div className="sidebar-section-content">
                                            <div className="safety-score-card" style={{
                                                background: `linear-gradient(135deg, ${getRiskColor(safetyPrediction.riskLevel)}15, transparent)`,
                                                borderColor: `${getRiskColor(safetyPrediction.riskLevel)}40`
                                            }}>
                                                <div className="safety-score-header">
                                                    <div className="safety-score-circle" style={{ background: getRiskColor(safetyPrediction.riskLevel) }}>
                                                        {safetyPrediction.riskScore}
                                                    </div>
                                                    <div className="safety-score-info">
                                                        <div className="safety-score-label" style={{ color: getRiskColor(safetyPrediction.riskLevel) }}>
                                                            {getRiskLabel(safetyPrediction.riskLevel)}
                                                        </div>
                                                        <div className="safety-score-detail">
                                                            {safetyPrediction.factors.filter(f => f.status !== 'normal').length}개 위험요소
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* View Controls */}
                            <div className="sidebar-section">
                                <div
                                    className={`sidebar-section-header ${!viewExpanded ? 'collapsed' : ''}`}
                                    onClick={() => setViewExpanded(!viewExpanded)}
                                >
                                    {viewExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    <span>뷰 설정</span>
                                </div>
                                {viewExpanded && (
                                    <div className="sidebar-section-content">
                                        <div className="view-controls">
                                            <label className="view-control-item">
                                                <input type="checkbox" checked={showDrones} onChange={(e) => setShowDrones(e.target.checked)} />
                                                <Plane size={14} /> 드론 표시
                                            </label>
                                            <label className="view-control-item">
                                                <input type="checkbox" checked={showAMRRobots} onChange={(e) => setShowAMRRobots(e.target.checked)} />
                                                <Truck size={14} /> AMR 로봇
                                            </label>
                                            <label className="view-control-item">
                                                <input type="checkbox" checked={showIoTSensors} onChange={(e) => setShowIoTSensors(e.target.checked)} />
                                                <Target size={14} /> IoT 센서
                                            </label>
                                            <label className="view-control-item">
                                                <input type="checkbox" checked={showCollisionZones} onChange={(e) => setShowCollisionZones(e.target.checked)} />
                                                <AlertTriangle size={14} /> 충돌 구역
                                            </label>
                                            <label className="view-control-item">
                                                <input type="checkbox" checked={showEmergency} onChange={(e) => setShowEmergency(e.target.checked)} />
                                                <AlertTriangle size={14} /> 긴급 대응
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Layers */}
                            <div className="sidebar-section">
                                <div
                                    className={`sidebar-section-header ${!layersExpanded ? 'collapsed' : ''}`}
                                    onClick={() => setLayersExpanded(!layersExpanded)}
                                >
                                    {layersExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    <span>레이어</span>
                                </div>
                                {layersExpanded && (
                                    <div className="sidebar-section-content">
                                        <div className="layer-list">
                                            <div className="layer-item">
                                                <div className="layer-icon structure"><Building2 size={14} /></div>
                                                <div className="layer-info">
                                                    <div className="layer-name">구조물</div>
                                                    <div className="layer-count">245 요소</div>
                                                </div>
                                            </div>
                                            <div className="layer-item">
                                                <div className="layer-icon mep"><Wrench size={14} /></div>
                                                <div className="layer-info">
                                                    <div className="layer-name">MEP 설비</div>
                                                    <div className="layer-count">128 요소</div>
                                                </div>
                                            </div>
                                            <div className="layer-item">
                                                <div className="layer-icon equipment"><Truck size={14} /></div>
                                                <div className="layer-info">
                                                    <div className="layer-name">건설 장비</div>
                                                    <div className="layer-count">{sensorData.equipmentActive} 대</div>
                                                </div>
                                            </div>
                                            <div className="layer-item">
                                                <div className="layer-icon safety"><AlertTriangle size={14} /></div>
                                                <div className="layer-info">
                                                    <div className="layer-name">안전 구역</div>
                                                    <div className="layer-count">{zones.length} 구역</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                )}

                {/* Main Content Area */}
                <div className="main-content">
                    <div className="editor-area">
                        {/* 3D Viewer */}
                        <div className="viewer-container" style={isImmersiveMode ? { height: '100vh' } : undefined}>
                            {/* Editor Tabs */}
                            {!isImmersiveMode && (
                                <div className="editor-tabs">
                                    <button className="editor-tab active">
                                        <Layers size={14} />
                                        3D 뷰어
                                        <span className="editor-tab-close"><X size={12} /></span>
                                    </button>
                                </div>
                            )}

                            <Canvas className="viewer-canvas" shadows>
                                {!isImmersiveMode && (
                                    <>
                                        <PerspectiveCamera makeDefault position={[80, 60, 80]} fov={45} />
                                        <OrbitControls enableDamping dampingFactor={0.08} minDistance={20} maxDistance={250} maxPolarAngle={Math.PI / 2.1} />
                                    </>
                                )}

                                <FirstPersonController
                                    isWalkMode={isWalkMode}
                                    walkState={walkState}
                                    setWalkState={setWalkState}
                                    controls={walkControls}
                                />

                                <ambientLight intensity={0.6} />
                                <directionalLight position={[60, 120, 60]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-far={250} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} />
                                <hemisphereLight intensity={0.5} color="#87CEEB" groundColor="#5c4033" />

                                <Sky sunPosition={[100, 60, 100]} turbidity={6} rayleigh={0.4} />
                                <fog attach="fog" args={['#e8f4fc', 100, 400]} />
                                <Grid position={[0, -0.01, 0]} args={[200, 200]} cellSize={2} cellThickness={0.4} cellColor="#d0d0d0" sectionSize={10} sectionThickness={0.8} sectionColor="#b0b0b0" fadeDistance={180} fadeStrength={1.2} />

                                <RealisticModelsScene progress={timelineProgress} />

                                {showDrones && !isImmersiveMode && <DroneFleet drones={drones} showPaths={activeView === 'simulation'} />}
                                <ControllableDrone isManualMode={isManualMode} droneState={droneState} setDroneState={setDroneState} controls={droneControls} />

                                {showAMRRobots && <AMRFleet showPaths={!isImmersiveMode} />}

                                <IoTSensorsFleet sensors={sensors} selectedSensor={selectedSensor} onSensorClick={(id) => setSelectedSensor(selectedSensor === id ? null : id)} visible={showIoTSensors} />

                                {showCollisionZones && <CollisionZoneVisualizer zones={zones} activeWarnings={activeWarnings} />}

                                <EmergencyResponseScene
                                    visible={showEmergency}
                                    floorInfo={floorInfo}
                                    selectedFloor={selectedFloor}
                                    onFloorClick={(building, floor) => setSelectedFloor(selectedFloor?.floor === floor ? null : { building, floor })}
                                    firefighters={firefighters}
                                    selectedFirefighter={selectedFirefighter}
                                    onFirefighterClick={(id) => setSelectedFirefighter(selectedFirefighter === id ? null : id)}
                                />
                            </Canvas>

                            {/* Control Panel */}
                            {!isImmersiveMode && (
                                <div className="control-panel">
                                    <div className="control-section-title">시뮬레이션</div>
                                    <button className="control-btn primary" onClick={handleDroneToggle}>
                                        <Gamepad2 size={14} /> 드론 조종
                                    </button>
                                    <button className="control-btn success" onClick={handleWalkToggle}>
                                        <User size={14} /> 1인칭 탐색
                                    </button>
                                    <div className="control-divider" />
                                    <button className="control-btn" onClick={() => setShowGantt(true)}>
                                        <BarChart3 size={14} /> 공정표 (Gantt)
                                    </button>
                                    <button className="control-btn danger" onClick={() => setShowEmergencyDashboard(true)} style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#dc2626', color: '#dc2626' }}>
                                        <AlertTriangle size={14} /> 비상 대응
                                    </button>
                                    <button className="control-btn" onClick={() => setBottomPanelOpen(!bottomPanelOpen)}>
                                        <PanelBottom size={14} /> 패널 {bottomPanelOpen ? '닫기' : '열기'}
                                    </button>
                                    <div className="control-divider" />
                                    <IoTSensorPanel sensors={sensors} />
                                </div>
                            )}

                            {/* Timeline */}
                            {!isImmersiveMode && (
                                <div className="viewer-overlay">
                                    <div className="timeline-container">
                                        <div className="timeline-controls">
                                            <button className="timeline-btn" onClick={() => { setTimelineProgress(0); setSelectedPhase(0) }}>
                                                <SkipBack size={16} />
                                            </button>
                                            <button className="timeline-btn" onClick={() => setIsPlaying(!isPlaying)}>
                                                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                                            </button>
                                            <button className="timeline-btn" onClick={() => { setTimelineProgress(100); setSelectedPhase(5) }}>
                                                <SkipForward size={16} />
                                            </button>
                                        </div>

                                        <div className="timeline-slider">
                                            <div className="timeline-labels">
                                                {constructionPhaseNames.map((phase, i) => (
                                                    <span key={i} style={{ opacity: selectedPhase === i ? 1 : 0.4, fontWeight: selectedPhase === i ? 600 : 400 }}>{phase}</span>
                                                ))}
                                            </div>
                                            <div className="timeline-track" onClick={handleTimelineClick}>
                                                <div className="timeline-progress" style={{ width: `${timelineProgress}%` }}></div>
                                                <div className="timeline-thumb" style={{ left: `${timelineProgress}%` }}></div>
                                            </div>
                                        </div>

                                        <div className="timeline-info">
                                            <div className="timeline-phase">{constructionPhaseNames[selectedPhase]}</div>
                                            <div className="timeline-date">2026년 1월 2일</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Panel */}
                    {!isImmersiveMode && (
                        <BottomPanel
                            isOpen={bottomPanelOpen}
                            setIsOpen={setBottomPanelOpen}
                            activeTab={bottomPanelTab}
                            setActiveTab={setBottomPanelTab}
                            timelineProgress={timelineProgress}
                            sensorData={sensorData}
                            safetyPrediction={safetyPrediction}
                            schedulePredictions={schedulePredictions}
                            resourceOptimizations={resourceOptimizations}
                            collisionAlerts={collisionAlerts}
                            drones={drones}
                            progressData={progressData}
                        />
                    )}
                </div>
            </div>

            {/* Status Bar */}
            {!isImmersiveMode && (
                <StatusBar
                    projectName="송도 스마트시티"
                    progress={timelineProgress}
                    isConnected={true}
                    isAIAnalyzing={isAnalyzing}
                    alertCount={alertCount}
                    syncStatus="synced"
                />
            )}

            {/* Gantt Panel Modal */}
            {showGantt && (
                <GanttPanel
                    isOpen={showGantt}
                    onClose={() => setShowGantt(false)}
                />
            )}

            {/* Emergency Dashboard Modal */}
            <EmergencyDashboard
                isOpen={showEmergencyDashboard}
                onClose={() => setShowEmergencyDashboard(false)}
                selectedFloor={selectedFloor}
                floorInfo={floorInfo}
                emergencies={emergencies}
                firefighters={firefighters}
                onSelectFloor={(building, floor) => {
                    setSelectedFloor({ building, floor })
                    setShowEmergency(true)
                }}
                onSelectFirefighter={(id) => setSelectedFirefighter(id)}
                selectedFirefighter={selectedFirefighter}
            />

            {/* AI Chat Panel */}
            <AIChatPanel isVisible={showAIChat} onClose={() => { setShowAIChat(false); setActiveView('explorer') }} />
        </div>
    )
}

export default App
