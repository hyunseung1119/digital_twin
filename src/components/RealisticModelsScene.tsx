import { useRef, useMemo, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, Box, Text, Cylinder, Sphere, Clone } from '@react-three/drei'
import * as THREE from 'three'

// Free CC0 3D Model URLs from public sources
// These are hosted on public CDNs and are free to use
const MODEL_URLS = {
    // Construction vehicles and equipment
    excavator: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/excavator/model.gltf',
    crane: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/crane/model.gltf',
    forklift: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/forklift/model.gltf',
    truck: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/truck/model.gltf',
    // Characters
    worker: 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/korrigan-hat/model.gltf',
}

// Realistic Construction Scene with GLTF Models
interface RealisticSceneProps {
    progress: number
}

export default function RealisticModelsScene({ progress }: RealisticSceneProps) {
    return (
        <group>
            {/* Ground and Site */}
            <RealisticGround />
            <SiteBoundary />

            {/* Main Buildings */}
            <ModernBuilding position={[-12, 0, -8]} floors={5} progress={progress} name="A동" />
            <ModernBuilding position={[12, 0, 8]} floors={4} progress={progress * 0.9} name="B동" />

            {/* Loaded 3D Models with Fallback */}
            <Suspense fallback={null}>
                {/* Excavators */}
                <ModelWithFallback
                    url={MODEL_URLS.excavator}
                    position={[35, 0, -25]}
                    rotation={[0, Math.PI * 0.4, 0]}
                    scale={[2, 2, 2]}
                    fallback={<FallbackExcavator />}
                />
                <ModelWithFallback
                    url={MODEL_URLS.excavator}
                    position={[-40, 0, -15]}
                    rotation={[0, -Math.PI * 0.3, 0]}
                    scale={[2, 2, 2]}
                    fallback={<FallbackExcavator />}
                />

                {/* Trucks */}
                <ModelWithFallback
                    url={MODEL_URLS.truck}
                    position={[20, 0, -30]}
                    rotation={[0, Math.PI / 4, 0]}
                    scale={[1.5, 1.5, 1.5]}
                    fallback={<FallbackTruck />}
                />
                <ModelWithFallback
                    url={MODEL_URLS.truck}
                    position={[-25, 0, 25]}
                    rotation={[0, -Math.PI / 3, 0]}
                    scale={[1.5, 1.5, 1.5]}
                    fallback={<FallbackTruck />}
                />

                {/* Forklift */}
                <ModelWithFallback
                    url={MODEL_URLS.forklift}
                    position={[-45, 0, -5]}
                    rotation={[0, 0, 0]}
                    scale={[1, 1, 1]}
                    fallback={<FallbackForklift />}
                />
            </Suspense>

            {/* Tower Cranes */}
            <TowerCrane position={[-30, 0, 0]} height={45} armLength={35} rotation={Math.PI * 0.3} />
            <TowerCrane position={[25, 0, 20]} height={40} armLength={30} rotation={-Math.PI * 0.2} />

            {/* Workers */}
            <Suspense fallback={null}>
                <WorkerGroup />
            </Suspense>

            {/* Site Features */}
            <Scaffolding position={[-20, 0, -15]} floors={4} />
            <MaterialYard position={[-45, 0, 5]} />
            <SiteOffice position={[45, 0, -30]} />

            {/* Construction Details */}
            <ConstructionDetails />

            {/* Lighting */}
            <LightingTowers />
        </group>
    )
}

// Model loader with fallback
interface ModelWithFallbackProps {
    url: string
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: [number, number, number]
    fallback: React.ReactNode
}

function ModelWithFallback({ url, position, rotation = [0, 0, 0], scale = [1, 1, 1], fallback }: ModelWithFallbackProps) {
    try {
        const { scene } = useGLTF(url)
        return (
            <group position={position} rotation={rotation} scale={scale}>
                <Clone object={scene} />
            </group>
        )
    } catch {
        // Fallback to simple geometry if model fails to load
        return <group position={position} rotation={rotation}>{fallback}</group>
    }
}

// Fallback geometries for when models fail to load
function FallbackExcavator() {
    const armRef = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (armRef.current) {
            armRef.current.rotation.x = -0.3 + Math.sin(state.clock.elapsedTime * 0.5) * 0.15
        }
    })

    return (
        <group>
            {/* Tracks */}
            <Box args={[1.2, 0.5, 4]} position={[-1, 0.25, 0]} castShadow>
                <meshStandardMaterial color="#2d2d2d" metalness={0.6} roughness={0.4} />
            </Box>
            <Box args={[1.2, 0.5, 4]} position={[1, 0.25, 0]} castShadow>
                <meshStandardMaterial color="#2d2d2d" metalness={0.6} roughness={0.4} />
            </Box>
            {/* Body */}
            <Box args={[2.5, 1.5, 3]} position={[0, 1.25, 0]} castShadow>
                <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.6} />
            </Box>
            {/* Cabin */}
            <Box args={[1.8, 1.5, 1.5]} position={[0, 2.25, -0.5]} castShadow>
                <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.6} />
            </Box>
            {/* Windows */}
            <Box args={[1.4, 1, 0.1]} position={[0, 2.4, 0.2]}>
                <meshStandardMaterial color="#87ceeb" transparent opacity={0.7} metalness={0.9} roughness={0.1} />
            </Box>
            {/* Arm */}
            <group ref={armRef} position={[0, 2, 1.2]}>
                <Box args={[0.4, 0.4, 4]} position={[0, 0, 2]} castShadow>
                    <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.6} />
                </Box>
                <Box args={[1.2, 0.8, 0.8]} position={[0, -0.3, 4]}>
                    <meshStandardMaterial color="#4b5563" metalness={0.7} roughness={0.3} />
                </Box>
            </group>
        </group>
    )
}

function FallbackTruck() {
    return (
        <group>
            {/* Wheels */}
            {[[-1.5, 0.5, 2], [1.5, 0.5, 2], [-1.5, 0.5, -1], [1.5, 0.5, -1], [-1.5, 0.5, -2.5], [1.5, 0.5, -2.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.5, 0.5, 0.4, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" roughness={0.7} />
                </Cylinder>
            ))}
            {/* Cab */}
            <Box args={[2.5, 2, 2]} position={[0, 1.5, 2.5]} castShadow>
                <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.5} />
            </Box>
            {/* Windshield */}
            <Box args={[2, 1.2, 0.1]} position={[0, 1.8, 3.5]}>
                <meshStandardMaterial color="#87ceeb" transparent opacity={0.7} metalness={0.9} roughness={0.1} />
            </Box>
            {/* Dump bed */}
            <Box args={[2.8, 0.2, 5]} position={[0, 1.1, -1]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
            </Box>
            <Box args={[0.2, 1.2, 5]} position={[-1.4, 1.7, -1]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
            </Box>
            <Box args={[0.2, 1.2, 5]} position={[1.4, 1.7, -1]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
            </Box>
            <Box args={[2.8, 1.2, 0.2]} position={[0, 1.7, -3.5]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
            </Box>
            {/* Load */}
            <mesh position={[0, 1.8, -1]} castShadow>
                <boxGeometry args={[2.4, 0.8, 4.5]} />
                <meshStandardMaterial color="#8B7355" roughness={1} />
            </mesh>
        </group>
    )
}

function FallbackForklift() {
    return (
        <group scale={[1.5, 1.5, 1.5]}>
            {/* Wheels */}
            {[[-0.5, 0.2, 0.8], [0.5, 0.2, 0.8], [-0.5, 0.2, -0.5], [0.5, 0.2, -0.5]].map((pos, i) => (
                <Cylinder key={i} args={[0.2, 0.2, 0.2, 16]} rotation={[0, 0, Math.PI / 2]} position={pos as [number, number, number]} castShadow>
                    <meshStandardMaterial color="#1f1f1f" />
                </Cylinder>
            ))}
            {/* Body */}
            <Box args={[1.2, 0.8, 1.5]} position={[0, 0.6, 0]} castShadow>
                <meshStandardMaterial color="#22c55e" metalness={0.4} roughness={0.6} />
            </Box>
            {/* Mast */}
            <Box args={[0.1, 2, 0.1]} position={[-0.4, 1.2, 1]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
            </Box>
            <Box args={[0.1, 2, 0.1]} position={[0.4, 1.2, 1]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
            </Box>
            {/* Forks */}
            <Box args={[0.1, 0.05, 1]} position={[-0.3, 0.3, 1.5]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
            </Box>
            <Box args={[0.1, 0.05, 1]} position={[0.3, 0.3, 1.5]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
            </Box>
            {/* Overhead guard */}
            <Box args={[1.2, 0.1, 1.2]} position={[0, 2, 0]} castShadow>
                <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
            </Box>
        </group>
    )
}

// Realistic Ground
function RealisticGround() {
    return (
        <group>
            {/* Main ground - asphalt */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
                <planeGeometry args={[200, 200]} />
                <meshStandardMaterial color="#2a2a2a" roughness={0.95} metalness={0.05} />
            </mesh>

            {/* Construction site - dirt */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[100, 80]} />
                <meshStandardMaterial color="#8B7355" roughness={1} />
            </mesh>

            {/* Concrete areas */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0.02, -10]} receiveShadow>
                <planeGeometry args={[30, 25]} />
                <meshStandardMaterial color="#9CA3AF" roughness={0.7} metalness={0.1} />
            </mesh>

            {/* Tire tracks */}
            {Array.from({ length: 3 }).map((_, i) => (
                <mesh key={i} rotation={[-Math.PI / 2, 0, Math.random() * 0.3]} position={[-15 + i * 15, 0.01, -5 + Math.random() * 10]} receiveShadow>
                    <planeGeometry args={[15, 1]} />
                    <meshStandardMaterial color="#5a4a3f" roughness={1} />
                </mesh>
            ))}

            {/* Water puddles */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, 0.02, 5]} receiveShadow>
                <circleGeometry args={[2, 32]} />
                <meshStandardMaterial color="#4a6a7a" roughness={0.05} metalness={0.4} />
            </mesh>
        </group>
    )
}

// Site boundary with modern fencing
function SiteBoundary() {
    const posts = useMemo(() => {
        const p: THREE.Vector3[] = []
        for (let x = -50; x <= 50; x += 5) {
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
                        <meshStandardMaterial color="#f97316" metalness={0.3} roughness={0.7} />
                    </Cylinder>
                </group>
            ))}

            {/* Entry gate */}
            <group position={[0, 0, 40]}>
                <Box args={[8, 3.5, 0.3]} position={[0, 1.75, 0]}>
                    <meshStandardMaterial color="#1e40af" metalness={0.5} roughness={0.5} />
                </Box>
                <Text position={[0, 2.8, 0.2]} fontSize={0.5} color="white">
                    P6IX SC 건설현장
                </Text>
                <Text position={[0, 2.0, 0.2]} fontSize={0.25} color="#94a3b8">
                    송도 스마트시티 A블록
                </Text>
            </group>
        </group>
    )
}

// Modern Building with better materials
interface ModernBuildingProps {
    position: [number, number, number]
    floors: number
    progress: number
    name: string
}

function ModernBuilding({ position, floors, progress, name }: ModernBuildingProps) {
    const completedFloors = Math.floor((progress / 100) * floors)
    const floorHeight = 3.5

    return (
        <group position={position}>
            {/* Foundation */}
            <Box args={[22, 1, 18]} position={[0, -0.5, 0]} receiveShadow castShadow>
                <meshStandardMaterial color="#6B7280" roughness={0.9} metalness={0.1} />
            </Box>

            {/* Completed floors with realistic materials */}
            {Array.from({ length: completedFloors }).map((_, floor) => (
                <group key={floor} position={[0, floor * floorHeight, 0]}>
                    {/* Floor slab */}
                    <Box args={[20, 0.3, 16]} position={[0, 0.15, 0]} castShadow receiveShadow>
                        <meshStandardMaterial color="#94A3B8" roughness={0.7} metalness={0.2} />
                    </Box>

                    {/* Columns */}
                    {[[-8, -6], [-8, 6], [0, -6], [0, 6], [8, -6], [8, 6]].map(([x, z], i) => (
                        <Box key={i} args={[0.6, floorHeight, 0.6]} position={[x, floorHeight / 2, z]} castShadow>
                            <meshStandardMaterial color="#64748B" roughness={0.6} metalness={0.3} />
                        </Box>
                    ))}

                    {/* Glass curtain wall */}
                    <Box args={[20, floorHeight - 0.5, 0.1]} position={[0, floorHeight / 2, -8]} castShadow>
                        <meshStandardMaterial
                            color="#87ceeb"
                            transparent
                            opacity={0.4}
                            metalness={0.9}
                            roughness={0.1}
                            envMapIntensity={1}
                        />
                    </Box>
                    <Box args={[20, floorHeight - 0.5, 0.1]} position={[0, floorHeight / 2, 8]} castShadow>
                        <meshStandardMaterial
                            color="#87ceeb"
                            transparent
                            opacity={0.4}
                            metalness={0.9}
                            roughness={0.1}
                        />
                    </Box>
                </group>
            ))}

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

// Tower Crane with animation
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
                <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
            </Box>

            {/* Tower */}
            <Box args={[1.5, height, 1.5]} position={[0, height / 2 + 1, 0]} castShadow>
                <meshStandardMaterial color="#FCD34D" metalness={0.4} roughness={0.6} />
            </Box>

            {/* Rotating arm assembly */}
            <group ref={armRef} position={[0, height + 1, 0]}>
                {/* Cabin */}
                <Box args={[2, 2.5, 2]} position={[0, 1.25, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" metalness={0.4} roughness={0.6} />
                </Box>

                {/* Jib arm */}
                <Box args={[armLength, 0.8, 0.8]} position={[armLength / 2 - 1, 2.5, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" metalness={0.4} roughness={0.6} />
                </Box>

                {/* Counter-jib */}
                <Box args={[8, 0.8, 0.8]} position={[-5, 2.5, 0]} castShadow>
                    <meshStandardMaterial color="#FCD34D" metalness={0.4} roughness={0.6} />
                </Box>

                {/* Counterweight */}
                <Box args={[3, 2, 2]} position={[-8, 2, 0]} castShadow>
                    <meshStandardMaterial color="#1F2937" metalness={0.6} roughness={0.4} />
                </Box>

                {/* Hook and cable */}
                <Cylinder args={[0.05, 0.05, 15, 8]} position={[armLength - 5, -5, 0]}>
                    <meshStandardMaterial color="#1F2937" metalness={0.7} roughness={0.3} />
                </Cylinder>
                <Box args={[0.8, 0.3, 0.4]} position={[armLength - 5, -12.5, 0]}>
                    <meshStandardMaterial color="#EF4444" metalness={0.5} roughness={0.5} />
                </Box>
            </group>
        </group>
    )
}

// Worker group with better models
function WorkerGroup() {
    const workers = useMemo(() => {
        const positions: { pos: [number, number, number]; color: string }[] = []

        // Workers near buildings
        for (let i = 0; i < 10; i++) {
            positions.push({
                pos: [-15 + Math.random() * 8, 0, -12 + Math.random() * 8],
                color: '#3b82f6'
            })
            positions.push({
                pos: [10 + Math.random() * 8, 0, 5 + Math.random() * 8],
                color: '#10b981'
            })
        }

        // Workers at material yard
        for (let i = 0; i < 4; i++) {
            positions.push({
                pos: [-48 + Math.random() * 8, 0, 2 + Math.random() * 6],
                color: '#f59e0b'
            })
        }

        return positions
    }, [])

    return (
        <group>
            {workers.map((worker, i) => (
                <RealisticWorker key={i} position={worker.pos} vestColor={worker.color} />
            ))}
        </group>
    )
}

function RealisticWorker({ position, vestColor }: { position: [number, number, number]; vestColor: string }) {
    const ref = useRef<THREE.Group>(null)

    useFrame((state) => {
        if (ref.current) {
            ref.current.position.y = Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.015
        }
    })

    return (
        <group ref={ref} position={position}>
            {/* Legs */}
            <Cylinder args={[0.08, 0.1, 0.5, 8]} position={[-0.08, 0.25, 0]}>
                <meshStandardMaterial color="#1e293b" />
            </Cylinder>
            <Cylinder args={[0.08, 0.1, 0.5, 8]} position={[0.08, 0.25, 0]}>
                <meshStandardMaterial color="#1e293b" />
            </Cylinder>
            {/* Body */}
            <Cylinder args={[0.18, 0.22, 0.6, 8]} position={[0, 0.7, 0]}>
                <meshStandardMaterial color={vestColor} />
            </Cylinder>
            {/* Arms */}
            <Cylinder args={[0.05, 0.06, 0.4, 8]} rotation={[0, 0, Math.PI / 4]} position={[-0.25, 0.75, 0]}>
                <meshStandardMaterial color={vestColor} />
            </Cylinder>
            <Cylinder args={[0.05, 0.06, 0.4, 8]} rotation={[0, 0, -Math.PI / 4]} position={[0.25, 0.75, 0]}>
                <meshStandardMaterial color={vestColor} />
            </Cylinder>
            {/* Head */}
            <Sphere args={[0.12, 16, 16]} position={[0, 1.1, 0]}>
                <meshStandardMaterial color="#fcd9bd" />
            </Sphere>
            {/* Hard hat */}
            <Sphere args={[0.14, 16, 16]} position={[0, 1.18, 0]}>
                <meshStandardMaterial color="#fcd34d" metalness={0.3} roughness={0.7} />
            </Sphere>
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
                            <meshStandardMaterial color="#9CA3AF" metalness={0.6} roughness={0.4} />
                        </Cylinder>
                    ))}
                    {/* Horizontal bars */}
                    <Box args={[6, 0.05, 0.05]} position={[3, floorHeight, 0]}>
                        <meshStandardMaterial color="#9CA3AF" metalness={0.6} roughness={0.4} />
                    </Box>
                    <Box args={[6, 0.05, 0.05]} position={[3, floorHeight, 2]}>
                        <meshStandardMaterial color="#9CA3AF" metalness={0.6} roughness={0.4} />
                    </Box>
                    {/* Platform */}
                    <Box args={[6, 0.05, 2]} position={[3, floorHeight, 1]}>
                        <meshStandardMaterial color="#78716C" roughness={0.9} />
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
                                <meshStandardMaterial color="#7C2D12" metalness={0.7} roughness={0.3} />
                            </Cylinder>
                        ))}
                    </group>
                ))}
            </group>

            {/* Lumber stack */}
            <group position={[8, 0, 0]}>
                {Array.from({ length: 6 }).map((_, i) => (
                    <Box key={i} args={[4, 0.15, 0.1]} position={[0, i * 0.2 + 0.1, i % 2 * 0.3]}>
                        <meshStandardMaterial color="#A16207" roughness={0.9} />
                    </Box>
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
                <meshStandardMaterial color="#E5E7EB" roughness={0.8} />
            </Box>
            <Box args={[1, 2.2, 0.1]} position={[-2, 1.1, 2.05]}>
                <meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.5} />
            </Box>
            {[0, 2].map((x, i) => (
                <Box key={i} args={[1.5, 1, 0.1]} position={[x, 1.8, 2.05]}>
                    <meshStandardMaterial color="#87ceeb" transparent opacity={0.6} metalness={0.9} roughness={0.1} />
                </Box>
            ))}
            <Text position={[0, 3.5, 2]} fontSize={0.3} color="#1E3A8A">
                현장 사무실
            </Text>
        </group>
    )
}

// Construction details
function ConstructionDetails() {
    return (
        <group>
            {/* Concrete mixer truck */}
            <group position={[0, 0, -35]}>
                <Box args={[2.5, 2, 2]} position={[0, 1.5, 2]} castShadow>
                    <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.5} />
                </Box>
                <Cylinder args={[1.2, 1, 4, 16]} rotation={[0.3, 0, Math.PI / 2]} position={[0, 2.2, -1]} castShadow>
                    <meshStandardMaterial color="#dc2626" metalness={0.4} roughness={0.6} />
                </Cylinder>
            </group>

            {/* Portable toilets */}
            <group position={[40, 0, 20]}>
                {[0, 1.5, 3].map((x, i) => (
                    <group key={i} position={[x, 0, 0]}>
                        <Box args={[1.2, 2.5, 1.2]} position={[0, 1.25, 0]} castShadow>
                            <meshStandardMaterial color="#22c55e" roughness={0.8} />
                        </Box>
                    </group>
                ))}
            </group>

            {/* Water tank */}
            <group position={[48, 0, 0]}>
                <Cylinder args={[2, 2, 4, 16]} position={[0, 2, 0]} castShadow>
                    <meshStandardMaterial color="#1e3a8a" metalness={0.4} roughness={0.6} />
                </Cylinder>
                <Text position={[0, 4.5, 0]} fontSize={0.3} color="#1e3a8a">
                    용수
                </Text>
            </group>

            {/* Generator */}
            <group position={[45, 0, 10]}>
                <Box args={[3, 1.5, 2]} position={[0, 0.75, 0]} castShadow>
                    <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.5} />
                </Box>
                <Cylinder args={[0.15, 0.15, 1, 8]} position={[1.2, 1.5, 0]}>
                    <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
                </Cylinder>
                <Text position={[0, 2, 1]} fontSize={0.2} color="#1f2937">
                    발전기
                </Text>
            </group>
        </group>
    )
}

// Lighting towers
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
                        <meshStandardMaterial color="#FCD34D" metalness={0.5} roughness={0.5} />
                    </Cylinder>
                    <Box args={[1.5, 0.5, 0.5]} position={[0, 10.2, 0]}>
                        <meshStandardMaterial color="#1f2937" metalness={0.6} roughness={0.4} />
                    </Box>
                    <pointLight position={[0, 10, 0]} intensity={0.5} distance={30} color="#fff5e0" />
                </group>
            ))}
        </group>
    )
}

// Preload models (optional - helps with caching)
useGLTF.preload(MODEL_URLS.excavator)
useGLTF.preload(MODEL_URLS.truck)
useGLTF.preload(MODEL_URLS.forklift)
