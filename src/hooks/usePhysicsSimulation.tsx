import { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface CollisionZone {
    id: string
    type: 'equipment' | 'worker' | 'vehicle' | 'crane' | 'material'
    position: THREE.Vector3
    radius: number
    height: number
    isMoving: boolean
    velocity?: THREE.Vector3
}

interface CollisionEvent {
    id: string
    timestamp: Date
    zone1: string
    zone2: string
    distance: number
    severity: 'warning' | 'danger' | 'critical'
    description: string
}

interface PhysicsSimulationProps {
    enabled?: boolean
    onCollisionDetected?: (event: CollisionEvent) => void
    showZones?: boolean
}

// Physics simulation and collision detection
export function usePhysicsSimulation({
    enabled = true,
    onCollisionDetected,
    showZones = false
}: PhysicsSimulationProps = {}) {
    const [zones, setZones] = useState<CollisionZone[]>(getDefaultZones())
    const [collisions, setCollisions] = useState<CollisionEvent[]>([])
    const [activeWarnings, setActiveWarnings] = useState<string[]>([])

    // Update zone positions (simulate movement)
    useEffect(() => {
        if (!enabled) return

        const interval = setInterval(() => {
            setZones(prevZones => {
                return prevZones.map(zone => {
                    if (!zone.isMoving || !zone.velocity) return zone

                    const newPosition = zone.position.clone().add(
                        zone.velocity.clone().multiplyScalar(0.5)
                    )

                    // Boundary check
                    const bounds = 60
                    if (Math.abs(newPosition.x) > bounds) zone.velocity.x *= -1
                    if (Math.abs(newPosition.z) > bounds) zone.velocity.z *= -1

                    return { ...zone, position: newPosition }
                })
            })
        }, 100)

        return () => clearInterval(interval)
    }, [enabled])

    // Collision detection
    useEffect(() => {
        if (!enabled) return

        const newCollisions: CollisionEvent[] = []
        const warnings: string[] = []

        for (let i = 0; i < zones.length; i++) {
            for (let j = i + 1; j < zones.length; j++) {
                const zone1 = zones[i]
                const zone2 = zones[j]

                const distance = zone1.position.distanceTo(zone2.position)
                const minDistance = zone1.radius + zone2.radius

                // Warning threshold (approaching)
                const warningDistance = minDistance * 2
                // Danger threshold (very close)
                const dangerDistance = minDistance * 1.2

                if (distance < warningDistance) {
                    let severity: CollisionEvent['severity'] = 'warning'
                    let description = ''

                    if (distance < minDistance) {
                        severity = 'critical'
                        description = `충돌 발생: ${zone1.id}와 ${zone2.id} 접촉!`
                    } else if (distance < dangerDistance) {
                        severity = 'danger'
                        description = `위험: ${zone1.id}와 ${zone2.id} 근접 상태`
                    } else {
                        description = `주의: ${zone1.id}와 ${zone2.id} 접근 중`
                    }

                    const collisionId = `${zone1.id}-${zone2.id}`
                    warnings.push(collisionId)

                    newCollisions.push({
                        id: collisionId,
                        timestamp: new Date(),
                        zone1: zone1.id,
                        zone2: zone2.id,
                        distance,
                        severity,
                        description
                    })
                }
            }
        }

        // Only update if there are changes
        if (newCollisions.length > 0) {
            setCollisions(newCollisions)
            newCollisions.forEach(c => {
                if (c.severity !== 'warning' && onCollisionDetected) {
                    onCollisionDetected(c)
                }
            })
        }

        setActiveWarnings(warnings)
    }, [zones, enabled, onCollisionDetected])

    // Add a new collision zone
    const addZone = (zone: CollisionZone) => {
        setZones(prev => [...prev, zone])
    }

    // Remove a collision zone
    const removeZone = (id: string) => {
        setZones(prev => prev.filter(z => z.id !== id))
    }

    // Update zone position
    const updateZonePosition = (id: string, position: THREE.Vector3) => {
        setZones(prev => prev.map(z =>
            z.id === id ? { ...z, position } : z
        ))
    }

    return {
        zones,
        collisions,
        activeWarnings,
        addZone,
        removeZone,
        updateZonePosition
    }
}

// Get default collision zones
function getDefaultZones(): CollisionZone[] {
    return [
        // Tower cranes
        {
            id: 'CRANE-01',
            type: 'crane',
            position: new THREE.Vector3(-25, 20, 0),
            radius: 15,
            height: 40,
            isMoving: false
        },
        {
            id: 'CRANE-02',
            type: 'crane',
            position: new THREE.Vector3(25, 20, 15),
            radius: 15,
            height: 40,
            isMoving: false
        },
        // Excavators
        {
            id: 'EXCAVATOR-01',
            type: 'equipment',
            position: new THREE.Vector3(-35, 2, 25),
            radius: 5,
            height: 4,
            isMoving: true,
            velocity: new THREE.Vector3(0.5, 0, 0.3)
        },
        {
            id: 'EXCAVATOR-02',
            type: 'equipment',
            position: new THREE.Vector3(30, 2, -25),
            radius: 5,
            height: 4,
            isMoving: true,
            velocity: new THREE.Vector3(-0.3, 0, 0.4)
        },
        // Dump trucks
        {
            id: 'TRUCK-01',
            type: 'vehicle',
            position: new THREE.Vector3(-40, 1.5, -20),
            radius: 4,
            height: 3,
            isMoving: true,
            velocity: new THREE.Vector3(0.8, 0, 0.2)
        },
        {
            id: 'TRUCK-02',
            type: 'vehicle',
            position: new THREE.Vector3(40, 1.5, 30),
            radius: 4,
            height: 3,
            isMoving: true,
            velocity: new THREE.Vector3(-0.6, 0, -0.4)
        },
        // Worker groups
        {
            id: 'WORKERS-A',
            type: 'worker',
            position: new THREE.Vector3(-15, 1, -10),
            radius: 6,
            height: 2,
            isMoving: false
        },
        {
            id: 'WORKERS-B',
            type: 'worker',
            position: new THREE.Vector3(15, 1, -10),
            radius: 6,
            height: 2,
            isMoving: false
        },
        {
            id: 'WORKERS-C',
            type: 'worker',
            position: new THREE.Vector3(0, 1, 20),
            radius: 8,
            height: 2,
            isMoving: false
        },
        // Material storage
        {
            id: 'MATERIAL-REBAR',
            type: 'material',
            position: new THREE.Vector3(-45, 1, 0),
            radius: 5,
            height: 2,
            isMoving: false
        },
        {
            id: 'MATERIAL-CONCRETE',
            type: 'material',
            position: new THREE.Vector3(-45, 1, 10),
            radius: 5,
            height: 2,
            isMoving: false
        }
    ]
}

// Visual representation of collision zones
interface CollisionZoneVisualizerProps {
    zones: CollisionZone[]
    activeWarnings: string[]
}

export function CollisionZoneVisualizer({ zones, activeWarnings }: CollisionZoneVisualizerProps) {
    return (
        <group>
        {
            zones.map(zone => {
                const isWarning = activeWarnings.some(w => w.includes(zone.id))
                const color = isWarning
                    ? (zone.type === 'worker' ? '#ef4444' : '#f59e0b')
                    : getZoneColor(zone.type)

                return (
                    <group key= { zone.id } position = { zone.position.toArray() } >
                        <mesh rotation={ [0, 0, 0] }>
                            <cylinderGeometry args={ [zone.radius, zone.radius, 0.2, 32] } />
                                < meshStandardMaterial color = { color } transparent opacity = { isWarning? 0.5: 0.2 } />
                                    </mesh>

                                    < mesh rotation = { [Math.PI / 2, 0, 0]} position = { [0, 0.1, 0]} >
                                        <ringGeometry args={ [zone.radius - 0.2, zone.radius, 32] } />
                                            < meshBasicMaterial color = { color } transparent opacity = { isWarning? 0.8: 0.4 } side = { THREE.DoubleSide } />
                                                </mesh>

                { isWarning && <WarningPulse radius={ zone.radius } color = { color } />}
                </group>
        )
        })
}
</group>
  )
}

// Warning pulse animation
function WarningPulse({ radius, color }: { radius: number, color: string }) {
    const meshRef = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (!meshRef.current) return
        const scale = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.1
        meshRef.current.scale.set(scale, 1, scale)
        const mat = meshRef.current.material as THREE.MeshBasicMaterial
        mat.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 5) * 0.2
    })

    return (
        <mesh ref= { meshRef } rotation = { [Math.PI / 2, 0, 0]} position = { [0, 0.2, 0]} >
            <ringGeometry args={ [radius, radius + 1, 32] } />
                < meshBasicMaterial color = { color } transparent opacity = { 0.3} side = { THREE.DoubleSide } />
                    </mesh>
  )
}

// Get color based on zone type
function getZoneColor(type: CollisionZone['type']): string {
    switch (type) {
        case 'crane': return '#f59e0b'
        case 'equipment': return '#3b82f6'
        case 'vehicle': return '#10b981'
        case 'worker': return '#ef4444'
        case 'material': return '#8b5cf6'
        default: return '#94a3b8'
    }
}

// Collision Alert Component (for UI)
export interface CollisionAlertProps {
    collisions: CollisionEvent[]
}

export function getCollisionAlerts(collisions: CollisionEvent[]): {
    critical: CollisionEvent[]
    danger: CollisionEvent[]
    warning: CollisionEvent[]
} {
    return {
        critical: collisions.filter(c => c.severity === 'critical'),
        danger: collisions.filter(c => c.severity === 'danger'),
        warning: collisions.filter(c => c.severity === 'warning')
    }
}

export default usePhysicsSimulation
