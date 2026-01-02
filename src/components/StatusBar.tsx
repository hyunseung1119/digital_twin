import {
    GitBranch, AlertTriangle, CheckCircle, Cloud, Cpu,
    Zap, RefreshCw, Wifi, WifiOff
} from 'lucide-react'

interface StatusBarProps {
    projectName: string
    progress: number
    isConnected: boolean
    isAIAnalyzing: boolean
    alertCount: number
    syncStatus: 'synced' | 'syncing' | 'error'
}

export default function StatusBar({
    projectName,
    progress,
    isConnected,
    isAIAnalyzing,
    alertCount,
    syncStatus
}: StatusBarProps) {
    return (
        <div className="statusbar">
            <div className="statusbar-left">
                <div className="statusbar-item primary">
                    <GitBranch size={14} />
                    <span>{projectName}</span>
                </div>
                <div className="statusbar-item">
                    <RefreshCw size={14} className={syncStatus === 'syncing' ? 'spin' : ''} />
                    <span>
                        {syncStatus === 'synced' ? '동기화됨' :
                            syncStatus === 'syncing' ? '동기화 중...' : '동기화 오류'}
                    </span>
                </div>
            </div>

            <div className="statusbar-center">
                {alertCount > 0 ? (
                    <div className="statusbar-item warning">
                        <AlertTriangle size={14} />
                        <span>{alertCount}개 경고</span>
                    </div>
                ) : (
                    <div className="statusbar-item success">
                        <CheckCircle size={14} />
                        <span>정상 운영</span>
                    </div>
                )}
            </div>

            <div className="statusbar-right">
                {isAIAnalyzing && (
                    <div className="statusbar-item ai-active">
                        <Zap size={14} />
                        <span>AI 분석 중</span>
                    </div>
                )}
                <div className="statusbar-item">
                    <Cpu size={14} />
                    <span>공정률 {Math.round(progress)}%</span>
                </div>
                <div className={`statusbar-item ${isConnected ? 'success' : 'error'}`}>
                    {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
                    <span>{isConnected ? '연결됨' : '오프라인'}</span>
                </div>
                <div className="statusbar-item">
                    <Cloud size={14} />
                    <span>Digital Twin v3.0</span>
                </div>
            </div>
        </div>
    )
}
