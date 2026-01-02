import { useState, useCallback, useMemo } from 'react'
import { Box, Text, Html, Sphere, Cylinder } from '@react-three/drei'
import * as THREE from 'three'

// 긴급 상황 타입
export type EmergencyType = 'fire' | 'gas_leak' | 'collapse' | 'earthquake' | 'flood' | 'chemical'

export interface Emergency {
    id: string
    type: EmergencyType
    buildingId: string
    floor: number
    zone: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    startTime: Date
    description: string
    affectedArea: number // m²
    evacuatedPeople: number
    trappedPeople: number
    respondersAssigned: number
    status: 'active' | 'contained' | 'resolved'
}

export interface FloorInfo {
    floor: number
    name: string
    area: number
    occupancy: number
    sensorStatus: 'normal' | 'warning' | 'danger'
    temperature: number
    smokeLevel: number
    hasEmergency: boolean
}

export interface Firefighter {
    id: string
    name: string
    position: THREE.Vector3
    targetPosition: THREE.Vector3 | null
    status: 'standby' | 'moving' | 'rescuing' | 'extinguishing'
    team: string
    equipment: string[]
    health: number
    oxygenLevel: number
}

// Emergency Response Hook
export function useEmergencyResponse() {
    const [emergencies, setEmergencies] = useState<Emergency[]>([
        {
            id: 'EM-001',
            type: 'fire',
            buildingId: 'A동',
            floor: 3,
            zone: 'B구역',
            severity: 'high',
            startTime: new Date(),
            description: '전기 배선 화재 발생',
            affectedArea: 150,
            evacuatedPeople: 23,
            trappedPeople: 2,
            respondersAssigned: 8,
            status: 'active'
        }
    ])

    const [selectedFloor, setSelectedFloor] = useState<{ building: string, floor: number } | null>(null)
    const [firefighters, setFirefighters] = useState<Firefighter[]>(createInitialFirefighters())
    const [selectedFirefighter, setSelectedFirefighter] = useState<string | null>(null)
    const [isEmergencyMode, setIsEmergencyMode] = useState(false)

    // 층 정보 생성
    const floorInfo = useMemo((): FloorInfo[] => {
        const floors: FloorInfo[] = []
        for (let i = 1; i <= 5; i++) {
            const hasEmergency = emergencies.some(e => e.floor === i && e.status === 'active')
            floors.push({
                floor: i,
                name: `${i}층`,
                area: 800 + Math.random() * 200,
                occupancy: Math.floor(10 + Math.random() * 20),
                sensorStatus: hasEmergency ? 'danger' : Math.random() > 0.8 ? 'warning' : 'normal',
                temperature: hasEmergency ? 45 + Math.random() * 30 : 18 + Math.random() * 5,
                smokeLevel: hasEmergency ? 50 + Math.random() * 50 : Math.random() * 10,
                hasEmergency
            })
        }
        return floors
    }, [emergencies])

    // 소방관 이동
    const moveFirefighter = useCallback((id: string, targetPosition: THREE.Vector3) => {
        setFirefighters(prev => prev.map(f =>
            f.id === id ? { ...f, targetPosition, status: 'moving' } : f
        ))
    }, [])

    // 소방관 배치
    const deployFirefighter = useCallback((id: string, floor: number, zone: string) => {
        const targetY = floor * 3.5 + 1
        const targetPos = new THREE.Vector3(
            -10 + Math.random() * 5,
            targetY,
            -5 + Math.random() * 5
        )
        moveFirefighter(id, targetPos)
    }, [moveFirefighter])

    // 긴급 상황 추가
    const addEmergency = useCallback((emergency: Omit<Emergency, 'id' | 'startTime'>) => {
        const newEmergency: Emergency = {
            ...emergency,
            id: `EM-${Date.now()}`,
            startTime: new Date()
        }
        setEmergencies(prev => [...prev, newEmergency])
        setIsEmergencyMode(true)
    }, [])

    // 긴급 상황 해결
    const resolveEmergency = useCallback((id: string) => {
        setEmergencies(prev => prev.map(e =>
            e.id === id ? { ...e, status: 'resolved' } : e
        ))
    }, [])

    return {
        emergencies,
        selectedFloor,
        setSelectedFloor,
        floorInfo,
        firefighters,
        selectedFirefighter,
        setSelectedFirefighter,
        moveFirefighter,
        deployFirefighter,
        addEmergency,
        resolveEmergency,
        isEmergencyMode,
        setIsEmergencyMode
    }
}

function createInitialFirefighters(): Firefighter[] {
    return [
        { id: 'FF-001', name: '김대원', position: new THREE.Vector3(-55, 1, 30), targetPosition: null, status: 'standby', team: 'Alpha', equipment: ['방수총', '산소통'], health: 100, oxygenLevel: 100 },
        { id: 'FF-002', name: '이소방', position: new THREE.Vector3(-52, 1, 30), targetPosition: null, status: 'standby', team: 'Alpha', equipment: ['도끼', '산소통'], health: 100, oxygenLevel: 100 },
        { id: 'FF-003', name: '박구조', position: new THREE.Vector3(-49, 1, 30), targetPosition: null, status: 'standby', team: 'Alpha', equipment: ['들것', '응급키트'], health: 100, oxygenLevel: 100 },
        { id: 'FF-004', name: '최진압', position: new THREE.Vector3(-55, 1, 33), targetPosition: null, status: 'standby', team: 'Bravo', equipment: ['방수총', '열화상'], health: 100, oxygenLevel: 100 },
        { id: 'FF-005', name: '정응급', position: new THREE.Vector3(-52, 1, 33), targetPosition: null, status: 'standby', team: 'Bravo', equipment: ['응급키트', '제세동기'], health: 100, oxygenLevel: 100 },
        { id: 'FF-006', name: '한지휘', position: new THREE.Vector3(-49, 1, 33), targetPosition: null, status: 'standby', team: 'Command', equipment: ['무전기', '지휘봉'], health: 100, oxygenLevel: 95 },
    ]
}

// Clickable Building Floor Component
interface ClickableFloorProps {
    floor: number
    position: [number, number, number]
    size: [number, number, number]
    floorInfo: FloorInfo
    isSelected: boolean
    onClick: () => void
    hasEmergency: boolean
}

export function ClickableFloor({ floor, position, size, floorInfo, isSelected, onClick, hasEmergency }: ClickableFloorProps) {
    const color = useMemo(() => {
        if (hasEmergency) return '#ff3333'
        if (floorInfo.sensorStatus === 'warning') return '#ff9100'
        if (isSelected) return '#4f8cff'
        return '#64748b'
    }, [hasEmergency, floorInfo.sensorStatus, isSelected])

    return (
        <group position={position}>
            <Box
                args={size}
                onClick={(e) => { e.stopPropagation(); onClick() }}
                castShadow
            >
                <meshStandardMaterial
                    color={color}
                    transparent
                    opacity={isSelected ? 0.8 : 0.4}
                    emissive={hasEmergency ? '#ff0000' : '#000000'}
                    emissiveIntensity={hasEmergency ? 0.3 : 0}
                />
            </Box>

            {/* Floor label */}
            <Text
                position={[size[0] / 2 + 0.5, 0, 0]}
                fontSize={0.5}
                color={isSelected ? '#4f8cff' : '#94a3b8'}
            >
                {floor}F
            </Text>

            {/* Info popup when selected */}
            {isSelected && (
                <Html position={[size[0] / 2 + 3, 0, 0]} center distanceFactor={15}>
                    <div style={{
                        background: 'rgba(10, 10, 15, 0.95)',
                        border: `2px solid ${hasEmergency ? '#ff3333' : '#4f8cff'}`,
                        borderRadius: '12px',
                        padding: '16px',
                        minWidth: '200px',
                        color: 'white',
                        fontSize: '12px'
                    }}>
                        <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', borderBottom: '1px solid #334155', paddingBottom: '8px' }}>
                            {hasEmergency ? '🔥 ' : '🏢 '}{floorInfo.name}
                        </div>

                        <div style={{ display: 'grid', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>면적</span>
                                <span>{floorInfo.area.toFixed(0)} m²</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>재실인원</span>
                                <span>{floorInfo.occupancy}명</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>온도</span>
                                <span style={{ color: floorInfo.temperature > 40 ? '#ff3333' : 'inherit' }}>
                                    {floorInfo.temperature.toFixed(1)}°C
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>연기농도</span>
                                <span style={{ color: floorInfo.smokeLevel > 30 ? '#ff3333' : 'inherit' }}>
                                    {floorInfo.smokeLevel.toFixed(0)}%
                                </span>
                            </div>
                        </div>

                        {hasEmergency && (
                            <div style={{
                                marginTop: '12px',
                                padding: '8px',
                                background: 'rgba(255, 51, 51, 0.2)',
                                borderRadius: '8px',
                                border: '1px solid #ff3333'
                            }}>
                                ⚠️ 화재 발생 - 대피 진행중
                            </div>
                        )}
                    </div>
                </Html>
            )}

            {/* Fire effect */}
            {hasEmergency && (
                <group>
                    <pointLight position={[0, 1, 0]} color="#ff4400" intensity={2} distance={10} />
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Sphere
                            key={i}
                            args={[0.2 + Math.random() * 0.3, 8, 8]}
                            position={[
                                Math.random() * size[0] - size[0] / 2,
                                Math.random() * 0.5,
                                Math.random() * size[2] - size[2] / 2
                            ]}
                        >
                            <meshBasicMaterial color="#ff4400" transparent opacity={0.6} />
                        </Sphere>
                    ))}
                </group>
            )}
        </group>
    )
}

// Firefighter 3D Component
interface FirefighterMeshProps {
    firefighter: Firefighter
    isSelected: boolean
    onClick: () => void
}

export function FirefighterMesh({ firefighter, isSelected, onClick }: FirefighterMeshProps) {
    const statusColor = useMemo(() => {
        switch (firefighter.status) {
            case 'moving': return '#00d4ff'
            case 'rescuing': return '#00e676'
            case 'extinguishing': return '#ff9100'
            default: return '#4f8cff'
        }
    }, [firefighter.status])

    return (
        <group position={firefighter.position.toArray()} onClick={(e) => { e.stopPropagation(); onClick() }}>
            {/* Body */}
            <Cylinder args={[0.25, 0.3, 1, 8]} position={[0, 0.5, 0]}>
                <meshStandardMaterial color="#1a1a2e" />
            </Cylinder>

            {/* Helmet */}
            <Sphere args={[0.22, 16, 16]} position={[0, 1.1, 0]}>
                <meshStandardMaterial color="#ff3333" />
            </Sphere>

            {/* Oxygen tank */}
            <Cylinder args={[0.1, 0.1, 0.4, 8]} position={[0, 0.5, 0.25]}>
                <meshStandardMaterial color="#fcd34d" />
            </Cylinder>

            {/* Selection indicator */}
            {isSelected && (
                <mesh position={[0, 1.6, 0]}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshBasicMaterial color={statusColor} />
                </mesh>
            )}

            {/* Status light */}
            <pointLight position={[0, 1.3, 0]} color={statusColor} intensity={isSelected ? 2 : 0.5} distance={3} />

            {/* Label */}
            {isSelected && (
                <Html position={[0, 2, 0]} center distanceFactor={20}>
                    <div style={{
                        background: 'rgba(10, 10, 15, 0.95)',
                        border: `1px solid ${statusColor}`,
                        borderRadius: '8px',
                        padding: '8px 12px',
                        color: 'white',
                        fontSize: '11px',
                        whiteSpace: 'nowrap'
                    }}>
                        <div style={{ fontWeight: 'bold' }}>{firefighter.name}</div>
                        <div style={{ color: '#94a3b8' }}>{firefighter.team}팀 | {firefighter.equipment[0]}</div>
                        <div style={{ marginTop: '4px', display: 'flex', gap: '8px' }}>
                            <span>❤️ {firefighter.health}%</span>
                            <span>🫁 {firefighter.oxygenLevel}%</span>
                        </div>
                    </div>
                </Html>
            )}
        </group>
    )
}

// Emergency Response Fleet (combines floors + firefighters)
interface EmergencyResponseSceneProps {
    visible: boolean
    floorInfo: FloorInfo[]
    selectedFloor: { building: string; floor: number } | null
    onFloorClick: (building: string, floor: number) => void
    firefighters: Firefighter[]
    selectedFirefighter: string | null
    onFirefighterClick: (id: string) => void
}

export function EmergencyResponseScene({
    visible,
    floorInfo,
    selectedFloor,
    onFloorClick,
    firefighters,
    selectedFirefighter,
    onFirefighterClick
}: EmergencyResponseSceneProps) {
    if (!visible) return null

    return (
        <group>
            {/* Clickable floor overlays for Building A */}
            {floorInfo.map((info, i) => (
                <ClickableFloor
                    key={i}
                    floor={info.floor}
                    position={[-12, i * 3.5 + 1.75, -8]}
                    size={[20, 3, 16]}
                    floorInfo={info}
                    isSelected={selectedFloor?.floor === info.floor && selectedFloor?.building === 'A동'}
                    onClick={() => onFloorClick('A동', info.floor)}
                    hasEmergency={info.hasEmergency}
                />
            ))}

            {/* Firefighters */}
            {firefighters.map(ff => (
                <FirefighterMesh
                    key={ff.id}
                    firefighter={ff}
                    isSelected={selectedFirefighter === ff.id}
                    onClick={() => onFirefighterClick(ff.id)}
                />
            ))}

            {/* Fire truck */}
            <group position={[-55, 0, 28]}>
                <Box args={[6, 2.5, 2.5]} position={[0, 1.25, 0]} castShadow>
                    <meshStandardMaterial color="#cc0000" />
                </Box>
                <Box args={[2, 2, 2.3]} position={[4, 1, 0]} castShadow>
                    <meshStandardMaterial color="#cc0000" />
                </Box>
                <Text position={[0, 2.8, 1.3]} fontSize={0.4} color="white">
                    119 소방차
                </Text>
            </group>
        </group>
    )
}

export default useEmergencyResponse
