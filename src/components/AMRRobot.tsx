import { useRef, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Box, Sphere, Line, Trail } from '@react-three/drei'
import * as THREE from 'three'

// AMR Robot Types
export interface AMRPath {
    id: string
    waypoints: THREE.Vector3[]
    type: 'delivery' | 'patrol' | 'charging' | 'custom'
}

export interface AMRRobot {
    id: string
    name: string
    status: 'active' | 'idle' | 'charging' | 'error'
    batteryLevel: number
    payload?: {
        type: string
        weight: number
    }
    currentPath?: AMRPath
    speed: number
}

// Path planning utilities - A* algorithm simplified for demo
export function findOptimalPath(
    start: THREE.Vector3,
    end: THREE.Vector3,
    obstacles: THREE.Box3[]
): THREE.Vector3[] {
    // Simplified path finding with waypoint generation
    const path: THREE.Vector3[] = [start.clone()]

    // Check for direct path
    const direction = end.clone().sub(start)
    const distance = direction.length()

    // Add intermediate waypoints for obstacle avoidance
    const steps = Math.ceil(distance / 5)

    for (let i = 1; i < steps; i++) {
        const t = i / steps
        const waypoint = start.clone().lerp(end, t)

        // Simple obstacle avoidance - add offset if near obstacle
        obstacles.forEach(obstacle => {
            if (obstacle.distanceToPoint(waypoint) < 3) {
                // Move waypoint perpendicular to path
                const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).normalize()
                waypoint.add(perpendicular.multiplyScalar(5))
            }
        })

        path.push(waypoint)
    }

    path.push(end.clone())
    return path
}

// Generate delivery paths between two points
export function generateDeliveryPath(
    from: { name: string; position: THREE.Vector3 },
    to: { name: string; position: THREE.Vector3 }
): AMRPath {
    const waypoints = findOptimalPath(from.position, to.position, [])

    return {
        id: `delivery-${Date.now()}`,
        waypoints,
        type: 'delivery'
    }
}

// Predefined station locations
export const STATIONS = {
    materialStorage: new THREE.Vector3(-45, 0.5, 0),
    buildingA: new THREE.Vector3(-10, 0.5, -10),
    buildingB: new THREE.Vector3(10, 0.5, 10),
    chargingStation: new THREE.Vector3(-50, 0.5, -30),
    wasteArea: new THREE.Vector3(45, 0.5, -25),
    concretePlant: new THREE.Vector3(0, 0.5, -35),
}

// Predefined patrol paths
export const PATROL_PATHS: AMRPath[] = [
    {
        id: 'patrol-perimeter',
        type: 'patrol',
        waypoints: [
            new THREE.Vector3(-40, 0.5, -30),
            new THREE.Vector3(40, 0.5, -30),
            new THREE.Vector3(40, 0.5, 30),
            new THREE.Vector3(-40, 0.5, 30),
            new THREE.Vector3(-40, 0.5, -30),
        ]
    },
    {
        id: 'patrol-inner',
        type: 'patrol',
        waypoints: [
            new THREE.Vector3(-20, 0.5, -15),
            new THREE.Vector3(20, 0.5, -15),
            new THREE.Vector3(20, 0.5, 15),
            new THREE.Vector3(-20, 0.5, 15),
            new THREE.Vector3(-20, 0.5, -15),
        ]
    }
]

// AMR Robot Component
interface AMRRobotMeshProps {
    robot: AMRRobot
    showPath?: boolean
}

export function AMRRobotMesh({ robot, showPath = true }: AMRRobotMeshProps) {
    const robotRef = useRef<THREE.Group>(null)
    const [currentWaypointIndex, setCurrentWaypointIndex] = useState(0)
    const progressRef = useRef(0)
    const wheelRotation = useRef(0)

    const path = robot.currentPath?.waypoints || []
    const isMoving = robot.status === 'active' && path.length > 1

    // Path visualization
    const pathPoints = useMemo(() =>
        path.map(p => [p.x, p.y + 0.1, p.z] as [number, number, number]),
        [path]
    )

    useFrame((state, delta) => {
        if (!robotRef.current || !isMoving || path.length < 2) return

        const currentWaypoint = path[currentWaypointIndex]
        const nextIndex = (currentWaypointIndex + 1) % path.length
        const nextWaypoint = path[nextIndex]

        if (!currentWaypoint || !nextWaypoint) return

        // Update progress
        progressRef.current += delta * robot.speed * 0.2

        if (progressRef.current >= 1) {
            progressRef.current = 0
            setCurrentWaypointIndex(nextIndex)
        }

        // Interpolate position
        const position = new THREE.Vector3().lerpVectors(
            currentWaypoint,
            nextWaypoint,
            progressRef.current
        )
        robotRef.current.position.copy(position)

        // Rotate wheels
        wheelRotation.current += delta * robot.speed * 5
        robotRef.current.children.forEach(child => {
            if (child.name.startsWith('wheel')) {
                child.rotation.x = wheelRotation.current
            }
        })

        // Look at direction
        const direction = nextWaypoint.clone().sub(currentWaypoint).normalize()
        if (direction.length() > 0) {
            const angle = Math.atan2(direction.x, direction.z)
            robotRef.current.rotation.y = angle
        }
    })

    const startPosition = path[0] || new THREE.Vector3(0, 0.5, 0)
    const batteryColor = robot.batteryLevel > 50 ? '#10b981' : robot.batteryLevel > 20 ? '#f59e0b' : '#ef4444'
    const statusColor = robot.status === 'active' ? '#10b981' : robot.status === 'charging' ? '#3b82f6' : robot.status === 'error' ? '#ef4444' : '#94a3b8'

    return (
        <group>
            {/* Robot body */}
            <group ref={robotRef} position={startPosition.toArray()}>
                {/* Main chassis */}
                <Box args={[1.5, 0.4, 1]} position={[0, 0.3, 0]} castShadow>
                    <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
                </Box>

                {/* Top cover with branding */}
                <Box args={[1.2, 0.1, 0.8]} position={[0, 0.55, 0]} castShadow>
                    <meshStandardMaterial color="#3b82f6" metalness={0.5} roughness={0.3} />
                </Box>

                {/* Payload area indicator */}
                {robot.payload && (
                    <Box args={[0.8, 0.3, 0.5]} position={[0, 0.75, 0]} castShadow>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>
                )}

                {/* Wheels */}
                {[[-0.6, 0.15, 0.4], [-0.6, 0.15, -0.4], [0.6, 0.15, 0.4], [0.6, 0.15, -0.4]].map((pos, i) => (
                    <group key={i} name={`wheel-${i}`} position={pos as [number, number, number]}>
                        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                            <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
                            <meshStandardMaterial color="#374151" />
                        </mesh>
                    </group>
                ))}

                {/* Sensors (LIDAR representation) */}
                <mesh position={[0, 0.65, 0]} castShadow>
                    <cylinderGeometry args={[0.15, 0.15, 0.15, 16]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
                </mesh>

                {/* Status LED */}
                <Sphere args={[0.08, 16, 16]} position={[0.5, 0.55, 0]}>
                    <meshBasicMaterial color={statusColor} />
                </Sphere>
                <pointLight position={[0.5, 0.55, 0]} color={statusColor} intensity={0.5} distance={2} />

                {/* Battery indicator */}
                <Box args={[0.3, 0.05, 0.1]} position={[-0.5, 0.55, 0]}>
                    <meshBasicMaterial color={batteryColor} />
                </Box>

                {/* Robot ID label */}
                <Text
                    position={[0, 0.9, 0]}
                    fontSize={0.15}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {robot.id}
                </Text>

                {/* Payload label if carrying */}
                {robot.payload && (
                    <Text
                        position={[0, 1.1, 0]}
                        fontSize={0.12}
                        color="#f59e0b"
                        anchorX="center"
                        anchorY="middle"
                    >
                        📦 {robot.payload.weight}kg
                    </Text>
                )}
            </group>

            {/* Path visualization */}
            {showPath && pathPoints.length > 1 && (
                <>
                    <Line
                        points={pathPoints}
                        color="#3b82f6"
                        lineWidth={2}
                        dashed
                        dashSize={0.5}
                        gapSize={0.3}
                    />
                    {path.map((point, i) => (
                        <Sphere key={i} args={[0.15, 8, 8]} position={[point.x, point.y + 0.1, point.z]}>
                            <meshStandardMaterial color="#3b82f6" transparent opacity={0.6} />
                        </Sphere>
                    ))}
                </>
            )}
        </group>
    )
}

// AMR Fleet Manager Hook
export function useAMRFleet() {
    const [robots, setRobots] = useState<AMRRobot[]>([
        {
            id: 'AMR-001',
            name: 'AMR 로봇 #1',
            status: 'active',
            batteryLevel: 82,
            speed: 1.5,
            payload: { type: '철근', weight: 350 },
            currentPath: {
                id: 'delivery-1',
                type: 'delivery',
                waypoints: [
                    STATIONS.materialStorage,
                    new THREE.Vector3(-30, 0.5, 0),
                    new THREE.Vector3(-20, 0.5, -5),
                    STATIONS.buildingA,
                ]
            }
        },
        {
            id: 'AMR-002',
            name: 'AMR 로봇 #2',
            status: 'active',
            batteryLevel: 68,
            speed: 1.2,
            currentPath: PATROL_PATHS[1]
        },
        {
            id: 'AMR-003',
            name: 'AMR 로봇 #3',
            status: 'charging',
            batteryLevel: 25,
            speed: 1.5,
            currentPath: {
                id: 'charging',
                type: 'charging',
                waypoints: [STATIONS.chargingStation]
            }
        },
        {
            id: 'AMR-004',
            name: 'AMR 로봇 #4',
            status: 'active',
            batteryLevel: 55,
            speed: 1.8,
            payload: { type: '공구', weight: 120 },
            currentPath: {
                id: 'delivery-2',
                type: 'delivery',
                waypoints: [
                    STATIONS.concretePlant,
                    new THREE.Vector3(0, 0.5, -20),
                    new THREE.Vector3(5, 0.5, -5),
                    STATIONS.buildingB,
                ]
            }
        }
    ])

    const dispatchDelivery = (robotId: string, from: keyof typeof STATIONS, to: keyof typeof STATIONS) => {
        const path = generateDeliveryPath(
            { name: from, position: STATIONS[from] },
            { name: to, position: STATIONS[to] }
        )

        setRobots(prev => prev.map(r =>
            r.id === robotId ? { ...r, currentPath: path, status: 'active' } : r
        ))
    }

    const sendToCharge = (robotId: string) => {
        const chargePath: AMRPath = {
            id: 'charge-' + robotId,
            type: 'charging',
            waypoints: [STATIONS.chargingStation]
        }

        setRobots(prev => prev.map(r =>
            r.id === robotId ? { ...r, currentPath: chargePath, status: 'charging' } : r
        ))
    }

    const startPatrol = (robotId: string, patrolId: string) => {
        const patrol = PATROL_PATHS.find(p => p.id === patrolId)
        if (patrol) {
            setRobots(prev => prev.map(r =>
                r.id === robotId ? { ...r, currentPath: patrol, status: 'active' } : r
            ))
        }
    }

    return {
        robots,
        dispatchDelivery,
        sendToCharge,
        startPatrol
    }
}

// AMR Fleet Component for 3D scene
interface AMRFleetProps {
    showPaths?: boolean
}

export function AMRFleet({ showPaths = true }: AMRFleetProps) {
    const { robots } = useAMRFleet()

    return (
        <group>
            {robots.map(robot => (
                <AMRRobotMesh key={robot.id} robot={robot} showPath={showPaths} />
            ))}

            {/* Charging station visualization */}
            <group position={STATIONS.chargingStation.toArray()}>
                <Box args={[3, 0.2, 2]} position={[0, 0.1, 0]}>
                    <meshStandardMaterial color="#1e293b" />
                </Box>
                <Box args={[0.5, 1, 0.3]} position={[0, 0.6, -0.8]}>
                    <meshStandardMaterial color="#3b82f6" />
                </Box>
                <Text position={[0, 1.3, -0.8]} fontSize={0.2} color="#10b981" anchorX="center">
                    ⚡ 충전소
                </Text>
            </group>
        </group>
    )
}

export default AMRFleet
