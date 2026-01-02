import { useState, useMemo } from 'react'
import { CONSTRUCTION_PHASES, ConstructionPhase, ConstructionTask } from '../data/constructionData'

// Gantt Chart Component
interface GanttChartProps {
    phases: ConstructionPhase[]
    currentDate: Date
    onTaskClick?: (task: ConstructionTask) => void
    selectedTask?: string | null
}

export function GanttChart({ phases, currentDate, onTaskClick, selectedTask }: GanttChartProps) {
    const [viewScale, setViewScale] = useState<'month' | 'week'>('month')
    const [hoveredTask, setHoveredTask] = useState<string | null>(null)

    // Calculate date range
    const { startDate, endDate, totalDays } = useMemo(() => {
        let minDate = new Date('2025-03-01')
        let maxDate = new Date('2027-06-30')

        phases.forEach(phase => {
            if (phase.startDate < minDate) minDate = phase.startDate
            if (phase.endDate > maxDate) maxDate = phase.endDate
        })

        return {
            startDate: minDate,
            endDate: maxDate,
            totalDays: Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24))
        }
    }, [phases])

    // Generate month labels
    const months = useMemo(() => {
        const result: { label: string; startDay: number; days: number }[] = []
        const current = new Date(startDate)

        while (current <= endDate) {
            const monthStart = new Date(current)
            const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0)
            const effectiveEnd = monthEnd > endDate ? endDate : monthEnd

            const startDay = Math.ceil((monthStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
            const days = Math.ceil((effectiveEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)) + 1

            result.push({
                label: `${current.getFullYear()}.${String(current.getMonth() + 1).padStart(2, '0')}`,
                startDay,
                days
            })

            current.setMonth(current.getMonth() + 1)
            current.setDate(1)
        }

        return result
    }, [startDate, endDate])

    // Calculate today marker position
    const todayPosition = useMemo(() => {
        const daysSinceStart = Math.ceil((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        return (daysSinceStart / totalDays) * 100
    }, [currentDate, startDate, totalDays])

    const getTaskPosition = (task: ConstructionTask, phaseStart: Date) => {
        // Simplified: use phase dates as approximation
        const taskStart = phaseStart
        const daysSinceStart = Math.ceil((taskStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        const left = (daysSinceStart / totalDays) * 100
        const width = (task.duration / totalDays) * 100
        return { left: `${left}%`, width: `${Math.max(width, 1)}%` }
    }

    const getPhasePosition = (phase: ConstructionPhase) => {
        const daysSinceStart = Math.ceil((phase.startDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        const phaseDays = Math.ceil((phase.endDate.getTime() - phase.startDate.getTime()) / (1000 * 60 * 60 * 24))
        return {
            left: `${(daysSinceStart / totalDays) * 100}%`,
            width: `${(phaseDays / totalDays) * 100}%`
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return '#00e676'
            case 'in-progress': return '#4f8cff'
            case 'delayed': return '#ff5252'
            case 'pending': return '#64748b'
            default: return '#64748b'
        }
    }

    const getPhaseColor = (index: number) => {
        const colors = ['#4f8cff', '#00d4ff', '#b388ff', '#00e676', '#ff9100', '#ff5252']
        return colors[index % colors.length]
    }

    return (
        <div style={{
            background: 'var(--color-bg-secondary, #111118)',
            borderRadius: '12px',
            padding: '16px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                paddingBottom: '12px',
                borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>4D BIM 공정표</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                        {phases.reduce((acc, p) => acc + p.tasks.length, 0)}개 작업 |
                        {phases.filter(p => p.status === 'completed').length}/{phases.length} 완료
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={() => setViewScale('week')}
                        style={{
                            padding: '6px 12px',
                            background: viewScale === 'week' ? '#4f8cff' : 'transparent',
                            border: '1px solid #334155',
                            borderRadius: '6px',
                            color: 'white',
                            fontSize: '0.75rem',
                            cursor: 'pointer'
                        }}
                    >
                        주간
                    </button>
                    <button
                        onClick={() => setViewScale('month')}
                        style={{
                            padding: '6px 12px',
                            background: viewScale === 'month' ? '#4f8cff' : 'transparent',
                            border: '1px solid #334155',
                            borderRadius: '6px',
                            color: 'white',
                            fontSize: '0.75rem',
                            cursor: 'pointer'
                        }}
                    >
                        월간
                    </button>
                </div>
            </div>

            {/* Timeline Header */}
            <div style={{
                display: 'flex',
                marginBottom: '8px',
                marginLeft: '200px',
                position: 'relative'
            }}>
                {months.map((month, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            left: `${(month.startDay / totalDays) * 100}%`,
                            width: `${(month.days / totalDays) * 100}%`,
                            fontSize: '0.65rem',
                            color: '#94a3b8',
                            textAlign: 'center',
                            borderLeft: '1px solid #334155',
                            paddingLeft: '4px'
                        }}
                    >
                        {month.label}
                    </div>
                ))}
            </div>

            {/* Chart Body */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                position: 'relative'
            }}>
                {/* Today marker */}
                <div style={{
                    position: 'absolute',
                    left: `calc(200px + ${todayPosition}%)`,
                    top: 0,
                    bottom: 0,
                    width: '2px',
                    background: '#ff5252',
                    zIndex: 10,
                    transform: 'translateX(-50%)'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#ff5252',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.6rem',
                        whiteSpace: 'nowrap'
                    }}>
                        오늘
                    </div>
                </div>

                {/* Phases and Tasks */}
                {phases.map((phase, phaseIndex) => (
                    <div key={phase.id} style={{ marginBottom: '16px' }}>
                        {/* Phase Header */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginBottom: '8px'
                        }}>
                            <div style={{
                                width: '200px',
                                paddingRight: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <div style={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '2px',
                                    background: getPhaseColor(phaseIndex)
                                }} />
                                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{phase.name}</span>
                                <span style={{
                                    fontSize: '0.65rem',
                                    color: getStatusColor(phase.status),
                                    background: `${getStatusColor(phase.status)}20`,
                                    padding: '2px 6px',
                                    borderRadius: '4px'
                                }}>
                                    {phase.progress}%
                                </span>
                            </div>

                            {/* Phase Bar */}
                            <div style={{
                                flex: 1,
                                height: '24px',
                                position: 'relative',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '4px'
                            }}>
                                <div
                                    style={{
                                        ...getPhasePosition(phase),
                                        position: 'absolute',
                                        height: '100%',
                                        background: `${getPhaseColor(phaseIndex)}30`,
                                        borderRadius: '4px',
                                        border: `1px solid ${getPhaseColor(phaseIndex)}50`
                                    }}
                                >
                                    <div style={{
                                        width: `${phase.progress}%`,
                                        height: '100%',
                                        background: getPhaseColor(phaseIndex),
                                        borderRadius: '3px',
                                        transition: 'width 0.3s ease'
                                    }} />
                                </div>
                            </div>
                        </div>

                        {/* Tasks */}
                        {phase.tasks.map((task, taskIndex) => {
                            const isHovered = hoveredTask === task.id
                            const isSelected = selectedTask === task.id

                            return (
                                <div
                                    key={task.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        marginBottom: '4px',
                                        opacity: isHovered || isSelected ? 1 : 0.8
                                    }}
                                    onMouseEnter={() => setHoveredTask(task.id)}
                                    onMouseLeave={() => setHoveredTask(null)}
                                    onClick={() => onTaskClick?.(task)}
                                >
                                    <div style={{
                                        width: '200px',
                                        paddingLeft: '24px',
                                        paddingRight: '12px',
                                        fontSize: '0.7rem',
                                        color: '#94a3b8',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        cursor: 'pointer'
                                    }}>
                                        <span style={{ color: '#64748b', marginRight: '6px' }}>{task.wbsCode}</span>
                                        {task.name}
                                    </div>

                                    {/* Task Bar */}
                                    <div style={{
                                        flex: 1,
                                        height: '16px',
                                        position: 'relative',
                                        cursor: 'pointer'
                                    }}>
                                        <div
                                            style={{
                                                ...getTaskPosition(task, phase.startDate),
                                                position: 'absolute',
                                                height: '100%',
                                                background: getStatusColor(task.status),
                                                borderRadius: '3px',
                                                opacity: isHovered || isSelected ? 1 : 0.7,
                                                transition: 'opacity 0.15s ease'
                                            }}
                                        >
                                            {/* Progress fill */}
                                            <div style={{
                                                width: `${task.progress}%`,
                                                height: '100%',
                                                background: 'rgba(255,255,255,0.3)',
                                                borderRadius: '3px'
                                            }} />

                                            {/* Duration label */}
                                            {isHovered && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '-24px',
                                                    left: '50%',
                                                    transform: 'translateX(-50%)',
                                                    background: 'rgba(0,0,0,0.9)',
                                                    color: 'white',
                                                    padding: '4px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.6rem',
                                                    whiteSpace: 'nowrap',
                                                    zIndex: 20
                                                }}>
                                                    {task.name} | {task.duration}일 | {task.progress}%
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div style={{
                display: 'flex',
                gap: '16px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                fontSize: '0.65rem',
                color: '#94a3b8'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#00e676' }} />
                    완료
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#4f8cff' }} />
                    진행중
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#64748b' }} />
                    대기
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#ff5252' }} />
                    지연
                </div>
            </div>
        </div>
    )
}

// Gantt Chart Modal/Panel
interface GanttPanelProps {
    isOpen: boolean
    onClose: () => void
}

export function GanttPanel({ isOpen, onClose }: GanttPanelProps) {
    const [selectedTask, setSelectedTask] = useState<string | null>(null)

    if (!isOpen) return null

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '1400px',
                height: '80vh',
                background: 'var(--color-bg-primary, #0a0a0f)',
                borderRadius: '16px',
                border: '1px solid rgba(79, 140, 255, 0.2)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Modal Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px 24px',
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>📊 4D BIM 공정 관리</h2>
                        <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                            송도 스마트시티 A블록 | 2025.03 ~ 2027.06
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            width: '36px',
                            height: '36px',
                            background: 'transparent',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: 'white',
                            fontSize: '1.2rem',
                            cursor: 'pointer'
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* Gantt Chart */}
                <div style={{ flex: 1, padding: '16px' }}>
                    <GanttChart
                        phases={CONSTRUCTION_PHASES}
                        currentDate={new Date()}
                        selectedTask={selectedTask}
                        onTaskClick={(task) => setSelectedTask(task.id === selectedTask ? null : task.id)}
                    />
                </div>
            </div>
        </div>
    )
}

export default GanttChart
