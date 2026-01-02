import { Building2, Truck, Wrench, AlertTriangle, Plane, Target } from 'lucide-react'
import type { SafetyPrediction } from '../hooks/useAIPrediction'
import type { SensorData } from '../hooks/useAIPrediction'

interface SidebarProps {
    timelineProgress: number
    safetyPrediction: SafetyPrediction | null
    sensorData: SensorData
    zoneCount: number
    showDrones: boolean
    setShowDrones: (show: boolean) => void
    showCollisionZones: boolean
    setShowCollisionZones: (show: boolean) => void
}

// Risk level colors
const getRiskColor = (level: string) => {
    switch (level) {
        case 'critical': return '#ef4444'
        case 'high': return '#f97316'
        case 'medium': return '#f59e0b'
        case 'low': return '#10b981'
        default: return '#94a3b8'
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

export default function Sidebar({
    timelineProgress,
    safetyPrediction,
    sensorData,
    zoneCount,
    showDrones,
    setShowDrones,
    showCollisionZones,
    setShowCollisionZones
}: SidebarProps) {
    return (
        <aside className="sidebar">
            {/* Project Info */}
            <div className="sidebar-section">
                <div className="sidebar-title">프로젝트</div>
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

            {/* AI Safety Score */}
            {safetyPrediction && (
                <div className="sidebar-section">
                    <div className="sidebar-title">AI 안전 점수</div>
                    <div style={{
                        background: `linear-gradient(135deg, ${getRiskColor(safetyPrediction.riskLevel)}20, transparent)`,
                        borderRadius: '12px',
                        padding: '1rem',
                        border: `1px solid ${getRiskColor(safetyPrediction.riskLevel)}40`
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: getRiskColor(safetyPrediction.riskLevel),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.25rem',
                                fontWeight: 'bold'
                            }}>
                                {safetyPrediction.riskScore}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem', color: getRiskColor(safetyPrediction.riskLevel) }}>
                                    {getRiskLabel(safetyPrediction.riskLevel)}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                    {safetyPrediction.factors.filter(f => f.status !== 'normal').length}개 위험요소
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Controls */}
            <div className="sidebar-section">
                <div className="sidebar-title">뷰 설정</div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', background: showDrones ? 'var(--color-bg-hover)' : 'transparent' }}>
                    <input type="checkbox" checked={showDrones} onChange={(e) => setShowDrones(e.target.checked)} />
                    <Plane size={14} /> 드론 표시
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', background: showCollisionZones ? 'var(--color-bg-hover)' : 'transparent', marginTop: '0.25rem' }}>
                    <input type="checkbox" checked={showCollisionZones} onChange={(e) => setShowCollisionZones(e.target.checked)} />
                    <Target size={14} /> 충돌 구역 표시
                </label>
            </div>

            {/* Layer List */}
            <div className="sidebar-section">
                <div className="sidebar-title">레이어</div>
            </div>
            <div className="layer-list">
                <div className="layer-item">
                    <div className="layer-icon structure"><Building2 size={16} /></div>
                    <div className="layer-info">
                        <div className="layer-name">구조물</div>
                        <div className="layer-count">245 요소</div>
                    </div>
                </div>
                <div className="layer-item">
                    <div className="layer-icon mep"><Wrench size={16} /></div>
                    <div className="layer-info">
                        <div className="layer-name">MEP 설비</div>
                        <div className="layer-count">128 요소</div>
                    </div>
                </div>
                <div className="layer-item">
                    <div className="layer-icon equipment"><Truck size={16} /></div>
                    <div className="layer-info">
                        <div className="layer-name">건설 장비</div>
                        <div className="layer-count">{sensorData.equipmentActive} 대</div>
                    </div>
                </div>
                <div className="layer-item">
                    <div className="layer-icon safety"><AlertTriangle size={16} /></div>
                    <div className="layer-info">
                        <div className="layer-name">안전 구역</div>
                        <div className="layer-count">{zoneCount} 구역</div>
                    </div>
                </div>
            </div>
        </aside>
    )
}
