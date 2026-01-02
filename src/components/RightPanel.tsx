import {
    ThermometerSun, Droplets, Wind, Users, Brain, Gauge, ShieldAlert,
    AlertTriangle, Plane, TrendingUp
} from 'lucide-react'
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, AreaChart, Area, RadarChart, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import type { SafetyPrediction, SchedulePrediction, ResourceOptimization, SensorData } from '../hooks/useAIPrediction'

interface CollisionEvent {
    id: string
    description: string
    distance: number
    severity: 'warning' | 'danger' | 'critical'
}

interface CollisionAlerts {
    critical: CollisionEvent[]
    danger: CollisionEvent[]
    warning: CollisionEvent[]
}

interface DroneInfo {
    id: string
    color?: string
}

interface RightPanelProps {
    rightPanelTab: string
    setRightPanelTab: (tab: string) => void
    activeTab: string
    timelineProgress: number
    sensorData: SensorData
    safetyPrediction: SafetyPrediction | null
    schedulePredictions: SchedulePrediction[]
    resourceOptimizations: ResourceOptimization[]
    collisionAlerts: CollisionAlerts
    drones: DroneInfo[]
    progressData: { day: string; planned: number; actual: number }[]
}

export default function RightPanel({
    rightPanelTab,
    setRightPanelTab,
    activeTab,
    timelineProgress,
    sensorData,
    safetyPrediction,
    schedulePredictions,
    resourceOptimizations,
    collisionAlerts,
    drones,
    progressData
}: RightPanelProps) {
    // Radar chart data
    const radarData = safetyPrediction?.factors.map(f => ({
        factor: f.name,
        value: f.currentValue,
        fullMark: f.threshold * 1.5
    })) || []

    return (
        <aside className="right-panel">
            <div className="panel-header">
                <div className="panel-title">
                    {activeTab === 'ai' ? 'AI 분석' : activeTab === 'drones' ? '드론 관제' : '현장 정보'}
                </div>
                <div className="panel-tabs">
                    <button className={`panel-tab ${rightPanelTab === 'monitoring' ? 'active' : ''}`} onClick={() => setRightPanelTab('monitoring')}>
                        모니터링
                    </button>
                    <button className={`panel-tab ${rightPanelTab === 'ai' ? 'active' : ''}`} onClick={() => setRightPanelTab('ai')}>
                        AI
                    </button>
                    <button className={`panel-tab ${rightPanelTab === 'alerts' ? 'active' : ''}`} onClick={() => setRightPanelTab('alerts')}>
                        알림 {(collisionAlerts.critical.length + collisionAlerts.danger.length) > 0 && <span style={{ background: '#ef4444', borderRadius: '50%', width: '8px', height: '8px', display: 'inline-block', marginLeft: '4px' }}></span>}
                    </button>
                </div>
            </div>

            <div className="panel-content">
                {rightPanelTab === 'monitoring' && (
                    <>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-value primary">{Math.round(timelineProgress)}%</div>
                                <div className="stat-label">공정률</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value secondary">{sensorData.workerCount}</div>
                                <div className="stat-label">작업자</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value accent">{sensorData.equipmentActive}</div>
                                <div className="stat-label">장비</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value danger">{collisionAlerts.critical.length + collisionAlerts.danger.length}</div>
                                <div className="stat-label">경고</div>
                            </div>
                        </div>

                        <div className="sidebar-title" style={{ marginBottom: '0.75rem' }}>실시간 센서</div>
                        <div className="sensor-grid">
                            <div className="sensor-card">
                                <div className="sensor-icon"><ThermometerSun size={24} color="#f59e0b" /></div>
                                <div className="sensor-value">{sensorData.temperature.toFixed(1)}°C</div>
                                <div className="sensor-label">온도</div>
                            </div>
                            <div className="sensor-card">
                                <div className="sensor-icon"><Droplets size={24} color="#3b82f6" /></div>
                                <div className="sensor-value">{sensorData.humidity.toFixed(0)}%</div>
                                <div className="sensor-label">습도</div>
                            </div>
                            <div className="sensor-card">
                                <div className="sensor-icon"><Wind size={24} color={sensorData.windSpeed > 15 ? '#ef4444' : '#10b981'} /></div>
                                <div className="sensor-value">{sensorData.windSpeed.toFixed(1)}m/s</div>
                                <div className="sensor-label">풍속</div>
                            </div>
                            <div className="sensor-card">
                                <div className="sensor-icon"><Users size={24} color="#8b5cf6" /></div>
                                <div className="sensor-value">{sensorData.workerCount}</div>
                                <div className="sensor-label">현장인원</div>
                            </div>
                        </div>

                        <div className="chart-container" style={{ marginTop: '1rem' }}>
                            <div className="chart-title">주간 공정 현황</div>
                            <ResponsiveContainer width="100%" height={100}>
                                <AreaChart data={progressData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} />
                                    <YAxis stroke="#94a3b8" fontSize={10} />
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                                    <Area type="monotone" dataKey="planned" stroke="#94a3b8" fill="rgba(148, 163, 184, 0.1)" strokeDasharray="5 5" />
                                    <Area type="monotone" dataKey="actual" stroke="#2563eb" fill="rgba(37, 99, 235, 0.2)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}

                {rightPanelTab === 'ai' && safetyPrediction && (
                    <>
                        <div className="chart-container">
                            <div className="chart-title">위험요소 분석 (AI)</div>
                            <ResponsiveContainer width="100%" height={180}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="#334155" />
                                    <PolarAngleAxis dataKey="factor" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                    <PolarRadiusAxis tick={{ fill: '#94a3b8', fontSize: 8 }} />
                                    <Radar name="현재값" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="sidebar-title" style={{ margin: '1rem 0 0.5rem' }}>공정 지연 예측</div>
                        {schedulePredictions.slice(0, 3).map((pred, i) => (
                            <div key={i} style={{
                                background: 'var(--color-bg-hover)',
                                borderRadius: '8px',
                                padding: '0.75rem',
                                marginBottom: '0.5rem',
                                borderLeft: `3px solid ${pred.delayDays > 0 ? '#f59e0b' : '#10b981'}`
                            }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.25rem' }}>{pred.taskName}</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
                                    <span>지연: {pred.delayDays}일</span>
                                    <span>신뢰도: {(pred.confidence * 100).toFixed(0)}%</span>
                                </div>
                            </div>
                        ))}

                        <div className="sidebar-title" style={{ margin: '1rem 0 0.5rem' }}>자원 최적화 제안</div>
                        {resourceOptimizations.map((opt, i) => (
                            <div key={i} style={{
                                background: 'var(--color-bg-hover)',
                                borderRadius: '8px',
                                padding: '0.75rem',
                                marginBottom: '0.5rem',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <Gauge size={14} color="#3b82f6" />
                                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                                        {opt.type === 'equipment' ? '장비' : opt.type === 'labor' ? '인력' : '자재'}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                    {opt.suggestions[0]}
                                </div>
                                {opt.savings > 0 && (
                                    <div style={{ fontSize: '0.65rem', color: '#10b981', marginTop: '0.25rem' }}>
                                        💰 예상 절감: {opt.savings}%
                                    </div>
                                )}
                            </div>
                        ))}
                    </>
                )}

                {rightPanelTab === 'alerts' && (
                    <div className="alerts-container">
                        {collisionAlerts.critical.map((c, i) => (
                            <div key={i} className="alert-item danger">
                                <div className="alert-icon danger"><ShieldAlert size={16} /></div>
                                <div className="alert-content">
                                    <div className="alert-title">충돌 위험!</div>
                                    <div className="alert-description">{c.description}</div>
                                    <div className="alert-time">{c.distance.toFixed(1)}m 이내</div>
                                </div>
                            </div>
                        ))}
                        {collisionAlerts.danger.map((c, i) => (
                            <div key={i} className="alert-item warning">
                                <div className="alert-icon warning"><AlertTriangle size={16} /></div>
                                <div className="alert-content">
                                    <div className="alert-title">근접 경고</div>
                                    <div className="alert-description">{c.description}</div>
                                    <div className="alert-time">{c.distance.toFixed(1)}m</div>
                                </div>
                            </div>
                        ))}

                        {safetyPrediction?.recommendations.map((rec, i) => (
                            <div key={i} className="alert-item info">
                                <div className="alert-icon info"><Brain size={16} /></div>
                                <div className="alert-content">
                                    <div className="alert-title">AI 권고사항</div>
                                    <div className="alert-description">{rec}</div>
                                    <div className="alert-time">AI 분석</div>
                                </div>
                            </div>
                        ))}

                        {drones.map((d, i) => (
                            <div key={i} className="alert-item info">
                                <div className="alert-icon info"><Plane size={16} /></div>
                                <div className="alert-content">
                                    <div className="alert-title">{d.id}</div>
                                    <div className="alert-description">순찰 비행 중</div>
                                    <div className="alert-time">정상 운영</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </aside>
    )
}
