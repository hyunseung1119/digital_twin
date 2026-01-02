import { Building2, Layers, Brain, Plane, Zap } from 'lucide-react'

interface HeaderProps {
    activeTab: string
    setActiveTab: (tab: string) => void
    isAnalyzing: boolean
    criticalAlertCount: number
}

export default function Header({
    activeTab,
    setActiveTab,
    isAnalyzing,
    criticalAlertCount
}: HeaderProps) {
    return (
        <header className="header">
            <div className="logo">
                <div className="logo-icon">P6</div>
                <span className="logo-text">P6IX SC Digital Twin</span>
                <span style={{ fontSize: '0.7rem', color: '#10b981', marginLeft: '0.5rem' }}>Phase 3</span>
            </div>

            <nav className="nav-tabs">
                <button className={`nav-tab ${activeTab === '3d' ? 'active' : ''}`} onClick={() => setActiveTab('3d')}>
                    <Building2 size={16} /> 3D 뷰어
                </button>
                <button className={`nav-tab ${activeTab === '4d' ? 'active' : ''}`} onClick={() => setActiveTab('4d')}>
                    <Layers size={16} /> 4D 공정
                </button>
                <button className={`nav-tab ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>
                    <Brain size={16} /> AI 분석
                </button>
                <button className={`nav-tab ${activeTab === 'drones' ? 'active' : ''}`} onClick={() => setActiveTab('drones')}>
                    <Plane size={16} /> 드론
                </button>
            </nav>

            <div className="header-actions">
                {isAnalyzing && (
                    <div className="status-indicator" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>
                        <Zap size={14} color="#3b82f6" />
                        <span style={{ color: '#3b82f6' }}>AI 분석 중...</span>
                    </div>
                )}
                <div className="status-indicator">
                    <div className="status-dot" style={{ background: criticalAlertCount > 0 ? '#ef4444' : '#10b981' }}></div>
                    <span>{criticalAlertCount > 0 ? `경고 ${criticalAlertCount}건` : '실시간 연결됨'}</span>
                </div>
            </div>
        </header>
    )
}
