import { useState, useMemo } from 'react'
import {
    X, AlertTriangle, Flame, Users, Thermometer,
    Wind, Phone, Radio, MapPin, Clock, Heart,
    ChevronDown, ChevronUp, Activity, Shield
} from 'lucide-react'

interface FloorInfo {
    floor: number
    name: string
    area: number
    occupancy: number
    sensorStatus: 'normal' | 'warning' | 'danger'
    temperature: number
    smokeLevel: number
    hasEmergency: boolean
}

interface Emergency {
    id: string
    type: string
    buildingId: string
    floor: number
    zone: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    startTime: Date
    description: string
    affectedArea: number
    evacuatedPeople: number
    trappedPeople: number
    respondersAssigned: number
    status: 'active' | 'contained' | 'resolved'
}

interface Firefighter {
    id: string
    name: string
    status: 'standby' | 'moving' | 'rescuing' | 'extinguishing'
    team: string
    equipment: string[]
    health: number
    oxygenLevel: number
}

interface EmergencyDashboardProps {
    isOpen: boolean
    onClose: () => void
    selectedFloor: { building: string; floor: number } | null
    floorInfo: FloorInfo[]
    emergencies: Emergency[]
    firefighters: Firefighter[]
    onSelectFloor: (building: string, floor: number) => void
    onSelectFirefighter: (id: string) => void
    selectedFirefighter: string | null
}

export default function EmergencyDashboard({
    isOpen,
    onClose,
    selectedFloor,
    floorInfo,
    emergencies,
    firefighters,
    onSelectFloor,
    onSelectFirefighter,
    selectedFirefighter
}: EmergencyDashboardProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'floors' | 'responders' | 'sensors'>('overview')
    const [expandedFloor, setExpandedFloor] = useState<number | null>(null)

    const activeEmergencies = useMemo(() =>
        emergencies.filter(e => e.status === 'active'),
        [emergencies]
    )

    const currentFloorInfo = useMemo(() => {
        if (!selectedFloor) return null
        return floorInfo.find(f => f.floor === selectedFloor.floor)
    }, [selectedFloor, floorInfo])

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return '#dc2626'
            case 'high': return '#ea580c'
            case 'medium': return '#f59e0b'
            case 'low': return '#22c55e'
            default: return '#6b7280'
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'danger': return '#dc2626'
            case 'warning': return '#f59e0b'
            default: return '#22c55e'
        }
    }

    const getFirefighterStatusColor = (status: string) => {
        switch (status) {
            case 'moving': return '#3b82f6'
            case 'rescuing': return '#22c55e'
            case 'extinguishing': return '#f97316'
            default: return '#6b7280'
        }
    }

    if (!isOpen) return null

    return (
        <div className="emergency-dashboard-overlay">
            <div className="emergency-dashboard">
                {/* Header */}
                <div className="emergency-dashboard-header">
                    <div className="emergency-dashboard-title">
                        <AlertTriangle size={24} color="#dc2626" />
                        <span>비상 대응 센터</span>
                        {activeEmergencies.length > 0 && (
                            <span className="emergency-badge">{activeEmergencies.length} 활성</span>
                        )}
                    </div>
                    <button className="emergency-close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="emergency-tabs">
                    <button
                        className={`emergency-tab ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        <Activity size={16} /> 상황 개요
                    </button>
                    <button
                        className={`emergency-tab ${activeTab === 'floors' ? 'active' : ''}`}
                        onClick={() => setActiveTab('floors')}
                    >
                        <MapPin size={16} /> 층별 정보
                    </button>
                    <button
                        className={`emergency-tab ${activeTab === 'responders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('responders')}
                    >
                        <Shield size={16} /> 대응 인력
                    </button>
                    <button
                        className={`emergency-tab ${activeTab === 'sensors' ? 'active' : ''}`}
                        onClick={() => setActiveTab('sensors')}
                    >
                        <Thermometer size={16} /> 센서 현황
                    </button>
                </div>

                {/* Content */}
                <div className="emergency-content">
                    {/* Overview Tab */}
                    {activeTab === 'overview' && (
                        <div className="emergency-overview">
                            {/* Active Emergencies */}
                            <div className="emergency-section">
                                <h3>🔥 활성 비상 상황</h3>
                                {activeEmergencies.length === 0 ? (
                                    <div className="emergency-empty">현재 활성화된 비상 상황 없음</div>
                                ) : (
                                    activeEmergencies.map(emergency => (
                                        <div
                                            key={emergency.id}
                                            className="emergency-card"
                                            style={{ borderLeftColor: getSeverityColor(emergency.severity) }}
                                            onClick={() => onSelectFloor(emergency.buildingId, emergency.floor)}
                                        >
                                            <div className="emergency-card-header">
                                                <div className="emergency-card-title">
                                                    <Flame size={20} color="#dc2626" />
                                                    <span>{emergency.buildingId} {emergency.floor}층 - {emergency.zone}</span>
                                                </div>
                                                <span
                                                    className="emergency-severity"
                                                    style={{ background: getSeverityColor(emergency.severity) }}
                                                >
                                                    {emergency.severity === 'critical' ? '위험' :
                                                        emergency.severity === 'high' ? '높음' :
                                                            emergency.severity === 'medium' ? '중간' : '낮음'}
                                                </span>
                                            </div>
                                            <p className="emergency-description">{emergency.description}</p>
                                            <div className="emergency-stats">
                                                <div className="emergency-stat">
                                                    <Users size={14} />
                                                    <span>대피: {emergency.evacuatedPeople}명</span>
                                                </div>
                                                <div className="emergency-stat" style={{ color: '#dc2626' }}>
                                                    <AlertTriangle size={14} />
                                                    <span>갇힘: {emergency.trappedPeople}명</span>
                                                </div>
                                                <div className="emergency-stat">
                                                    <Shield size={14} />
                                                    <span>대응: {emergency.respondersAssigned}명</span>
                                                </div>
                                                <div className="emergency-stat">
                                                    <Clock size={14} />
                                                    <span>{Math.floor((Date.now() - emergency.startTime.getTime()) / 60000)}분 경과</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Quick Stats */}
                            <div className="emergency-stats-grid">
                                <div className="emergency-stat-card">
                                    <div className="stat-icon" style={{ background: 'rgba(220, 38, 38, 0.1)' }}>
                                        <Flame size={24} color="#dc2626" />
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{activeEmergencies.length}</span>
                                        <span className="stat-label">활성 상황</span>
                                    </div>
                                </div>
                                <div className="emergency-stat-card">
                                    <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>
                                        <Users size={24} color="#22c55e" />
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{activeEmergencies.reduce((sum, e) => sum + e.evacuatedPeople, 0)}</span>
                                        <span className="stat-label">대피 완료</span>
                                    </div>
                                </div>
                                <div className="emergency-stat-card">
                                    <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                                        <Shield size={24} color="#3b82f6" />
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{firefighters.filter(f => f.status !== 'standby').length}/{firefighters.length}</span>
                                        <span className="stat-label">투입 인력</span>
                                    </div>
                                </div>
                                <div className="emergency-stat-card">
                                    <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)' }}>
                                        <AlertTriangle size={24} color="#f97316" />
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{activeEmergencies.reduce((sum, e) => sum + e.trappedPeople, 0)}</span>
                                        <span className="stat-label">구조 대기</span>
                                    </div>
                                </div>
                            </div>

                            {/* Emergency Contacts */}
                            <div className="emergency-section">
                                <h3>📞 비상 연락처</h3>
                                <div className="emergency-contacts">
                                    <div className="contact-card">
                                        <Phone size={16} />
                                        <span>소방서</span>
                                        <strong>119</strong>
                                    </div>
                                    <div className="contact-card">
                                        <Phone size={16} />
                                        <span>경찰서</span>
                                        <strong>112</strong>
                                    </div>
                                    <div className="contact-card">
                                        <Radio size={16} />
                                        <span>현장 지휘</span>
                                        <strong>Ch. 7</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Floors Tab */}
                    {activeTab === 'floors' && (
                        <div className="emergency-floors">
                            <div className="floor-building-header">
                                <h3>🏢 A동 층별 현황</h3>
                            </div>
                            <div className="floor-list">
                                {[...floorInfo].reverse().map(floor => (
                                    <div
                                        key={floor.floor}
                                        className={`floor-card ${selectedFloor?.floor === floor.floor ? 'selected' : ''} ${floor.hasEmergency ? 'emergency' : ''}`}
                                        onClick={() => {
                                            onSelectFloor('A동', floor.floor)
                                            setExpandedFloor(expandedFloor === floor.floor ? null : floor.floor)
                                        }}
                                    >
                                        <div className="floor-card-header">
                                            <div className="floor-info-main">
                                                <span className="floor-number">{floor.floor}F</span>
                                                <span className="floor-name">{floor.name}</span>
                                                {floor.hasEmergency && (
                                                    <span className="floor-emergency-badge">
                                                        <Flame size={14} /> 화재
                                                    </span>
                                                )}
                                            </div>
                                            <div className="floor-info-quick">
                                                <span
                                                    className="floor-status-dot"
                                                    style={{ background: getStatusColor(floor.sensorStatus) }}
                                                />
                                                <span className="floor-occupancy">{floor.occupancy}명</span>
                                                {expandedFloor === floor.floor ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>

                                        {expandedFloor === floor.floor && (
                                            <div className="floor-details">
                                                <div className="floor-detail-grid">
                                                    <div className="floor-detail-item">
                                                        <span className="detail-label">면적</span>
                                                        <span className="detail-value">{floor.area.toFixed(0)} m²</span>
                                                    </div>
                                                    <div className="floor-detail-item">
                                                        <span className="detail-label">재실 인원</span>
                                                        <span className="detail-value">{floor.occupancy}명</span>
                                                    </div>
                                                    <div className="floor-detail-item">
                                                        <span className="detail-label">
                                                            <Thermometer size={14} /> 온도
                                                        </span>
                                                        <span
                                                            className="detail-value"
                                                            style={{ color: floor.temperature > 40 ? '#dc2626' : 'inherit' }}
                                                        >
                                                            {floor.temperature.toFixed(1)}°C
                                                        </span>
                                                    </div>
                                                    <div className="floor-detail-item">
                                                        <span className="detail-label">
                                                            <Wind size={14} /> 연기
                                                        </span>
                                                        <span
                                                            className="detail-value"
                                                            style={{ color: floor.smokeLevel > 30 ? '#dc2626' : 'inherit' }}
                                                        >
                                                            {floor.smokeLevel.toFixed(0)}%
                                                        </span>
                                                    </div>
                                                </div>

                                                {floor.hasEmergency && (
                                                    <div className="floor-emergency-alert">
                                                        <AlertTriangle size={16} />
                                                        <span>화재 발생 중 - 즉시 대피 필요</span>
                                                    </div>
                                                )}

                                                <div className="floor-actions">
                                                    <button className="floor-action-btn primary">
                                                        <MapPin size={14} /> 3D 위치 확인
                                                    </button>
                                                    <button className="floor-action-btn">
                                                        <Radio size={14} /> 방송 송출
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Responders Tab */}
                    {activeTab === 'responders' && (
                        <div className="emergency-responders">
                            <div className="responders-header">
                                <h3>👨‍🚒 대응 인력 현황</h3>
                                <div className="responders-summary">
                                    <span className="responder-count standby">
                                        대기: {firefighters.filter(f => f.status === 'standby').length}
                                    </span>
                                    <span className="responder-count active">
                                        활동: {firefighters.filter(f => f.status !== 'standby').length}
                                    </span>
                                </div>
                            </div>

                            <div className="responders-list">
                                {firefighters.map(ff => (
                                    <div
                                        key={ff.id}
                                        className={`responder-card ${selectedFirefighter === ff.id ? 'selected' : ''}`}
                                        onClick={() => onSelectFirefighter(ff.id)}
                                    >
                                        <div className="responder-avatar">
                                            <div
                                                className="responder-status-ring"
                                                style={{ borderColor: getFirefighterStatusColor(ff.status) }}
                                            >
                                                👨‍🚒
                                            </div>
                                        </div>
                                        <div className="responder-info">
                                            <div className="responder-name">{ff.name}</div>
                                            <div className="responder-meta">
                                                <span className="responder-team">{ff.team}팀</span>
                                                <span
                                                    className="responder-status"
                                                    style={{ color: getFirefighterStatusColor(ff.status) }}
                                                >
                                                    {ff.status === 'standby' ? '대기' :
                                                        ff.status === 'moving' ? '이동중' :
                                                            ff.status === 'rescuing' ? '구조중' : '진화중'}
                                                </span>
                                            </div>
                                            <div className="responder-equipment">
                                                🛠️ {ff.equipment.join(', ')}
                                            </div>
                                        </div>
                                        <div className="responder-vitals">
                                            <div className="vital-bar">
                                                <Heart size={12} color="#dc2626" />
                                                <div className="vital-progress">
                                                    <div
                                                        className="vital-fill health"
                                                        style={{ width: `${ff.health}%` }}
                                                    />
                                                </div>
                                                <span>{ff.health}%</span>
                                            </div>
                                            <div className="vital-bar">
                                                <Wind size={12} color="#3b82f6" />
                                                <div className="vital-progress">
                                                    <div
                                                        className="vital-fill oxygen"
                                                        style={{ width: `${ff.oxygenLevel}%` }}
                                                    />
                                                </div>
                                                <span>{ff.oxygenLevel}%</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Sensors Tab */}
                    {activeTab === 'sensors' && (
                        <div className="emergency-sensors">
                            <h3>📡 센서 모니터링</h3>
                            <div className="sensor-grid">
                                {floorInfo.map(floor => (
                                    <div
                                        key={floor.floor}
                                        className={`sensor-card ${floor.sensorStatus}`}
                                    >
                                        <div className="sensor-header">
                                            <span className="sensor-floor">{floor.floor}F</span>
                                            <span
                                                className="sensor-status-badge"
                                                style={{ background: getStatusColor(floor.sensorStatus) }}
                                            >
                                                {floor.sensorStatus === 'danger' ? '위험' :
                                                    floor.sensorStatus === 'warning' ? '경고' : '정상'}
                                            </span>
                                        </div>
                                        <div className="sensor-readings">
                                            <div className="sensor-reading">
                                                <Thermometer size={16} />
                                                <span className="reading-label">온도</span>
                                                <span
                                                    className="reading-value"
                                                    style={{ color: floor.temperature > 40 ? '#dc2626' : 'inherit' }}
                                                >
                                                    {floor.temperature.toFixed(1)}°C
                                                </span>
                                            </div>
                                            <div className="sensor-reading">
                                                <Wind size={16} />
                                                <span className="reading-label">연기</span>
                                                <span
                                                    className="reading-value"
                                                    style={{ color: floor.smokeLevel > 30 ? '#dc2626' : 'inherit' }}
                                                >
                                                    {floor.smokeLevel.toFixed(0)}%
                                                </span>
                                            </div>
                                        </div>
                                        <div className="sensor-bar">
                                            <div
                                                className="sensor-bar-fill"
                                                style={{
                                                    width: `${Math.min(100, floor.smokeLevel)}%`,
                                                    background: getStatusColor(floor.sensorStatus)
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
