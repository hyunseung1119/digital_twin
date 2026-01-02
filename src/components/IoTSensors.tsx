import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text, Box, Cylinder, Sphere, Line, Html } from '@react-three/drei'
import * as THREE from 'three'

// IoT Sensor Types
export interface IoTSensor {
    id: string
    name: string
    type: 'temperature' | 'humidity' | 'dust' | 'gas' | 'vibration' | 'noise' | 'occupancy' | 'smoke'
    position: [number, number, number]
    floor: number
    zone: string
    value: number
    unit: string
    status: 'normal' | 'warning' | 'danger' | 'offline'
    lastUpdate: Date
    thresholds: {
        warning: number
        danger: number
    }
}

// Generate realistic sensor values
function generateSensorValue(type: IoTSensor['type'], baseValue: number): number {
    const variance = Math.random() * 10 - 5
    switch (type) {
        case 'temperature': return Math.round((baseValue + variance) * 10) / 10
        case 'humidity': return Math.min(100, Math.max(0, Math.round(baseValue + variance)))
        case 'dust': return Math.max(0, Math.round(baseValue + variance * 5))
        case 'gas': return Math.max(0, Math.round(baseValue + variance))
        case 'vibration': return Math.max(0, Math.round((baseValue + variance * 0.5) * 10) / 10)
        case 'noise': return Math.max(30, Math.round(baseValue + variance * 2))
        case 'occupancy': return Math.max(0, Math.round(baseValue + variance / 5))
        case 'smoke': return Math.max(0, Math.round(baseValue + variance))
        default: return baseValue
    }
}

// Sensor status based on thresholds
function getSensorStatus(value: number, thresholds: { warning: number; danger: number }): IoTSensor['status'] {
    if (value >= thresholds.danger) return 'danger'
    if (value >= thresholds.warning) return 'warning'
    return 'normal'
}

// IoT Sensor Hook
export function useIoTSensors() {
    const [sensors, setSensors] = useState<IoTSensor[]>(createInitialSensors())
    const [selectedSensor, setSelectedSensor] = useState<string | null>(null)

    // Update sensor values periodically
    useEffect(() => {
        const interval = setInterval(() => {
            setSensors(prev => prev.map(sensor => {
                const baseValues: Record<string, number> = {
                    temperature: 18,
                    humidity: 55,
                    dust: 45,
                    gas: 5,
                    vibration: 1.5,
                    noise: 65,
                    occupancy: 3,
                    smoke: 2
                }

                const newValue = generateSensorValue(sensor.type, baseValues[sensor.type] || 50)
                const status = Math.random() > 0.98 ? 'offline' : getSensorStatus(newValue, sensor.thresholds)

                return {
                    ...sensor,
                    value: newValue,
                    status,
                    lastUpdate: new Date()
                }
            }))
        }, 3000)

        return () => clearInterval(interval)
    }, [])

    const addSensor = (sensor: Omit<IoTSensor, 'id' | 'lastUpdate'>) => {
        const newSensor: IoTSensor = {
            ...sensor,
            id: `sensor-${Date.now()}`,
            lastUpdate: new Date()
        }
        setSensors(prev => [...prev, newSensor])
    }

    const removeSensor = (id: string) => {
        setSensors(prev => prev.filter(s => s.id !== id))
    }

    return { sensors, selectedSensor, setSelectedSensor, addSensor, removeSensor }
}

// Create initial sensors throughout the building
function createInitialSensors(): IoTSensor[] {
    const sensors: IoTSensor[] = []

    // Building A sensors (floors 1-5)
    for (let floor = 1; floor <= 5; floor++) {
        sensors.push({
            id: `temp-A-${floor}`,
            name: `온도 센서 A-${floor}층`,
            type: 'temperature',
            position: [-8, floor * 3.5 + 1, -5],
            floor,
            zone: 'A구역',
            value: 18 + Math.random() * 4,
            unit: '°C',
            status: 'normal',
            lastUpdate: new Date(),
            thresholds: { warning: 28, danger: 35 }
        })

        sensors.push({
            id: `hum-A-${floor}`,
            name: `습도 센서 A-${floor}층`,
            type: 'humidity',
            position: [-4, floor * 3.5 + 1, -5],
            floor,
            zone: 'A구역',
            value: 50 + Math.random() * 20,
            unit: '%',
            status: 'normal',
            lastUpdate: new Date(),
            thresholds: { warning: 70, danger: 85 }
        })

        if (floor <= 3) {
            sensors.push({
                id: `dust-A-${floor}`,
                name: `미세먼지 A-${floor}층`,
                type: 'dust',
                position: [-6, floor * 3.5 + 1, -8],
                floor,
                zone: 'A구역',
                value: 40 + Math.random() * 30,
                unit: 'μg/m³',
                status: 'normal',
                lastUpdate: new Date(),
                thresholds: { warning: 80, danger: 150 }
            })
        }
    }

    // Building B sensors
    for (let floor = 1; floor <= 4; floor++) {
        sensors.push({
            id: `temp-B-${floor}`,
            name: `온도 센서 B-${floor}층`,
            type: 'temperature',
            position: [8, floor * 3.5 + 1, 5],
            floor,
            zone: 'B구역',
            value: 18 + Math.random() * 4,
            unit: '°C',
            status: 'normal',
            lastUpdate: new Date(),
            thresholds: { warning: 28, danger: 35 }
        })

        sensors.push({
            id: `vib-B-${floor}`,
            name: `진동 센서 B-${floor}층`,
            type: 'vibration',
            position: [12, floor * 3.5 + 1, 8],
            floor,
            zone: 'B구역',
            value: 1 + Math.random() * 2,
            unit: 'mm/s',
            status: 'normal',
            lastUpdate: new Date(),
            thresholds: { warning: 3, danger: 5 }
        })
    }

    // Gas sensors in basement
    sensors.push({
        id: 'gas-basement-1',
        name: '가스 센서 지하 1층',
        type: 'gas',
        position: [0, -3, 0],
        floor: -1,
        zone: '지하',
        value: 2 + Math.random() * 3,
        unit: 'ppm',
        status: 'normal',
        lastUpdate: new Date(),
        thresholds: { warning: 10, danger: 25 }
    })

    // Noise sensors near equipment
    sensors.push({
        id: 'noise-1',
        name: '소음 센서 크레인 영역',
        type: 'noise',
        position: [-25, 2, 0],
        floor: 0,
        zone: '외부',
        value: 70 + Math.random() * 15,
        unit: 'dB',
        status: 'normal',
        lastUpdate: new Date(),
        thresholds: { warning: 85, danger: 100 }
    })

    return sensors
}

// Sensor 3D visualization component
interface IoTSensorMeshProps {
    sensor: IoTSensor
    isSelected: boolean
    onClick: () => void
}

export function IoTSensorMesh({ sensor, isSelected, onClick }: IoTSensorMeshProps) {
    const meshRef = useRef<THREE.Mesh>(null)

    const statusColor = useMemo(() => {
        switch (sensor.status) {
            case 'danger': return '#ef4444'
            case 'warning': return '#f59e0b'
            case 'offline': return '#6b7280'
            default: return '#10b981'
        }
    }, [sensor.status])

    const typeIcon = useMemo(() => {
        switch (sensor.type) {
            case 'temperature': return '🌡️'
            case 'humidity': return '💧'
            case 'dust': return '💨'
            case 'gas': return '☁️'
            case 'vibration': return '📳'
            case 'noise': return '🔊'
            case 'occupancy': return '👥'
            case 'smoke': return '🔥'
            default: return '📡'
        }
    }, [sensor.type])

    // Pulse animation for warning/danger
    useFrame((state) => {
        if (!meshRef.current) return
        if (sensor.status === 'warning' || sensor.status === 'danger') {
            const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1
            meshRef.current.scale.setScalar(scale)
        }
    })

    return (
        <group position={sensor.position}>
            {/* Sensor body */}
            <mesh ref={meshRef} onClick={onClick} castShadow>
                <sphereGeometry args={[0.3, 16, 16]} />
                <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={sensor.status !== 'normal' ? 0.5 : 0.1}
                />
            </mesh>

            {/* Antenna */}
            <Cylinder args={[0.02, 0.02, 0.4, 8]} position={[0, 0.4, 0]}>
                <meshStandardMaterial color="#374151" />
            </Cylinder>
            <Sphere args={[0.05, 8, 8]} position={[0, 0.6, 0]}>
                <meshStandardMaterial color={statusColor} />
            </Sphere>

            {/* Signal indicator */}
            <pointLight
                position={[0, 0, 0]}
                color={statusColor}
                intensity={isSelected ? 2 : 0.5}
                distance={3}
            />

            {/* Label when selected or hovered */}
            {isSelected && (
                <Html position={[0, 1.2, 0]} center distanceFactor={20}>
                    <div style={{
                        background: 'rgba(15, 23, 42, 0.95)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `2px solid ${statusColor}`,
                        minWidth: '140px',
                        textAlign: 'center',
                        whiteSpace: 'nowrap'
                    }}>
                        <div style={{ fontSize: '14px', marginBottom: '4px' }}>
                            {typeIcon} {sensor.name}
                        </div>
                        <div style={{
                            fontSize: '20px',
                            fontWeight: 'bold',
                            color: statusColor
                        }}>
                            {sensor.value.toFixed(1)} {sensor.unit}
                        </div>
                        <div style={{
                            fontSize: '10px',
                            color: '#94a3b8',
                            marginTop: '4px'
                        }}>
                            {sensor.zone} | 상태: {sensor.status === 'normal' ? '정상' : sensor.status === 'warning' ? '주의' : sensor.status === 'danger' ? '위험' : '오프라인'}
                        </div>
                    </div>
                </Html>
            )}
        </group>
    )
}

// IoT Sensors Fleet Component
interface IoTSensorsFleetProps {
    sensors: IoTSensor[]
    selectedSensor: string | null
    onSensorClick: (id: string) => void
    visible?: boolean
}

export function IoTSensorsFleet({ sensors, selectedSensor, onSensorClick, visible = true }: IoTSensorsFleetProps) {
    if (!visible) return null

    return (
        <group>
            {sensors.map(sensor => (
                <IoTSensorMesh
                    key={sensor.id}
                    sensor={sensor}
                    isSelected={selectedSensor === sensor.id}
                    onClick={() => onSensorClick(sensor.id)}
                />
            ))}
        </group>
    )
}

// Sensor control panel for UI
export function IoTSensorPanel({ sensors }: { sensors: IoTSensor[] }) {
    const getSensorsByStatus = (status: IoTSensor['status']) =>
        sensors.filter(s => s.status === status)

    return (
        <div style={{ fontSize: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>🟢 정상: {getSensorsByStatus('normal').length}</span>
                <span>🟡 주의: {getSensorsByStatus('warning').length}</span>
                <span>🔴 위험: {getSensorsByStatus('danger').length}</span>
                <span>⚫ 오프라인: {getSensorsByStatus('offline').length}</span>
            </div>
        </div>
    )
}

export default useIoTSensors
