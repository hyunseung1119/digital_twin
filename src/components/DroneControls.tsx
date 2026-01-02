import { useRef, useState, useEffect, useCallback, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Box, Sphere, Trail } from '@react-three/drei'
import * as THREE from 'three'

// Controllable Drone Types
export interface ControllableDroneState {
    position: THREE.Vector3
    rotation: THREE.Euler
    velocity: THREE.Vector3
    isFlying: boolean
    batteryLevel: number
    altitude: number
    speed: number
    cameraAngle: number
}

// Keyboard controls state
interface KeyboardControls {
    forward: boolean
    backward: boolean
    left: boolean
    right: boolean
    up: boolean
    down: boolean
    rotateLeft: boolean
    rotateRight: boolean
    cameraUp: boolean
    cameraDown: boolean
}

// Manual Drone Control Hook
export function useDroneControls() {
    const [isManualMode, setIsManualMode] = useState(false)
    const [droneState, setDroneState] = useState<ControllableDroneState>({
        position: new THREE.Vector3(0, 25, 0),
        rotation: new THREE.Euler(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        isFlying: true,
        batteryLevel: 100,
        altitude: 25,
        speed: 0,
        cameraAngle: 0
    })

    const controls = useRef<KeyboardControls>({
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        rotateLeft: false,
        rotateRight: false,
        cameraUp: false,
        cameraDown: false
    })

    useEffect(() => {
        if (!isManualMode) return

        const handleKeyDown = (e: KeyboardEvent) => {
            e.preventDefault()
            switch (e.code) {
                case 'KeyW': controls.current.forward = true; break
                case 'KeyS': controls.current.backward = true; break
                case 'KeyA': controls.current.left = true; break
                case 'KeyD': controls.current.right = true; break
                case 'Space': controls.current.up = true; break
                case 'ShiftLeft': controls.current.down = true; break
                case 'KeyQ': controls.current.rotateLeft = true; break
                case 'KeyE': controls.current.rotateRight = true; break
                case 'ArrowUp': controls.current.cameraUp = true; break
                case 'ArrowDown': controls.current.cameraDown = true; break
            }
        }

        const handleKeyUp = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': controls.current.forward = false; break
                case 'KeyS': controls.current.backward = false; break
                case 'KeyA': controls.current.left = false; break
                case 'KeyD': controls.current.right = false; break
                case 'Space': controls.current.up = false; break
                case 'ShiftLeft': controls.current.down = false; break
                case 'KeyQ': controls.current.rotateLeft = false; break
                case 'KeyE': controls.current.rotateRight = false; break
                case 'ArrowUp': controls.current.cameraUp = false; break
                case 'ArrowDown': controls.current.cameraDown = false; break
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [isManualMode])

    const toggleManualMode = useCallback(() => {
        setIsManualMode(prev => {
            if (!prev) {
                setDroneState(s => ({
                    ...s,
                    position: new THREE.Vector3(0, 25, 0),
                    rotation: new THREE.Euler(0, 0, 0),
                    velocity: new THREE.Vector3(0, 0, 0),
                    batteryLevel: 100
                }))
            }
            return !prev
        })
    }, [])

    const resetDrone = useCallback(() => {
        setDroneState(prev => ({
            ...prev,
            position: new THREE.Vector3(0, 25, 0),
            rotation: new THREE.Euler(0, 0, 0),
            velocity: new THREE.Vector3(0, 0, 0),
            batteryLevel: 100
        }))
    }, [])

    return {
        isManualMode,
        droneState,
        setDroneState,
        controls: controls.current,
        toggleManualMode,
        resetDrone
    }
}

// Controllable Drone Component - PERFORMANCE OPTIMIZED
interface ControllableDroneProps {
    isManualMode: boolean
    droneState: ControllableDroneState
    setDroneState: React.Dispatch<React.SetStateAction<ControllableDroneState>>
    controls: KeyboardControls
}

export function ControllableDrone({
    isManualMode,
    droneState,
    setDroneState,
    controls
}: ControllableDroneProps) {
    const droneRef = useRef<THREE.Group>(null)
    const cameraRef = useRef<THREE.PerspectiveCamera>(null)

    // Use refs for physics to avoid re-renders - PERFORMANCE FIX
    const positionRef = useRef(new THREE.Vector3(0, 25, 0))
    const velocityRef = useRef(new THREE.Vector3(0, 0, 0))
    const rotationRef = useRef({ yaw: 0, cameraAngle: 0 })
    const batteryRef = useRef(100)
    const propellerRefs = useRef<THREE.Mesh[]>([])

    // Throttled state update counter
    const frameCounter = useRef(0)

    // Sync refs when mode changes
    useEffect(() => {
        if (isManualMode) {
            positionRef.current.copy(droneState.position)
            velocityRef.current.copy(droneState.velocity)
            rotationRef.current.yaw = droneState.rotation.y
            rotationRef.current.cameraAngle = droneState.cameraAngle
            batteryRef.current = droneState.batteryLevel
        }
    }, [isManualMode])

    // Physics and controls update - OPTIMIZED
    useFrame((state, delta) => {
        if (!droneRef.current || !isManualMode) return

        // Clamp delta to prevent huge jumps on frame drops
        const clampedDelta = Math.min(delta, 0.05)

        const moveSpeed = 18 * clampedDelta
        const rotateSpeed = 2.5 * clampedDelta
        const drag = 0.92

        const yaw = rotationRef.current.yaw

        // Calculate movement direction
        const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
        const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))

        // Apply controls directly to ref (no state update)
        if (controls.forward) velocityRef.current.add(forward.clone().multiplyScalar(moveSpeed))
        if (controls.backward) velocityRef.current.add(forward.clone().multiplyScalar(-moveSpeed))
        if (controls.left) velocityRef.current.add(right.clone().multiplyScalar(-moveSpeed))
        if (controls.right) velocityRef.current.add(right.clone().multiplyScalar(moveSpeed))
        if (controls.up) velocityRef.current.y += moveSpeed
        if (controls.down) velocityRef.current.y -= moveSpeed

        // Apply drag
        velocityRef.current.multiplyScalar(drag)

        // Rotation
        if (controls.rotateLeft) rotationRef.current.yaw += rotateSpeed
        if (controls.rotateRight) rotationRef.current.yaw -= rotateSpeed

        // Camera angle
        if (controls.cameraUp) rotationRef.current.cameraAngle = Math.min(0.5, rotationRef.current.cameraAngle + clampedDelta)
        if (controls.cameraDown) rotationRef.current.cameraAngle = Math.max(-0.8, rotationRef.current.cameraAngle - clampedDelta)

        // Update position ref
        positionRef.current.add(velocityRef.current)

        // Boundary constraints
        positionRef.current.x = Math.max(-80, Math.min(80, positionRef.current.x))
        positionRef.current.y = Math.max(2, Math.min(100, positionRef.current.y))
        positionRef.current.z = Math.max(-80, Math.min(80, positionRef.current.z))

        // Battery drain
        const speed = Math.sqrt(velocityRef.current.x ** 2 + velocityRef.current.z ** 2) * 50
        batteryRef.current = Math.max(0, batteryRef.current - (speed > 0.1 ? 0.002 : 0.0005))

        // Update drone mesh directly (no React re-render)
        droneRef.current.position.copy(positionRef.current)
        droneRef.current.rotation.set(
            velocityRef.current.z * 0.08,
            rotationRef.current.yaw,
            -velocityRef.current.x * 0.08
        )

        // Spin propellers smoothly
        propellerRefs.current.forEach((prop, i) => {
            if (prop) {
                prop.rotation.y += clampedDelta * 60 * (i % 2 === 0 ? 1 : -1)
            }
        })

        // Update camera directly
        if (cameraRef.current) {
            const cameraOffset = new THREE.Vector3(0, 1.5, 4)
                .applyEuler(new THREE.Euler(rotationRef.current.cameraAngle, rotationRef.current.yaw, 0))

            cameraRef.current.position.copy(positionRef.current).add(cameraOffset)

            const lookAt = positionRef.current.clone().add(
                new THREE.Vector3(0, 0, -10).applyEuler(new THREE.Euler(rotationRef.current.cameraAngle, rotationRef.current.yaw, 0))
            )
            cameraRef.current.lookAt(lookAt)
        }

        // Throttled state update for HUD (every 5 frames instead of every frame)
        frameCounter.current++
        if (frameCounter.current % 5 === 0) {
            setDroneState(prev => ({
                ...prev,
                position: positionRef.current.clone(),
                rotation: new THREE.Euler(
                    velocityRef.current.z * 0.08,
                    rotationRef.current.yaw,
                    -velocityRef.current.x * 0.08
                ),
                velocity: velocityRef.current.clone(),
                altitude: positionRef.current.y,
                speed: speed,
                cameraAngle: rotationRef.current.cameraAngle,
                batteryLevel: batteryRef.current
            }))
        }
    })

    if (!isManualMode) return null

    return (
        <group>
            {/* FPV Camera */}
            <PerspectiveCamera
                ref={cameraRef}
                makeDefault={isManualMode}
                fov={75}
                near={0.1}
                far={1000}
            />

            {/* Drone Model */}
            <group ref={droneRef} position={droneState.position.toArray()}>
                {/* Main body */}
                <Box args={[1, 0.25, 1]} castShadow>
                    <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
                </Box>

                {/* Camera housing */}
                <group position={[0, -0.2, 0.3]}>
                    <Sphere args={[0.15, 16, 16]}>
                        <meshStandardMaterial color="#16213e" metalness={0.9} roughness={0.1} />
                    </Sphere>
                    <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.08, 0.1, 0.1, 16]} />
                        <meshStandardMaterial color="#0f0f23" />
                    </mesh>
                </group>

                {/* Arms and propellers */}
                {[
                    [0.6, 0, 0.6],
                    [-0.6, 0, 0.6],
                    [0.6, 0, -0.6],
                    [-0.6, 0, -0.6]
                ].map((pos, i) => (
                    <group key={i} position={pos as [number, number, number]}>
                        <Box args={[0.4, 0.08, 0.08]} castShadow>
                            <meshStandardMaterial color="#e94560" />
                        </Box>
                        <mesh position={[0, 0.1, 0]}>
                            <cylinderGeometry args={[0.08, 0.08, 0.15, 12]} />
                            <meshStandardMaterial color="#0f3460" />
                        </mesh>
                        <mesh
                            ref={(el) => { if (el) propellerRefs.current[i] = el }}
                            position={[0, 0.2, 0]}
                            castShadow
                        >
                            <boxGeometry args={[0.5, 0.02, 0.08]} />
                            <meshStandardMaterial color="#94a3b8" transparent opacity={0.7} />
                        </mesh>
                    </group>
                ))}

                {/* Status lights */}
                <pointLight position={[0, 0.2, 0]} color="#e94560" intensity={1} distance={3} />

                {/* Landing gear */}
                {[[-0.3, -0.2, 0], [0.3, -0.2, 0]].map((pos, i) => (
                    <mesh key={i} position={pos as [number, number, number]}>
                        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
                        <meshStandardMaterial color="#374151" />
                    </mesh>
                ))}
            </group>
        </group>
    )
}

// HUD Overlay for manual mode
interface DroneHUDProps {
    droneState: ControllableDroneState
    isManualMode: boolean
    onToggleMode: () => void
    onReset: () => void
}

export function DroneHUD({ droneState, isManualMode, onToggleMode, onReset }: DroneHUDProps) {
    if (!isManualMode) return null

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 100
        }}>
            {/* Top bar */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '1rem 2rem',
                background: 'linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)'
            }}>
                <div style={{ color: '#e94560', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    🎮 드론 수동 조종 모드
                </div>
                <div style={{ display: 'flex', gap: '2rem', color: 'white' }}>
                    <div>
                        🔋 {droneState.batteryLevel.toFixed(0)}%
                        <div style={{
                            width: '60px',
                            height: '6px',
                            background: '#374151',
                            borderRadius: '3px',
                            marginTop: '4px'
                        }}>
                            <div style={{
                                width: `${droneState.batteryLevel}%`,
                                height: '100%',
                                background: droneState.batteryLevel > 20 ? '#10b981' : '#ef4444',
                                borderRadius: '3px',
                                transition: 'width 0.3s'
                            }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Left side - Altitude */}
            <div style={{
                position: 'absolute',
                left: '2rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'white',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>고도</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {droneState.altitude.toFixed(1)}m
                </div>
            </div>

            {/* Right side - Speed */}
            <div style={{
                position: 'absolute',
                right: '2rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'white',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>속도</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {droneState.speed.toFixed(1)}km/h
                </div>
            </div>

            {/* Crosshair */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '40px',
                height: '40px',
                border: '2px solid rgba(233, 69, 96, 0.5)',
                borderRadius: '50%'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '4px',
                    height: '4px',
                    background: '#e94560',
                    borderRadius: '50%'
                }} />
            </div>

            {/* Bottom controls info */}
            <div style={{
                position: 'absolute',
                bottom: '2rem',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.7)',
                padding: '1rem 2rem',
                borderRadius: '12px',
                color: 'white',
                fontSize: '0.8rem'
            }}>
                <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                    <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 이동</span>
                    <span><kbd>Space</kbd> 상승 | <kbd>Shift</kbd> 하강</span>
                    <span><kbd>Q</kbd><kbd>E</kbd> 회전</span>
                    <span><kbd>↑</kbd><kbd>↓</kbd> 카메라</span>
                </div>
                <div style={{ textAlign: 'center', marginTop: '0.5rem', pointerEvents: 'auto' }}>
                    <button
                        onClick={onReset}
                        style={{
                            padding: '0.25rem 0.75rem',
                            marginRight: '0.5rem',
                            background: '#374151',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        ↺ 초기화
                    </button>
                    <button
                        onClick={onToggleMode}
                        style={{
                            padding: '0.25rem 0.75rem',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        ✕ 종료
                    </button>
                </div>
            </div>

            {/* Compass */}
            <div style={{
                position: 'absolute',
                top: '5rem',
                left: '50%',
                transform: 'translateX(-50%)',
                color: 'white',
                fontSize: '0.9rem'
            }}>
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    opacity: 0.7
                }}>
                    <span style={{ opacity: droneState.rotation.y < 0.5 && droneState.rotation.y > -0.5 ? 1 : 0.3 }}>N</span>
                    <span style={{ opacity: droneState.rotation.y < -1 && droneState.rotation.y > -2.5 ? 1 : 0.3 }}>E</span>
                    <span style={{ opacity: Math.abs(droneState.rotation.y) > 2.5 ? 1 : 0.3 }}>S</span>
                    <span style={{ opacity: droneState.rotation.y > 1 && droneState.rotation.y < 2.5 ? 1 : 0.3 }}>W</span>
                </div>
            </div>
        </div>
    )
}

export default useDroneControls
