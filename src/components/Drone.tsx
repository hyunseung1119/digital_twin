import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, Sphere, Text, Trail } from '@react-three/drei'
import * as THREE from 'three'

interface DroneProps {
    id: string
    path: THREE.Vector3[]
    speed?: number
    color?: string
    showPath?: boolean
    onPositionUpdate?: (position: THREE.Vector3) => void
}

// Single Drone Component
export function Drone({
    id,
    path,
    speed = 0.5,
    color = '#3b82f6',
    showPath = true,
    onPositionUpdate
}: DroneProps) {
    const droneRef = useRef<THREE.Group>(null)
    const [currentSegment, setCurrentSegment] = useState(0)
    const progressRef = useRef(0)

    useFrame((state, delta) => {
        if (!droneRef.current || path.length < 2) return

        // Update progress along path
        progressRef.current += delta * speed

        if (progressRef.current >= 1) {
            progressRef.current = 0
            setCurrentSegment((prev) => (prev + 1) % (path.length - 1))
        }

        // Interpolate position
        const start = path[currentSegment]
        const end = path[(currentSegment + 1) % path.length]

        const position = new THREE.Vector3().lerpVectors(start, end, progressRef.current)
        droneRef.current.position.copy(position)

        // Look at next point
        const lookAt = new THREE.Vector3().lerpVectors(start, end, Math.min(1, progressRef.current + 0.1))
        droneRef.current.lookAt(lookAt.x, position.y, lookAt.z)

        // Propeller rotation
        droneRef.current.children.forEach((child, i) => {
            if (child.name.startsWith('propeller')) {
                child.rotation.y += delta * 50 * (i % 2 === 0 ? 1 : -1)
            }
        })

        // Report position
        if (onPositionUpdate) {
            onPositionUpdate(position)
        }
    })

    // Path points for visualization
    const pathPoints = useMemo(() =>
        path.map(p => [p.x, p.y, p.z] as [number, number, number]),
        [path]
    )

    return (
        <group>
            {/* Drone body */}
            <group ref={droneRef} position={path[0].toArray()}>
                {/* Main body */}
                <mesh castShadow>
                    <boxGeometry args={[0.8, 0.2, 0.8]} />
                    <meshStandardMaterial color="#1e293b" />
                </mesh>

                {/* Camera dome */}
                <mesh position={[0, -0.15, 0.2]} castShadow>
                    <sphereGeometry args={[0.12, 16, 16]} />
                    <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
                </mesh>
                <mesh position={[0, -0.2, 0.2]}>
                    <cylinderGeometry args={[0.08, 0.1, 0.1, 16]} />
                    <meshStandardMaterial color="#1e293b" />
                </mesh>

                {/* Arms and propellers */}
                {[
                    [0.5, 0, 0.5],
                    [-0.5, 0, 0.5],
                    [0.5, 0, -0.5],
                    [-0.5, 0, -0.5],
                ].map((pos, i) => (
                    <group key={i} position={pos as [number, number, number]}>
                        {/* Arm */}
                        <mesh castShadow>
                            <boxGeometry args={[0.3, 0.08, 0.08]} />
                            <meshStandardMaterial color="#475569" />
                        </mesh>
                        {/* Motor housing */}
                        <mesh position={[0, 0.08, 0]} castShadow>
                            <cylinderGeometry args={[0.08, 0.08, 0.1, 8]} />
                            <meshStandardMaterial color={color} />
                        </mesh>
                        {/* Propeller */}
                        <group name={`propeller-${i}`} position={[0, 0.15, 0]}>
                            <mesh castShadow>
                                <boxGeometry args={[0.4, 0.02, 0.06]} />
                                <meshStandardMaterial color="#94a3b8" transparent opacity={0.8} />
                            </mesh>
                            <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
                                <boxGeometry args={[0.4, 0.02, 0.06]} />
                                <meshStandardMaterial color="#94a3b8" transparent opacity={0.8} />
                            </mesh>
                        </group>
                    </group>
                ))}

                {/* Status light */}
                <pointLight
                    position={[0, 0.2, 0]}
                    color={color}
                    intensity={2}
                    distance={3}
                />
                <mesh position={[0, 0.15, 0]}>
                    <sphereGeometry args={[0.05, 8, 8]} />
                    <meshBasicMaterial color={color} />
                </mesh>

                {/* ID Label */}
                <Text
                    position={[0, 0.4, 0]}
                    fontSize={0.2}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {id}
                </Text>
            </group>

            {/* Trail effect */}
            {droneRef.current && (
                <Trail
                    width={0.5}
                    length={5}
                    color={color}
                    attenuation={(t) => t * t}
                >
                    <mesh position={droneRef.current.position.toArray()}>
                        <sphereGeometry args={[0.01]} />
                        <meshBasicMaterial color={color} />
                    </mesh>
                </Trail>
            )}

            {/* Path visualization */}
            {showPath && (
                <Line
                    points={pathPoints}
                    color={color}
                    lineWidth={2}
                    dashed
                    dashSize={1}
                    gapSize={0.5}
                />
            )}

            {/* Waypoint markers */}
            {showPath && path.map((point, i) => (
                <Sphere
                    key={i}
                    args={[0.2, 8, 8]}
                    position={point.toArray()}
                >
                    <meshStandardMaterial
                        color={color}
                        transparent
                        opacity={0.5}
                    />
                </Sphere>
            ))}
        </group>
    )
}

// Drone Fleet Manager
interface DroneFleetProps {
    drones: {
        id: string
        path: THREE.Vector3[]
        speed?: number
        color?: string
    }[]
    showPaths?: boolean
}

export function DroneFleet({ drones, showPaths = true }: DroneFleetProps) {
    return (
        <group>
            {drones.map((drone) => (
                <Drone
                    key={drone.id}
                    id={drone.id}
                    path={drone.path}
                    speed={drone.speed || 0.5}
                    color={drone.color || '#3b82f6'}
                    showPath={showPaths}
                />
            ))}
        </group>
    )
}

// Predefined drone patrol paths
export function createPatrolPath(
    type: 'perimeter' | 'grid' | 'zone' | 'custom',
    center: THREE.Vector3 = new THREE.Vector3(0, 25, 0),
    size: number = 50
): THREE.Vector3[] {
    const altitude = center.y

    switch (type) {
        case 'perimeter':
            return [
                new THREE.Vector3(-size / 2, altitude, -size / 2),
                new THREE.Vector3(size / 2, altitude, -size / 2),
                new THREE.Vector3(size / 2, altitude, size / 2),
                new THREE.Vector3(-size / 2, altitude, size / 2),
                new THREE.Vector3(-size / 2, altitude, -size / 2),
            ]

        case 'grid':
            const gridPath: THREE.Vector3[] = []
            const rows = 4
            for (let i = 0; i < rows; i++) {
                const z = -size / 2 + (size / (rows - 1)) * i
                if (i % 2 === 0) {
                    gridPath.push(new THREE.Vector3(-size / 2, altitude, z))
                    gridPath.push(new THREE.Vector3(size / 2, altitude, z))
                } else {
                    gridPath.push(new THREE.Vector3(size / 2, altitude, z))
                    gridPath.push(new THREE.Vector3(-size / 2, altitude, z))
                }
            }
            return gridPath

        case 'zone':
            return [
                center.clone(),
                new THREE.Vector3(center.x + 10, altitude + 5, center.z),
                new THREE.Vector3(center.x + 10, altitude, center.z + 10),
                new THREE.Vector3(center.x, altitude - 3, center.z + 10),
                new THREE.Vector3(center.x - 10, altitude, center.z + 5),
                new THREE.Vector3(center.x - 10, altitude + 3, center.z - 5),
                center.clone(),
            ]

        default:
            return [center.clone()]
    }
}

// Hook to manage drone fleet
export function useDroneFleet() {
    const [drones, setDrones] = useState([
        {
            id: 'DRONE-01',
            path: createPatrolPath('perimeter', new THREE.Vector3(0, 30, 0), 60),
            speed: 0.3,
            color: '#3b82f6'
        },
        {
            id: 'DRONE-02',
            path: createPatrolPath('zone', new THREE.Vector3(-20, 25, -10), 30),
            speed: 0.4,
            color: '#10b981'
        },
        {
            id: 'DRONE-03',
            path: createPatrolPath('grid', new THREE.Vector3(0, 35, 0), 40),
            speed: 0.25,
            color: '#f59e0b'
        }
    ])

    const addDrone = (drone: typeof drones[0]) => {
        setDrones(prev => [...prev, drone])
    }

    const removeDrone = (id: string) => {
        setDrones(prev => prev.filter(d => d.id !== id))
    }

    const updateDronePath = (id: string, path: THREE.Vector3[]) => {
        setDrones(prev => prev.map(d =>
            d.id === id ? { ...d, path } : d
        ))
    }

    return { drones, addDrone, removeDrone, updateDronePath }
}

export default Drone
