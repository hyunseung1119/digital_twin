import { useState } from 'react'
import {
    ThermometerSun, Droplets, Wind, Users, Brain, Gauge, ShieldAlert,
    AlertTriangle, Plane, TrendingUp, ChevronUp, ChevronDown, X,
    Monitor, Terminal, Bell, Activity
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

interface BottomPanelProps {
    isOpen: boolean
    setIsOpen: (open: boolean) => void
    activeTab: string
    setActiveTab: (tab: string) => void
    timelineProgress: number
    sensorData: SensorData
    safetyPrediction: SafetyPrediction | null
    schedulePredictions: SchedulePrediction[]
    resourceOptimizations: ResourceOptimization[]
    collisionAlerts: CollisionAlerts
    drones: DroneInfo[]
    progressData: { day: string; planned: number; actual: number }[]
}

export default function BottomPanel({
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    timelineProgress,
    sensorData,
    safetyPrediction,
    schedulePredictions,
    resourceOptimizations,
    collisionAlerts,
    drones,
    progressData
}: BottomPanelProps) {
    const radarData = safetyPrediction?.factors.map(f => ({
        factor: f.name,
        value: f.currentValue,
        fullMark: f.threshold * 1.5
    })) || []

    const tabs = [
        { id: 'monitoring', label: '모니터링', icon: Monitor },
        { id: 'ai', label: 'AI 분석', icon: Brain },
        { id: 'alerts', label: '알림', icon: Bell, badge: collisionAlerts.critical.length + collisionAlerts.danger.length },
        { id: 'terminal', label: '로그', icon: Terminal },
    ]

    return (
        <div className={`bottom-panel ${isOpen ? 'open' : 'closed'}`}>
            <div className="bottom-panel-header">
                <div className="bottom-panel-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`bottom-panel-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => { setActiveTab(tab.id); setIsOpen(true) }}
                        >
                            <tab.icon size={14} />
                            <span>{tab.label}</span>
                            {tab.badge && tab.badge > 0 && (
                                <span className="tab-badge">{tab.badge}</span>
                            )}
                        </button>
                    ))}
                </div>
                <div className="bottom-panel-actions">
                    <button onClick={() => setIsOpen(!isOpen)} className="panel-toggle-btn">
                        {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </button>
                    <button onClick={() => setIsOpen(false)} className="panel-close-btn">
                        <X size={16} />
                    </button>
                </div>
            </div>

            {isOpen && (
                <div className="bottom-panel-content">
                    {activeTab === 'monitoring' && (
                        <div className="panel-grid">
                            <div className="panel-section">
                                <div className="section-title">실시간 현황</div>
                                <div className="stats-row">
                                    <div className="stat-item">
                                        <div className="stat-value primary">{Math.round(timelineProgress)}%</div>
                                        <div className="stat-label">공정률</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value secondary">{sensorData.workerCount}</div>
                                        <div className="stat-label">작업자</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value accent">{sensorData.equipmentActive}</div>
                                        <div className="stat-label">가동장비</div>
                                    </div>
                                    <div className="stat-item">
                                        <div className="stat-value danger">{collisionAlerts.critical.length + collisionAlerts.danger.length}</div>
                                        <div className="stat-label">위험경고</div>
                                    </div>
                                </div>
                            </div>

                            <div className="panel-section">
                                <div className="section-title">센서 데이터</div>
                                <div className="sensor-row">
                                    <div className="sensor-item">
                                        <ThermometerSun size={20} color="#f59e0b" />
                                        <span>{sensorData.temperature.toFixed(1)}°C</span>
                                    </div>
                                    <div className="sensor-item">
                                        <Droplets size={20} color="#3b82f6" />
                                        <span>{sensorData.humidity.toFixed(0)}%</span>
                                    </div>
                                    <div className="sensor-item">
                                        <Wind size={20} color={sensorData.windSpeed > 15 ? '#ef4444' : '#10b981'} />
                                        <span>{sensorData.windSpeed.toFixed(1)}m/s</span>
                                    </div>
                                </div>
                            </div>

                            <div className="panel-section chart">
                                <div className="section-title">주간 공정 현황</div>
                                <ResponsiveContainer width="100%" height={120}>
                                    <AreaChart data={progressData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                        <XAxis dataKey="day" stroke="#666" fontSize={10} />
                                        <YAxis stroke="#666" fontSize={10} />
                                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px' }} />
                                        <Area type="monotone" dataKey="planned" stroke="#9ca3af" fill="rgba(156, 163, 175, 0.1)" strokeDasharray="5 5" />
                                        <Area type="monotone" dataKey="actual" stroke="#0066b8" fill="rgba(0, 102, 184, 0.2)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ai' && safetyPrediction && (
                        <div className="panel-grid">
                            <div className="panel-section">
                                <div className="section-title">위험요소 레이더</div>
                                <ResponsiveContainer width="100%" height={150}>
                                    <RadarChart data={radarData}>
                                        <PolarGrid stroke="#e0e0e0" />
                                        <PolarAngleAxis dataKey="factor" tick={{ fill: '#666', fontSize: 10 }} />
                                        <PolarRadiusAxis tick={{ fill: '#999', fontSize: 8 }} />
                                        <Radar name="현재값" dataKey="value" stroke="#0066b8" fill="#0066b8" fillOpacity={0.5} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="panel-section">
                                <div className="section-title">공정 지연 예측</div>
                                <div className="prediction-list">
                                    {schedulePredictions.slice(0, 3).map((pred, i) => (
                                        <div key={i} className="prediction-item">
                                            <div className="prediction-name">{pred.taskName}</div>
                                            <div className="prediction-info">
                                                <span className={pred.delayDays > 0 ? 'warning' : 'success'}>
                                                    {pred.delayDays > 0 ? `+${pred.delayDays}일` : '정상'}
                                                </span>
                                                <span className="confidence">{(pred.confidence * 100).toFixed(0)}%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="panel-section">
                                <div className="section-title">자원 최적화 제안</div>
                                <div className="optimization-list">
                                    {resourceOptimizations.slice(0, 2).map((opt, i) => (
                                        <div key={i} className="optimization-item">
                                            <Gauge size={14} color="#0066b8" />
                                            <div className="opt-content">
                                                <div className="opt-type">
                                                    {opt.type === 'equipment' ? '장비' : opt.type === 'labor' ? '인력' : '자재'}
                                                </div>
                                                <div className="opt-suggestion">{opt.suggestions[0]}</div>
                                            </div>
                                            {opt.savings > 0 && (
                                                <span className="savings">-{opt.savings}%</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'alerts' && (
                        <div className="alerts-list">
                            {collisionAlerts.critical.map((c, i) => (
                                <div key={i} className="alert-row critical">
                                    <ShieldAlert size={16} />
                                    <div className="alert-info">
                                        <strong>충돌 위험!</strong> {c.description}
                                    </div>
                                    <span className="alert-distance">{c.distance.toFixed(1)}m</span>
                                </div>
                            ))}
                            {collisionAlerts.danger.map((c, i) => (
                                <div key={i} className="alert-row warning">
                                    <AlertTriangle size={16} />
                                    <div className="alert-info">
                                        <strong>근접 경고</strong> {c.description}
                                    </div>
                                    <span className="alert-distance">{c.distance.toFixed(1)}m</span>
                                </div>
                            ))}
                            {safetyPrediction?.recommendations.map((rec, i) => (
                                <div key={i} className="alert-row info">
                                    <Brain size={16} />
                                    <div className="alert-info">
                                        <strong>AI 권고</strong> {rec}
                                    </div>
                                </div>
                            ))}
                            {drones.map((d, i) => (
                                <div key={i} className="alert-row success">
                                    <Plane size={16} />
                                    <div className="alert-info">
                                        <strong>{d.id}</strong> 순찰 비행 중
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'terminal' && (
                        <div className="terminal-output">
                            <div className="log-entry info">[13:14:52] 시스템 초기화 완료</div>
                            <div className="log-entry info">[13:14:53] IoT 센서 연결: 24/24 활성</div>
                            <div className="log-entry success">[13:14:54] AI 모델 로딩 완료 (v3.2.1)</div>
                            <div className="log-entry info">[13:14:55] 드론 #1 순찰 시작</div>
                            <div className="log-entry info">[13:14:56] 드론 #2 순찰 시작</div>
                            <div className="log-entry warning">[13:14:58] 풍속 경고: 12m/s 감지</div>
                            <div className="log-entry info">[13:15:00] 실시간 분석 활성화</div>
                            <div className="log-entry success">[13:15:02] 디지털 트윈 동기화 완료</div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
