import {
    Files, Search, GitBranch, Play, Brain, Settings,
    MessageSquare, Bell, BarChart2, Cpu
} from 'lucide-react'

interface ActivityBarProps {
    activeView: string
    setActiveView: (view: string) => void
    alertCount: number
}

const menuItems = [
    { id: 'explorer', icon: Files, label: '탐색기' },
    { id: 'search', icon: Search, label: '검색' },
    { id: 'simulation', icon: Play, label: '시뮬레이션' },
    { id: 'ai', icon: Brain, label: 'AI 분석' },
    { id: 'chat', icon: MessageSquare, label: 'AI 어시스턴트' },
    { id: 'analytics', icon: BarChart2, label: '분석 대시보드' },
]

const bottomItems = [
    { id: 'alerts', icon: Bell, label: '알림' },
    { id: 'system', icon: Cpu, label: '시스템' },
    { id: 'settings', icon: Settings, label: '설정' },
]

export default function ActivityBar({ activeView, setActiveView, alertCount }: ActivityBarProps) {
    return (
        <div className="activitybar">
            <div className="activitybar-top">
                {menuItems.map(item => (
                    <button
                        key={item.id}
                        className={`activitybar-item ${activeView === item.id ? 'active' : ''}`}
                        onClick={() => setActiveView(activeView === item.id ? '' : item.id)}
                        title={item.label}
                    >
                        <item.icon size={24} />
                    </button>
                ))}
            </div>
            <div className="activitybar-bottom">
                {bottomItems.map(item => (
                    <button
                        key={item.id}
                        className={`activitybar-item ${activeView === item.id ? 'active' : ''}`}
                        onClick={() => setActiveView(activeView === item.id ? '' : item.id)}
                        title={item.label}
                    >
                        <item.icon size={24} />
                        {item.id === 'alerts' && alertCount > 0 && (
                            <span className="activitybar-badge">{alertCount}</span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    )
}
