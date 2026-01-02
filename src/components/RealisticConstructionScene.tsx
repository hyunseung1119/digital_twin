import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box, Cylinder, Sphere, Text } from '@react-three/drei'
import * as THREE from 'three'

// Realistic Construction Scene Component
interface RealisticConstructionSceneProps {
    progress: number
}

export default function RealisticConstructionScene({ progress }: RealisticConstructionSceneProps) {
    return (
        <group>
            {/* Ground and Site */}
            <Ground />
            <SiteBoundary />

            {/* Main Buildings */}
            <RealisticBuilding position={[-12, 0, -8]} floors={5} progress={progress} name="A동" />
            <RealisticBuilding position={[12, 0, 8]} floors={4} progress={progress * 0.9} name="B동" />

            {/* Tower Cranes */}
            <TowerCrane position={[-30, 0, 0]} height={45} armLength={35} rotation={Math.PI * 0.3} />
            <TowerCrane position={[25, 0, 20]} height={40} armLength={30} rotation={-Math.PI * 0.2} />

            {/* Heavy Equipment */}
            <Excavator position={[35, 0, -25]} rotation={Math.PI * 0.4} />
            <Excavator position={[-40, 0, -15]} rotation={-Math.PI * 0.3} />
            <WheelLoader position={[-35, 0, 20]} rotation={Math.PI * 0.1} />
            <Forklift position={[-45, 0, -5]} rotation={0} />

            {/* Trucks */}
            <DumpTruck position={[20, 0, -30]} rotation={Math.PI / 4} isMoving />
            <DumpTruck position={[-25, 0, 25]} rotation={-Math.PI / 3} />
            <ConcreteMixer position={[0, 0, -35]} />
            <ConcretePump position={[8, 0, -35]} />

            {/* Site Features */}
            <Scaffolding position={[-20, 0, -15]} floors={4} />
            <Scaffolding position={[5, 0, 15]} floors={3} />
            <MaterialYard position={[-45, 0, 5]} />
            <SiteOffice position={[45, 0, -30]} />

            {/* Workers - Many more for realism */}
            <AnimatedWorkerGroups />

            {/* Portable Toilet & Rest Area */}
            <PortableToilets position={[40, 0, 20]} />
            <RestArea position={[35, 0, 25]} />

            {/* Temporary Facilities */}
            <TemporaryFencing />
            <SafetySignage />

            {/* Additional Details */}
            <ToolStorage position={[-48, 0, -20]} />
            <WaterTank position={[48, 0, 0]} />
            <GeneratorUnit position={[45, 0, 10]} />
            <LightingTowers />
        </group>
    )
}

// Realistic Ground with more detail
function Ground() {
    return (
        <group>
            {/* Main ground - road/parking */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
                <planeGeometry args={[200, 200]} />
                <meshStandardMaterial color="#3a3a3a" roughness={0.9} />
            </mesh>

            {/* Construction site area - dirt */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[100, 80]} />
                <meshStandardMaterial color="#8B7355" roughness={1} />
            </mesh>

            {/* Tire tracks on dirt */}
            {Array.from({ length: 5 }).map((_, i) => (
                <mesh key={i} rotation={[-Math.PI / 2, 0, Math.random() * 0.3]} position={[-20 + i * 12, 0.01, -10 + Math.random() * 20]} receiveShadow>
                    <planeGeometry args={[20, 1.5]} />
                    <meshStandardMaterial color="#6B5B4F" roughness={1} />
                </mesh>
            ))}

            {/* Concrete areas */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0.02, -10]} receiveShadow>
                <planeGeometry args={[30, 25]} />
                <meshStandardMaterial color="#9CA3AF" roughness={0.8} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, 0.02, 10]} receiveShadow>
                <planeGeometry args={[25, 20]} />
                <meshStandardMaterial color="#9CA3AF" roughness={0.8} />
            </mesh>

            {/* Gravel paths */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 35]} receiveShadow>
                <planeGeometry args={[30, 8]} />
                <meshStandardMaterial color="#B8A898" roughness={1} />
            </mesh>

            {/* Puddles */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, 0.02, 5]} receiveShadow>
                <circleGeometry args={[2, 32]} />
                <meshStandardMaterial color="#5a7a8a" roughness={0.1} metalness={0.3} />
            </mesh>
        </group>
    )
}

// Site Boundary with Fence
function SiteBoundary() {
    const posts = useMemo(() => {
        const p: THREE.Vector3[] = []
        const half = 50
        for (let x = -half; x <= half; x += 5) {
            p.push(new THREE.Vector3(x, 0, -40))
            p.push(new THREE.Vector3(x, 0, 40))
        }
        for (let z = -40; z <= 40; z += 5) {
            p.push(new THREE.Vector3(-50, 0, z))
            p.push(new THREE.Vector3(50, 0, z))
        }
        return p
    }, [])

    return (
        <group>
            {posts.map((pos, i) => (
                <group key={i} position={pos.toArray()}>
                    <Cylinder args={[0.08, 0.08, 2.5, 8]} position={[0, 1.25, 0]}>
                        <meshStandardMaterial color="#f97316" />
                    </Cylinder>
                </group>
            ))}

            {/* Entry gate */}
            <group position={[0, 0, 40]}>
                <Box args={[8, 3.5, 0.3]} position={[0, 1.75, 0]}>
                    <meshStandardMaterial color="#1e40af" />
                </Box>
                <Text position={[0, 2.8, 0.2]} fontSize={0.5} color="white">
                    P6IX SC 건설현장
                </Text>
                <Text position={[0, 2.0, 0.2]} fontSize={0.25} color="#94a3b8">
                    송도 스마트시티 A블록 | 안전제일
                </Text>
            </group>
        </group>
    )
}

// Excavator with animated arm
function Excavator({ position, rotation }: { position: [number, number, number]; rotation: number }) {
    const armRef = useRef<THREE.Group>(null)
    const bucketRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (armRef.current) {
            armRef.current.rotation.x = -0.3 + Math.sin(state.clock.elapsedTime * 0.5) * 0.15
        }
        if (bucketRef.current) {
            bucketRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5 + 1) * 0.3
        }
    })

    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Tracks */}
            <Box args={[1.2, 0.5, 4]} position={[-1, 0.25, 0]} castShadow>
                <meshStandardMaterial color="#1f1f1f" />
            </Box>
            <Box args={[1.2, 0.5, 4]} position={[1, 0.25, 0]} castShadow>
                <meshStandardMaterial color="#1f1f1f" />
            </Box>

            {/* Body */}
            <Box args={[2.5, 1.5, 3]} position={[0, 1.25, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Cabin */}
            <Box args={[1.8, 1.5, 1.5]} position={[0, 2.25, -0.5]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            <Box args={[1.4, 1, 0.1]} position={[0, 2.4, 0.2]}>
                <meshStandardMaterial color="#60a5fa" transparent opacity={0.7} />
            </Box>

            {/* Arm */}
            <group ref={armRef} position={[0, 2, 1.2]}>
                <Box args={[0.4, 0.4, 4]} position={[0, 0, 2]} castShadow>
                    <meshStandardMaterial color="#f59e0b" />
                </Box>

                {/* Forearm */}
                <group ref={bucketRef} position={[0, 0, 4]}>
                    <Box args={[0.3, 0.3, 2.5]} position={[0, 0, 1.25]} castShadow>
                        <meshStandardMaterial color="#f59e0b" />
                    </Box>

                    {/* Bucket */}
                    <group position={[0, -0.3, 2.5]}>
                        <Box args={[1.2, 0.8, 0.8]} castShadow>
                            <meshStandardMaterial color="#4b5563" />
                        </Box>
                    </group>
                </group>
            </group>
        </group>
    )
}

// Wheel Loader
function WheelLoader({ position, rotation }: { position: [number, number, number]; rotation: number }) {
    const bucketRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (bucketRef.current) {
            bucketRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2
        }
    })

    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Wheels */}
            {[[-1.3, 0.6, 1.5], [1.3, 0.6, 1.5], [-1.3, 0.6, -1.5], [1.3, 0.6, -1.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.6, 0.6, 0.5, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}

            {/* Body */}
            <Box args={[2, 1.5, 3.5]} position={[0, 1.5, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Cabin */}
            <Box args={[1.8, 1.5, 1.5]} position={[0, 2.75, -0.5]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>

            {/* Bucket arm */}
            <group ref={bucketRef} position={[0, 1.5, 2]}>
                <Box args={[0.3, 0.3, 2]} position={[-0.6, 0.5, 1]} castShadow>
                    <meshStandardMaterial color="#f59e0b" />
                </Box>
                <Box args={[0.3, 0.3, 2]} position={[0.6, 0.5, 1]} castShadow>
                    <meshStandardMaterial color="#f59e0b" />
                </Box>
                <Box args={[2, 1, 1.5]} position={[0, 0, 2.5]} castShadow>
                    <meshStandardMaterial color="#4b5563" />
                </Box>
            </group>
        </group>
    )
}

// Forklift
function Forklift({ position, rotation }: { position: [number, number, number]; rotation: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            {/* Wheels */}
            {[[-0.5, 0.2, 0.8], [0.5, 0.2, 0.8], [-0.5, 0.2, -0.5], [0.5, 0.2, -0.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.2, 0.2, 0.2, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}

            {/* Body */}
            <Box args={[1.2, 0.8, 1.5]} position={[0, 0.6, 0]} castShadow>
                <meshStandardMaterial color="#22c55e" />
            </Box>

            {/* Mast */}
            <Box args={[0.1, 2, 0.1]} position={[-0.4, 1.2, 1]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Box args={[0.1, 2, 0.1]} position={[0.4, 1.2, 1]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>

            {/* Forks */}
            <Box args={[0.1, 0.05, 1]} position={[-0.3, 0.3, 1.5]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Box args={[0.1, 0.05, 1]} position={[0.3, 0.3, 1.5]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>

            {/* Counterweight */}
            <Box args={[1, 0.6, 0.5]} position={[0, 0.5, -0.8]} castShadow>
                <meshStandardMaterial color="#1f2937" />
            </Box>

            {/* Overhead guard */}
            <Box args={[1.2, 0.1, 1.2]} position={[0, 2, 0]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
        </group>
    )
}

// Dump Truck with optional movement
function DumpTruck({ position, rotation, isMoving = false }: { position: [number, number, number]; rotation: number; isMoving?: boolean }) {
    const groupRef = useRef<THREE.Group>(null)
    const wheelRefs = useRef<THREE.Mesh[]>([])

    useFrame((state, delta) => {
        if (isMoving && groupRef.current) {
            // Simple back and forth movement
            groupRef.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 0.2) * 5
            groupRef.current.position.z = position[2] + Math.cos(state.clock.elapsedTime * 0.2) * 5

            wheelRefs.current.forEach(wheel => {
                if (wheel) wheel.rotation.x += delta * 2
            })
        }
    })

    return (
        <group ref={groupRef} position={position} rotation={[0, rotation, 0]}>
            {/* Wheels */}
            {[[-1.5, 0.5, 2], [1.5, 0.5, 2], [-1.5, 0.5, -1], [1.5, 0.5, -1], [-1.5, 0.5, -2.5], [1.5, 0.5, -2.5]].map((pos, i) => (
                <Cylinder
                    key={i}
                    ref={el => { if (el) wheelRefs.current[i] = el }}
                    args={[0.5, 0.5, 0.4, 16]}
                    rotation={[0, 0, Math.PI / 2]}
                    position={pos as [number, number, number]}
                    castShadow
                >
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}

            {/* Cab */}
            <Box args={[2.5, 2, 2]} position={[0, 1.5, 2.5]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            <Box args={[2, 1.2, 0.1]} position={[0, 1.8, 3.5]}>
                <meshStandardMaterial color="#60a5fa" transparent opacity={0.7} />
            </Box>

            {/* Dump bed */}
            <Box args={[2.8, 0.2, 5]} position={[0, 1.1, -1]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Box args={[0.2, 1.2, 5]} position={[-1.4, 1.7, -1]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Box args={[0.2, 1.2, 5]} position={[1.4, 1.7, -1]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Box args={[2.8, 1.2, 0.2]} position={[0, 1.7, -3.5]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>

            {/* Dirt/gravel load */}
            <mesh position={[0, 1.8, -1]} castShadow>
                <boxGeometry args={[2.4, 0.8, 4.5]} />
                <meshStandardMaterial color="#8B7355" roughness={1} />
            </mesh>
        </group>
    )
}

// Concrete Mixer Truck
function ConcreteMixer({ position }: { position: [number, number, number] }) {
    const drumRef = useRef<THREE.Mesh>(null)

    useFrame((state, delta) => {
        if (drumRef.current) {
            drumRef.current.rotation.z += delta * 0.5
        }
    })

    return (
        <group position={position}>
            {/* Cab */}
            <Box args={[2.5, 2, 2]} position={[0, 1.5, 2]} castShadow>
                <meshStandardMaterial color="#dc2626" />
            </Box>
            <Box args={[2, 1.2, 0.1]} position={[0, 1.8, 3]}>
                <meshStandardMaterial color="#60a5fa" transparent opacity={0.7} />
            </Box>

            {/* Wheels */}
            {[[-1.2, 0.5, 2], [1.2, 0.5, 2], [-1.2, 0.5, -1], [1.2, 0.5, -1], [-1.2, 0.5, -2.5], [1.2, 0.5, -2.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.5, 0.5, 0.4, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}

            {/* Drum */}
            <Cylinder ref={drumRef} args={[1.2, 1, 4, 16]} rotation={[0.3, 0, Math.PI / 2]} position={[0, 2.2, -1]} castShadow>
                <meshStandardMaterial color="#dc2626" />
            </Cylinder>

            {/* Spiral on drum */}
            <mesh position={[0, 2.2, -1]} rotation={[0.3, 0, Math.PI / 2]}>
                <torusGeometry args={[1.1, 0.08, 8, 32, Math.PI * 4]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
        </group>
    )
}

// Concrete Pump Truck
function ConcretePump({ position }: { position: [number, number, number] }) {
    const boomRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (boomRef.current) {
            boomRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.2
        }
    })

    return (
        <group position={position}>
            {/* Cab */}
            <Box args={[2.5, 2, 2]} position={[0, 1.5, 2]} castShadow>
                <meshStandardMaterial color="#f97316" />
            </Box>

            {/* Wheels */}
            {[[-1.2, 0.5, 2], [1.2, 0.5, 2], [-1.2, 0.5, -1], [1.2, 0.5, -1]].map((pos, i) => (
                <Cylinder key={i} args={[0.5, 0.5, 0.4, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}

            {/* Body */}
            <Box args={[2.5, 1, 4]} position={[0, 1, -1]} castShadow>
                <meshStandardMaterial color="#f97316" />
            </Box>

            {/* Boom */}
            <group ref={boomRef} position={[0, 2, 0]}>
                <Box args={[0.3, 0.3, 8]} rotation={[Math.PI / 4, 0, 0]} position={[0, 3, 2]} castShadow>
                    <meshStandardMaterial color="#f97316" />
                </Box>
                <Box args={[0.25, 0.25, 6]} rotation={[-Math.PI / 6, 0, 0]} position={[0, 5.5, 6]} castShadow>
                    <meshStandardMaterial color="#f97316" />
                </Box>
            </group>
        </group>
    )
}

// Realistic Building with progressive construction
interface RealisticBuildingProps {
    position: [number, number, number]
    floors: number
    progress: number
    name: string
}

function RealisticBuilding({ position, floors, progress, name }: RealisticBuildingProps) {
    const completedFloors = Math.floor((progress / 100) * floors)
    const currentFloorProgress = ((progress / 100) * floors) % 1
    const floorHeight = 3.5

    return (
        <group position={position}>
            {/* Foundation */}
            <Box args={[22, 1, 18]} position={[0, -0.5, 0]} receiveShadow castShadow>
                <meshStandardMaterial color="#6B7280" roughness={0.9} />
            </Box>

            {/* Completed floors */}
            {Array.from({ length: completedFloors }).map((_, floor) => (
                <CompletedFloor key={floor} floor={floor} floorHeight={floorHeight} />
            ))}

            {/* Floor under construction */}
            {completedFloors < floors && (
                <FloorUnderConstruction
                    floor={completedFloors}
                    progress={currentFloorProgress}
                    floorHeight={floorHeight}
                />
            )}

            {/* Building name */}
            <Text
                position={[0, Math.max(completedFloors, 1) * floorHeight + 2, 10]}
                fontSize={1.5}
                color="#3b82f6"
            >
                {name}
            </Text>
        </group>
    )
}

// Completed Floor
function CompletedFloor({ floor, floorHeight }: { floor: number; floorHeight: number }) {
    const y = floor * floorHeight

    return (
        <group position={[0, y, 0]}>
            {/* Floor slab */}
            <Box args={[20, 0.3, 16]} position={[0, 0.15, 0]} castShadow receiveShadow>
                <meshStandardMaterial color="#94A3B8" roughness={0.7} />
            </Box>

            {/* Columns */}
            {[[-8, -6], [-8, 6], [0, -6], [0, 6], [8, -6], [8, 6]].map(([x, z], i) => (
                <Box key={i} args={[0.6, floorHeight, 0.6]} position={[x, floorHeight / 2, z]} castShadow>
                    <meshStandardMaterial color="#64748B" />
                </Box>
            ))}

            {/* Walls */}
            <Box args={[20, floorHeight - 0.5, 0.2]} position={[0, floorHeight / 2, -8]} castShadow>
                <meshStandardMaterial color="#CBD5E1" />
            </Box>
            <Box args={[20, floorHeight - 0.5, 0.2]} position={[0, floorHeight / 2, 8]} castShadow>
                <meshStandardMaterial color="#CBD5E1" />
            </Box>

            {/* Windows */}
            {[-6, -2, 2, 6].map((x, i) => (
                <Box key={i} args={[2.5, 1.8, 0.1]} position={[x, floorHeight / 2 + 0.5, -8.1]} castShadow>
                    <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} metalness={0.9} roughness={0.1} />
                </Box>
            ))}
        </group>
    )
}

// Floor Under Construction
function FloorUnderConstruction({ floor, progress, floorHeight }: { floor: number; progress: number; floorHeight: number }) {
    const y = floor * floorHeight

    return (
        <group position={[0, y, 0]}>
            {/* Formwork */}
            {progress > 0.1 && (
                <group>
                    <Box args={[20, 0.1, 16]} position={[0, 0.05, 0]}>
                        <meshStandardMaterial color="#D97706" />
                    </Box>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Cylinder key={i} args={[0.05, 0.05, floorHeight - 0.5, 8]} position={[-8 + i * 3.2, -floorHeight / 2 + 0.25, 0]}>
                            <meshStandardMaterial color="#9CA3AF" />
                        </Cylinder>
                    ))}
                </group>
            )}

            {/* Rebar grid */}
            {progress > 0.3 && (
                <group position={[0, 0.2, 0]}>
                    {Array.from({ length: 10 }).map((_, i) => (
                        <Cylinder key={`x-${i}`} args={[0.02, 0.02, 16, 8]} rotation={[0, 0, Math.PI / 2]} position={[-9 + i * 2, 0, 0]}>
                            <meshStandardMaterial color="#78350F" />
                        </Cylinder>
                    ))}
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Cylinder key={`z-${i}`} args={[0.02, 0.02, 20, 8]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -7 + i * 2]}>
                            <meshStandardMaterial color="#78350F" />
                        </Cylinder>
                    ))}
                </group>
            )}

            {/* Fresh concrete */}
            {progress > 0.5 && (
                <Box args={[20 * Math.min(1, (progress - 0.5) * 2), 0.3, 16]} position={[-10 + 10 * Math.min(1, (progress - 0.5) * 2), 0.15, 0]}>
                    <meshStandardMaterial color="#6B7280" roughness={0.5} />
                </Box>
            )}

            {/* Columns rebar */}
            {progress < 0.5 && (
                <>
                    {[[-8, -6], [-8, 6], [0, -6], [0, 6], [8, -6], [8, 6]].map(([x, z], i) => (
                        <group key={i} position={[x, floorHeight / 2, z]}>
                            {[0.15, -0.15].map((ox, j) => (
                                [0.15, -0.15].map((oz, k) => (
                                    <Cylinder key={`${j}-${k}`} args={[0.025, 0.025, floorHeight + 0.5, 8]} position={[ox, 0, oz]}>
                                        <meshStandardMaterial color="#78350F" />
                                    </Cylinder>
                                ))
                            ))}
                        </group>
                    ))}
                </>
            )}
        </group>
    )
}

// Tower Crane
function TowerCrane({ position, height, armLength, rotation }: { position: [number, number, number]; height: number; armLength: number; rotation: number }) {
    const armRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (armRef.current) {
            armRef.current.rotation.y = rotation + Math.sin(state.clock.elapsedTime * 0.1) * 0.3
        }
    })

    return (
        <group position={position}>
            {/* Base */}
            <Box args={[5, 1, 5]} position={[0, 0.5, 0]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>

            {/* Tower */}
            <Box args={[1.5, height, 1.5]} position={[0, height / 2 + 1, 0]} castShadow>
                <meshStandardMaterial color="#FCD34D" />
            </Box>

            {/* Rotating arm assembly */}
            <group ref={armRef} position={[0, height + 1, 0]}>
                {/* Cabin */}
                <Box args={[2, 2.5, 2]} position={[0, 1.25, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" />
                </Box>

                {/* Jib arm */}
                <Box args={[armLength, 0.8, 0.8]} position={[armLength / 2 - 1, 2.5, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" />
                </Box>

                {/* Counter-jib */}
                <Box args={[8, 0.8, 0.8]} position={[-5, 2.5, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" />
                </Box>

                {/* Counterweight */}
                <Box args={[3, 2, 2]} position={[-8, 2, 0]} castShadow>
                    <meshStandardMaterial color="#1F2937" />
                </Box>

                {/* Hook and cable */}
                <Cylinder args={[0.05, 0.05, 15, 8]} position={[armLength - 5, -5, 0]}>
                    <meshStandardMaterial color="#1F2937" />
                </Cylinder>
                <Box args={[0.8, 0.3, 0.4]} position={[armLength - 5, -12.5, 0]}>
                    <meshStandardMaterial color="#EF4444" />
                </Box>
            </group>
        </group>
    )
}

// Scaffolding
function Scaffolding({ position, floors }: { position: [number, number, number]; floors: number }) {
    const floorHeight = 2

    return (
        <group position={position}>
            {Array.from({ length: floors }).map((_, floor) => (
                <group key={floor} position={[0, floor * floorHeight, 0]}>
                    {/* Vertical poles */}
                    {[[0, 0], [3, 0], [6, 0], [0, 2], [3, 2], [6, 2]].map(([x, z], i) => (
                        <Cylinder key={i} args={[0.05, 0.05, floorHeight, 8]} position={[x, floorHeight / 2, z]}>
                            <meshStandardMaterial color="#9CA3AF" />
                        </Cylinder>
                    ))}
                    {/* Horizontal bars */}
                    <Box args={[6, 0.05, 0.05]} position={[3, floorHeight, 0]}>
                        <meshStandardMaterial color="#9CA3AF" />
                    </Box>
                    <Box args={[6, 0.05, 0.05]} position={[3, floorHeight, 2]}>
                        <meshStandardMaterial color="#9CA3AF" />
                    </Box>
                    {/* Platform */}
                    <Box args={[6, 0.05, 2]} position={[3, floorHeight, 1]}>
                        <meshStandardMaterial color="#78716C" />
                    </Box>
                </group>
            ))}
        </group>
    )
}

// Material Yard
function MaterialYard({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            {/* Rebar stacks */}
            <group position={[0, 0, 0]}>
                {Array.from({ length: 5 }).map((_, i) => (
                    <group key={i} position={[0, i * 0.3, 0]}>
                        {Array.from({ length: 8 }).map((_, j) => (
                            <Cylinder key={j} args={[0.08, 0.08, 6, 8]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.15, j * 0.3 - 1]}>
                                <meshStandardMaterial color="#7C2D12" />
                            </Cylinder>
                        ))}
                    </group>
                ))}
            </group>

            {/* Lumber stack */}
            <group position={[8, 0, 0]}>
                {Array.from({ length: 6 }).map((_, i) => (
                    <Box key={i} args={[4, 0.15, 0.1]} position={[0, i * 0.2 + 0.1, i % 2 * 0.3]}>
                        <meshStandardMaterial color="#A16207" />
                    </Box>
                ))}
            </group>

            {/* Pipe stack */}
            <group position={[0, 0, 5]}>
                {Array.from({ length: 4 }).map((_, row) => (
                    Array.from({ length: 5 - row }).map((_, col) => (
                        <Cylinder key={`${row}-${col}`} args={[0.15, 0.15, 5, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, row * 0.35 + 0.2, col * 0.35 + row * 0.175]}>
                            <meshStandardMaterial color="#374151" />
                        </Cylinder>
                    ))
                ))}
            </group>

            <Text position={[4, 2, -2]} fontSize={0.4} color="#374151">
                자재 야적장
            </Text>
        </group>
    )
}

// Site Office
function SiteOffice({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            <Box args={[8, 3, 4]} position={[0, 1.5, 0]} castShadow>
                <meshStandardMaterial color="#E5E7EB" />
            </Box>
            <Box args={[1, 2.2, 0.1]} position={[-2, 1.1, 2.05]}>
                <meshStandardMaterial color="#1E3A8A" />
            </Box>
            {[0, 2].map((x, i) => (
                <Box key={i} args={[1.5, 1, 0.1]} position={[x, 1.8, 2.05]}>
                    <meshStandardMaterial color="#38BDF8" transparent opacity={0.6} />
                </Box>
            ))}
            <Text position={[0, 3.5, 2]} fontSize={0.3} color="#1E3A8A">
                현장 사무실
            </Text>
        </group>
    )
}

// Animated Worker Groups with movement
function AnimatedWorkerGroups() {
    const groupRef = useRef<THREE.Group>(null)

    // Generate many workers at different locations
    const workers = useMemo(() => {
        const positions: { pos: [number, number, number]; activity: string }[] = []

        // Workers near buildings
        for (let i = 0; i < 8; i++) {
            positions.push({ pos: [-15 + Math.random() * 6, 0, -12 + Math.random() * 8], activity: 'building' })
            positions.push({ pos: [10 + Math.random() * 6, 0, 5 + Math.random() * 8], activity: 'building' })
        }

        // Workers at material yard
        for (let i = 0; i < 5; i++) {
            positions.push({ pos: [-48 + Math.random() * 8, 0, 2 + Math.random() * 6], activity: 'materials' })
        }

        // Workers near cranes
        positions.push({ pos: [-28, 0, 2], activity: 'crane' })
        positions.push({ pos: [-32, 0, -2], activity: 'crane' })
        positions.push({ pos: [23, 0, 18], activity: 'crane' })
        positions.push({ pos: [27, 0, 22], activity: 'crane' })

        // Workers near excavators
        positions.push({ pos: [33, 0, -27], activity: 'excavator' })
        positions.push({ pos: [37, 0, -23], activity: 'excavator' })
        positions.push({ pos: [-42, 0, -17], activity: 'excavator' })

        // Workers walking around
        for (let i = 0; i < 6; i++) {
            positions.push({ pos: [-20 + Math.random() * 40, 0, -15 + Math.random() * 30], activity: 'walking' })
        }

        // Workers at rest area
        for (let i = 0; i < 3; i++) {
            positions.push({ pos: [33 + Math.random() * 4, 0, 23 + Math.random() * 4], activity: 'resting' })
        }

        return positions
    }, [])

    return (
        <group ref={groupRef}>
            {workers.map((worker, i) => (
                <AnimatedWorker key={i} position={worker.pos} activity={worker.activity} index={i} />
            ))}
        </group>
    )
}

function AnimatedWorker({ position, activity, index }: { position: [number, number, number]; activity: string; index: number }) {
    const ref = useRef<THREE.Group>(null)
    const [offset] = useState(() => Math.random() * Math.PI * 2)

    useFrame((state) => {
        if (ref.current) {
            if (activity === 'walking') {
                // Walking animation
                ref.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 0.5 + offset) * 2
                ref.current.position.z = position[2] + Math.cos(state.clock.elapsedTime * 0.3 + offset) * 2
            }
            // Subtle idle animation for all workers
            ref.current.position.y = Math.sin(state.clock.elapsedTime * 2 + index) * 0.02
        }
    })

    const vestColor = activity === 'resting' ? '#10b981' : '#f97316'
    const helmetColor = activity === 'crane' ? '#ef4444' : '#FCD34D'

    return (
        <group ref={ref} position={position}>
            {/* Body */}
            <Cylinder args={[0.2, 0.25, 0.8, 8]} position={[0, 0.7, 0]}>
                <meshStandardMaterial color="#3B82F6" />
            </Cylinder>
            {/* Head with helmet */}
            <Sphere args={[0.18, 16, 16]} position={[0, 1.25, 0]}>
                <meshStandardMaterial color={helmetColor} />
            </Sphere>
            {/* Safety vest */}
            <Box args={[0.25, 0.3, 0.15]} position={[0, 0.8, 0.15]}>
                <meshStandardMaterial color={vestColor} />
            </Box>
            {/* Legs */}
            <Cylinder args={[0.08, 0.08, 0.4, 8]} position={[-0.1, 0.2, 0]}>
                <meshStandardMaterial color="#1f2937" />
            </Cylinder>
            <Cylinder args={[0.08, 0.08, 0.4, 8]} position={[0.1, 0.2, 0]}>
                <meshStandardMaterial color="#1f2937" />
            </Cylinder>
        </group>
    )
}

// Portable Toilets
function PortableToilets({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            {[0, 1.5, 3].map((x, i) => (
                <group key={i} position={[x, 0, 0]}>
                    <Box args={[1.2, 2.5, 1.2]} position={[0, 1.25, 0]} castShadow>
                        <meshStandardMaterial color="#22c55e" />
                    </Box>
                    <Box args={[0.4, 1.8, 0.05]} position={[0, 1.1, 0.6]}>
                        <meshStandardMaterial color="#1f2937" />
                    </Box>
                </group>
            ))}
        </group>
    )
}

// Rest Area
function RestArea({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            {/* Canopy */}
            <Box args={[6, 0.1, 4]} position={[0, 2.5, 0]} castShadow>
                <meshStandardMaterial color="#1e40af" />
            </Box>
            {/* Poles */}
            {[[-2.5, 0, -1.5], [2.5, 0, -1.5], [-2.5, 0, 1.5], [2.5, 0, 1.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.08, 0.08, 2.5, 8]} position={[pos[0], 1.25, pos[2]]}>
                    <meshStandardMaterial color="#374151" />
                </Cylinder>
            ))}
            {/* Benches */}
            <Box args={[2, 0.4, 0.5]} position={[-1, 0.4, 0]} castShadow>
                <meshStandardMaterial color="#78716C" />
            </Box>
            <Box args={[2, 0.4, 0.5]} position={[1, 0.4, 0]} castShadow>
                <meshStandardMaterial color="#78716C" />
            </Box>
            {/* Table */}
            <Box args={[1.5, 0.05, 0.8]} position={[0, 0.7, 0]}>
                <meshStandardMaterial color="#78716C" />
            </Box>
        </group>
    )
}

// Tool Storage
function ToolStorage({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            <Box args={[4, 2.5, 2.5]} position={[0, 1.25, 0]} castShadow>
                <meshStandardMaterial color="#3b82f6" />
            </Box>
            <Text position={[0, 2, 1.3]} fontSize={0.2} color="white">
                공구 보관함
            </Text>
        </group>
    )
}

// Water Tank
function WaterTank({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            <Cylinder args={[2, 2, 4, 16]} position={[0, 2, 0]} castShadow>
                <meshStandardMaterial color="#1e3a8a" />
            </Cylinder>
            <Cylinder args={[0.1, 0.1, 1.5, 8]} position={[1.5, 0.75, 0]}>
                <meshStandardMaterial color="#374151" />
            </Cylinder>
            <Text position={[0, 4.5, 0]} fontSize={0.3} color="#1e3a8a">
                용수
            </Text>
        </group>
    )
}

// Generator Unit
function GeneratorUnit({ position }: { position: [number, number, number] }) {
    return (
        <group position={position}>
            <Box args={[3, 1.5, 2]} position={[0, 0.75, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" />
            </Box>
            <Box args={[0.3, 1, 0.3]} position={[1.2, 1.5, 0]} castShadow>
                <meshStandardMaterial color="#374151" />
            </Box>
            <Text position={[0, 2, 1]} fontSize={0.2} color="#1f2937">
                발전기
            </Text>
        </group>
    )
}

// Lighting Towers
function LightingTowers() {
    const positions: [number, number, number][] = [
        [-35, 0, -35],
        [35, 0, -35],
        [-35, 0, 35],
        [35, 0, 35],
    ]

    return (
        <group>
            {positions.map((pos, i) => (
                <group key={i} position={pos}>
                    <Cylinder args={[0.15, 0.2, 10, 8]} position={[0, 5, 0]}>
                        <meshStandardMaterial color="#FCD34D" />
                    </Cylinder>
                    <Box args={[1.5, 0.5, 0.5]} position={[0, 10.2, 0]}>
                        <meshStandardMaterial color="#1f2937" />
                    </Box>
                    <pointLight position={[0, 10, 0]} intensity={0.5} distance={30} color="#fff5e0" />
                </group>
            ))}
        </group>
    )
}

// Temporary Fencing
function TemporaryFencing() {
    return (
        <group>
            <group position={[30, 0, -20]}>
                {Array.from({ length: 8 }).map((_, i) => (
                    <group key={i} position={[i * 2, 0, 0]}>
                        <Box args={[1.8, 1, 0.1]} position={[0, 0.5, 0]}>
                            <meshStandardMaterial color="#EF4444" />
                        </Box>
                        <Cylinder args={[0.05, 0.05, 1.2, 8]} position={[-0.9, 0.6, 0]}>
                            <meshStandardMaterial color="#F97316" />
                        </Cylinder>
                        <Cylinder args={[0.05, 0.05, 1.2, 8]} position={[0.9, 0.6, 0]}>
                            <meshStandardMaterial color="#F97316" />
                        </Cylinder>
                    </group>
                ))}
            </group>
        </group>
    )
}

// Safety Signage
function SafetySignage() {
    return (
        <group>
            <group position={[-5, 0, 38]}>
                <Box args={[3, 2, 0.1]} position={[0, 2.5, 0]}>
                    <meshStandardMaterial color="#FCD34D" />
                </Box>
                <Text position={[0, 2.8, 0.1]} fontSize={0.25} color="#000">
                    ⚠️ 안전모 착용
                </Text>
                <Text position={[0, 2.3, 0.1]} fontSize={0.15} color="#000">
                    SAFETY FIRST
                </Text>
            </group>

            <group position={[5, 0, 38]}>
                <Box args={[3, 2, 0.1]} position={[0, 2.5, 0]}>
                    <meshStandardMaterial color="#3B82F6" />
                </Box>
                <Text position={[0, 2.8, 0.1]} fontSize={0.2} color="white">
                    현장 출입자
                </Text>
                <Text position={[0, 2.3, 0.1]} fontSize={0.15} color="white">
                    안전 교육 필수
                </Text>
            </group>
        </group>
    )
}
