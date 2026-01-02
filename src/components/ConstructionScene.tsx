import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box, Cylinder, Cone } from '@react-three/drei'
import * as THREE from 'three'

interface ConstructionSceneProps {
    progress: number
}

// Building component with progressive construction
function Building({
    position,
    floors,
    width,
    depth,
    progress,
    color
}: {
    position: [number, number, number]
    floors: number
    width: number
    depth: number
    progress: number
    color: string
}) {
    const floorHeight = 3
    const maxFloors = Math.ceil((progress / 100) * floors)

    return (
        <group position={position}>
            {/* Foundation */}
            <Box
                args={[width + 2, 1, depth + 2]}
                position={[0, -0.5, 0]}
                castShadow
                receiveShadow
            >
                <meshStandardMaterial color="#475569" />
            </Box>

            {/* Floor slabs */}
            {Array.from({ length: maxFloors }).map((_, i) => (
                <group key={i} position={[0, i * floorHeight, 0]}>
                    {/* Slab */}
                    <Box
                        args={[width, 0.3, depth]}
                        position={[0, 0.15, 0]}
                        castShadow
                        receiveShadow
                    >
                        <meshStandardMaterial color="#94a3b8" />
                    </Box>

                    {/* Columns */}
                    {[
                        [-width / 2 + 1, -depth / 2 + 1],
                        [width / 2 - 1, -depth / 2 + 1],
                        [-width / 2 + 1, depth / 2 - 1],
                        [width / 2 - 1, depth / 2 - 1],
                    ].map(([x, z], j) => (
                        <Box
                            key={j}
                            args={[0.6, floorHeight, 0.6]}
                            position={[x, floorHeight / 2, z]}
                            castShadow
                        >
                            <meshStandardMaterial color="#64748b" />
                        </Box>
                    ))}

                    {/* Facade - only if we're past foundation phase */}
                    {progress > 40 && i < maxFloors - 1 && (
                        <>
                            {/* Front wall with windows */}
                            <Box
                                args={[width, floorHeight - 0.5, 0.2]}
                                position={[0, floorHeight / 2 + 0.25, -depth / 2]}
                                castShadow
                            >
                                <meshStandardMaterial color={color} transparent opacity={0.9} />
                            </Box>

                            {/* Glass windows */}
                            {[-2, 0, 2].map((xOffset, idx) => (
                                <Box
                                    key={idx}
                                    args={[1.5, 1.8, 0.1]}
                                    position={[xOffset, floorHeight / 2 + 0.3, -depth / 2 + 0.1]}
                                >
                                    <meshStandardMaterial
                                        color="#38bdf8"
                                        transparent
                                        opacity={0.6}
                                        metalness={0.9}
                                        roughness={0.1}
                                    />
                                </Box>
                            ))}
                        </>
                    )}
                </group>
            ))}

            {/* Scaffolding for current floor */}
            {maxFloors > 0 && maxFloors < floors && (
                <Scaffolding
                    position={[width / 2 + 1, (maxFloors - 1) * floorHeight, 0]}
                    height={floorHeight * 2}
                />
            )}
        </group>
    )
}

// Scaffolding component
function Scaffolding({ position, height }: { position: [number, number, number], height: number }) {
    return (
        <group position={position}>
            {/* Vertical poles */}
            {[[-0.5, -1], [-0.5, 1], [0.5, -1], [0.5, 1]].map(([x, z], i) => (
                <Cylinder
                    key={i}
                    args={[0.05, 0.05, height]}
                    position={[x, height / 2, z]}
                >
                    <meshStandardMaterial color="#f59e0b" />
                </Cylinder>
            ))}

            {/* Horizontal bars */}
            {Array.from({ length: Math.floor(height / 2) }).map((_, i) => (
                <group key={i} position={[0, i * 2 + 1, 0]}>
                    <Box args={[1, 0.05, 0.05]} position={[0, 0, -1]}>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>
                    <Box args={[1, 0.05, 0.05]} position={[0, 0, 1]}>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>
                    <Box args={[0.05, 0.05, 2]} position={[-0.5, 0, 0]}>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>
                    <Box args={[0.05, 0.05, 2]} position={[0.5, 0, 0]}>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>
                </group>
            ))}
        </group>
    )
}

// Tower Crane component
function TowerCrane({ position, rotation = 0 }: { position: [number, number, number], rotation?: number }) {
    const craneRef = useRef<THREE.Group>(null)
    const hookRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (craneRef.current) {
            craneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.3 + rotation
        }
        if (hookRef.current) {
            hookRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 2 - 10
            hookRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.3) * 5 + 10
        }
    })

    return (
        <group position={position}>
            {/* Base */}
            <Box args={[4, 1, 4]} position={[0, 0.5, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Tower */}
            <Box args={[1.5, 40, 1.5]} position={[0, 20, 0]} castShadow>
                <meshStandardMaterial color="#fbbf24" />
            </Box>

            {/* Rotating part */}
            <group ref={craneRef} position={[0, 40, 0]}>
                {/* Counter jib */}
                <Box args={[8, 1, 1]} position={[-4, 0.5, 0]} castShadow>
                    <meshStandardMaterial color="#fbbf24" />
                </Box>

                {/* Counterweight */}
                <Box args={[3, 2, 2]} position={[-7, 0, 0]} castShadow>
                    <meshStandardMaterial color="#64748b" />
                </Box>

                {/* Main jib */}
                <Box args={[30, 0.8, 0.8]} position={[15, 0.5, 0]} castShadow>
                    <meshStandardMaterial color="#fbbf24" />
                </Box>

                {/* Hook assembly */}
                <group ref={hookRef} position={[10, -10, 0]}>
                    {/* Cable */}
                    <Cylinder args={[0.02, 0.02, 30]} position={[0, 15, 0]}>
                        <meshStandardMaterial color="#334155" />
                    </Cylinder>

                    {/* Hook block */}
                    <Box args={[0.5, 1, 0.5]} position={[0, 0, 0]}>
                        <meshStandardMaterial color="#ef4444" />
                    </Box>

                    {/* Hook */}
                    <Cone args={[0.3, 0.5, 8]} position={[0, -0.5, 0]} rotation={[Math.PI, 0, 0]}>
                        <meshStandardMaterial color="#ef4444" />
                    </Cone>
                </group>
            </group>

            {/* Operator cabin */}
            <Box args={[2, 2, 2]} position={[1.5, 39, 0]} castShadow>
                <meshStandardMaterial color="#1e293b" />
            </Box>
        </group>
    )
}

// Excavator component
function Excavator({ position, rotation = 0 }: { position: [number, number, number], rotation?: number }) {
    const armRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (armRef.current) {
            armRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8) * 0.2 - 0.3
        }
    })

    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Tracks */}
            <Box args={[6, 1, 2]} position={[0, 0.5, -1.5]} castShadow>
                <meshStandardMaterial color="#1e293b" />
            </Box>
            <Box args={[6, 1, 2]} position={[0, 0.5, 1.5]} castShadow>
                <meshStandardMaterial color="#1e293b" />
            </Box>

            {/* Body */}
            <Box args={[4, 2, 4]} position={[0, 2, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Cabin */}
            <Box args={[1.5, 1.5, 2]} position={[1, 3.5, 0]} castShadow>
                <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
            </Box>

            {/* Arm */}
            <group ref={armRef} position={[-1.5, 3, 0]}>
                <Box args={[4, 0.8, 0.8]} position={[-2, 0, 0]} rotation={[0, 0, 0.3]} castShadow>
                    <meshStandardMaterial color="#f59e0b" />
                </Box>

                {/* Bucket */}
                <Box args={[1.5, 1, 2]} position={[-4.5, -0.5, 0]} castShadow>
                    <meshStandardMaterial color="#64748b" />
                </Box>
            </group>
        </group>
    )
}

// Dump Truck component
function DumpTruck({ position, rotation = 0 }: { position: [number, number, number], rotation?: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Wheels */}
            {[[-2, -1.5], [-2, 1.5], [1.5, -1.5], [1.5, 1.5], [2.5, -1.5], [2.5, 1.5]].map(([x, z], i) => (
                <Cylinder
                    key={i}
                    args={[0.6, 0.6, 0.4, 16]}
                    position={[x, 0.6, z]}
                    rotation={[Math.PI / 2, 0, 0]}
                    castShadow
                >
                    <meshStandardMaterial color="#1e293b" />
                </Cylinder>
            ))}

            {/* Cabin */}
            <Box args={[2.5, 2, 3]} position={[-2, 2, 0]} castShadow>
                <meshStandardMaterial color="#3b82f6" />
            </Box>

            {/* Windshield */}
            <Box args={[0.1, 1.2, 2.2]} position={[-3.2, 2.3, 0]} castShadow>
                <meshStandardMaterial color="#e2e8f0" transparent opacity={0.4} />
            </Box>

            {/* Dump bed */}
            <Box args={[5, 0.2, 3.5]} position={[1.5, 1.5, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            {/* Side walls */}
            <Box args={[5, 1.5, 0.2]} position={[1.5, 2.25, -1.65]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            <Box args={[5, 1.5, 0.2]} position={[1.5, 2.25, 1.65]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            <Box args={[0.2, 1.5, 3.5]} position={[4, 2.25, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Load (dirt/materials) */}
            <Box args={[4.5, 1, 3]} position={[1.5, 2.5, 0]} castShadow>
                <meshStandardMaterial color="#78716c" />
            </Box>
        </group>
    )
}

// Concrete Mixer component
function ConcreteMixer({ position, rotation = 0 }: { position: [number, number, number], rotation?: number }) {
    const drumRef = useRef<THREE.Mesh>(null)

    useFrame(() => {
        if (drumRef.current) {
            drumRef.current.rotation.x += 0.02
        }
    })

    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Wheels */}
            {[[-1.5, -1.2], [-1.5, 1.2], [1.5, -1.2], [1.5, 1.2]].map(([x, z], i) => (
                <Cylinder
                    key={i}
                    args={[0.5, 0.5, 0.3, 16]}
                    position={[x, 0.5, z]}
                    rotation={[Math.PI / 2, 0, 0]}
                    castShadow
                >
                    <meshStandardMaterial color="#1e293b" />
                </Cylinder>
            ))}

            {/* Cabin */}
            <Box args={[2, 1.8, 2]} position={[-1.5, 1.9, 0]} castShadow>
                <meshStandardMaterial color="#ef4444" />
            </Box>

            {/* Drum */}
            <Cylinder
                ref={drumRef}
                args={[1.5, 1.2, 4, 8]}
                position={[1.5, 2.5, 0]}
                rotation={[0, 0, Math.PI / 6]}
                castShadow
            >
                <meshStandardMaterial color="#94a3b8" />
            </Cylinder>
        </group>
    )
}

// Safety Zone marker
function SafetyZone({ position, radius }: { position: [number, number, number], radius: number }) {
    return (
        <group position={position}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <ringGeometry args={[radius - 0.5, radius, 32]} />
                <meshStandardMaterial color="#ef4444" transparent opacity={0.3} side={THREE.DoubleSide} />
            </mesh>

            {/* Warning poles */}
            {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i / 8) * Math.PI * 2
                const x = Math.cos(angle) * radius
                const z = Math.sin(angle) * radius
                return (
                    <group key={i} position={[x, 0, z]}>
                        <Cylinder args={[0.1, 0.1, 1.5, 8]} position={[0, 0.75, 0]}>
                            <meshStandardMaterial color="#fbbf24" />
                        </Cylinder>
                        <Cylinder args={[0.1, 0.1, 0.3, 8]} position={[0, 1.2, 0]}>
                            <meshStandardMaterial color="#1e293b" />
                        </Cylinder>
                    </group>
                )
            })}
        </group>
    )
}

// Material stacks
function MaterialStack({ position, type }: { position: [number, number, number], type: 'rebar' | 'concrete' | 'lumber' }) {
    const colors = {
        rebar: '#64748b',
        concrete: '#94a3b8',
        lumber: '#d97706'
    }

    return (
        <group position={position}>
            {type === 'rebar' && (
                // Rebar bundles
                Array.from({ length: 3 }).map((_, row) => (
                    Array.from({ length: 5 }).map((_, col) => (
                        <Cylinder
                            key={`${row}-${col}`}
                            args={[0.1, 0.1, 6, 8]}
                            position={[col * 0.25, row * 0.25 + 0.12, 0]}
                            rotation={[0, 0, Math.PI / 2]}
                            castShadow
                        >
                            <meshStandardMaterial color={colors.rebar} />
                        </Cylinder>
                    ))
                ))
            )}

            {type === 'concrete' && (
                // Concrete blocks
                Array.from({ length: 3 }).map((_, row) => (
                    Array.from({ length: 4 }).map((_, col) => (
                        <Box
                            key={`${row}-${col}`}
                            args={[0.6, 0.4, 0.8]}
                            position={[col * 0.7, row * 0.45 + 0.2, 0]}
                            castShadow
                        >
                            <meshStandardMaterial color={colors.concrete} />
                        </Box>
                    ))
                ))
            )}

            {type === 'lumber' && (
                // Lumber stack
                Array.from({ length: 4 }).map((_, row) => (
                    Array.from({ length: 6 }).map((_, col) => (
                        <Box
                            key={`${row}-${col}`}
                            args={[4, 0.15, 0.2]}
                            position={[0, row * 0.2 + 0.1, col * 0.25]}
                            castShadow
                        >
                            <meshStandardMaterial color={colors.lumber} />
                        </Box>
                    ))
                ))
            )}
        </group>
    )
}

// Workers (simplified representation)
function Worker({ position }: { position: [number, number, number] }) {
    const workerRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (workerRef.current) {
            workerRef.current.position.y = Math.sin(state.clock.elapsedTime * 3 + position[0]) * 0.05
        }
    })

    return (
        <group ref={workerRef} position={position}>
            {/* Body */}
            <Cylinder args={[0.2, 0.25, 0.8, 8]} position={[0, 0.4, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Cylinder>

            {/* Head */}
            <mesh position={[0, 0.95, 0]} castShadow>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial color="#fcd34d" />
            </mesh>

            {/* Hard hat */}
            <mesh position={[0, 1.05, 0]}>
                <sphereGeometry args={[0.18, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#fbbf24" />
            </mesh>
        </group>
    )
}

// Main construction scene
export default function ConstructionScene({ progress }: ConstructionSceneProps) {
    // Generate worker positions
    const workerPositions = useMemo(() => {
        const positions: [number, number, number][] = []
        for (let i = 0; i < 20; i++) {
            positions.push([
                Math.random() * 60 - 30,
                0,
                Math.random() * 60 - 30
            ])
        }
        return positions
    }, [])

    return (
        <group>
            {/* Ground */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[200, 200]} />
                <meshStandardMaterial color="#78716c" />
            </mesh>

            {/* Construction site boundary */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <ringGeometry args={[78, 80, 4]} />
                <meshStandardMaterial color="#f59e0b" />
            </mesh>

            {/* Main Buildings */}
            <Building
                position={[-15, 0, -10]}
                floors={12}
                width={12}
                depth={10}
                progress={progress}
                color="#3b82f6"
            />
            <Building
                position={[15, 0, -10]}
                floors={8}
                width={10}
                depth={8}
                progress={Math.max(0, progress - 20)}
                color="#10b981"
            />
            <Building
                position={[0, 0, 20]}
                floors={15}
                width={14}
                depth={12}
                progress={Math.max(0, progress - 10)}
                color="#8b5cf6"
            />

            {/* Tower Cranes */}
            <TowerCrane position={[-25, 0, 0]} rotation={0.5} />
            <TowerCrane position={[25, 0, 15]} rotation={-0.3} />

            {/* Equipment */}
            <Excavator position={[-35, 0, 25]} rotation={Math.PI / 4} />
            <Excavator position={[30, 0, -25]} rotation={-Math.PI / 3} />
            <DumpTruck position={[-40, 0, -20]} rotation={Math.PI / 6} />
            <DumpTruck position={[40, 0, 30]} rotation={Math.PI} />
            <ConcreteMixer position={[-10, 0, 35]} rotation={-Math.PI / 4} />

            {/* Safety Zones */}
            <SafetyZone position={[-25, 0, 0]} radius={15} />
            <SafetyZone position={[25, 0, 15]} radius={15} />

            {/* Material Storage */}
            <MaterialStack position={[-45, 0, 0]} type="rebar" />
            <MaterialStack position={[-45, 0, 10]} type="concrete" />
            <MaterialStack position={[45, 0, -15]} type="lumber" />
            <MaterialStack position={[45, 0, -5]} type="rebar" />

            {/* Workers */}
            {workerPositions.map((pos, i) => (
                <Worker key={i} position={pos} />
            ))}

            {/* Site office */}
            <group position={[45, 0, 40]}>
                <Box args={[8, 3, 4]} position={[0, 1.5, 0]} castShadow>
                    <meshStandardMaterial color="#64748b" />
                </Box>
                <Box args={[1.5, 2, 0.1]} position={[-2, 1.5, -2]} castShadow>
                    <meshStandardMaterial color="#1e293b" />
                </Box>
                <Box args={[2, 1.5, 0.1]} position={[1, 1.75, -2]} castShadow>
                    <meshStandardMaterial color="#bae6fd" transparent opacity={0.5} />
                </Box>
            </group>
        </group>
    )
}
