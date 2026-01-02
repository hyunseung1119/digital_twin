import { useRef, useState, useEffect, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls as DreiPointerLockControls } from '@react-three/drei'
import * as THREE from 'three'

// Walk Mode State
export interface WalkModeState {
    position: THREE.Vector3
    rotation: THREE.Euler
    isWalking: boolean
    speed: number
    height: number
}

// Keyboard state for walking
interface WalkControls {
    forward: boolean
    backward: boolean
    left: boolean
    right: boolean
    sprint: boolean
}

// First Person Walk Controller Hook
export function useWalkMode() {
    const [isWalkMode, setIsWalkMode] = useState(false)
    const [walkState, setWalkState] = useState<WalkModeState>({
        position: new THREE.Vector3(0, 1.7, 30),
        rotation: new THREE.Euler(0, 0, 0),
        isWalking: false,
        speed: 5,
        height: 1.7
    })

    const controls = useRef<WalkControls>({
        forward: false,
        backward: false,
        left: false,
        right: false,
        sprint: false
    })

    useEffect(() => {
        if (!isWalkMode) return

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': controls.current.forward = true; break
                case 'KeyS': controls.current.backward = true; break
                case 'KeyA': controls.current.left = true; break
                case 'KeyD': controls.current.right = true; break
                case 'ShiftLeft': controls.current.sprint = true; break
            }
        }

        const handleKeyUp = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': controls.current.forward = false; break
                case 'KeyS': controls.current.backward = false; break
                case 'KeyA': controls.current.left = false; break
                case 'KeyD': controls.current.right = false; break
                case 'ShiftLeft': controls.current.sprint = false; break
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [isWalkMode])

    const toggleWalkMode = useCallback(() => {
        setIsWalkMode(prev => {
            if (!prev) {
                setWalkState(s => ({
                    ...s,
                    position: new THREE.Vector3(0, 1.7, 30),
                    rotation: new THREE.Euler(0, 0, 0)
                }))
            }
            return !prev
        })
    }, [])

    const resetPosition = useCallback(() => {
        setWalkState(s => ({
            ...s,
            position: new THREE.Vector3(0, 1.7, 30),
            rotation: new THREE.Euler(0, 0, 0)
        }))
    }, [])

    return {
        isWalkMode,
        walkState,
        setWalkState,
        controls: controls.current,
        toggleWalkMode,
        resetPosition
    }
}

// First Person Camera Controller Component - PERFORMANCE OPTIMIZED
interface FirstPersonControllerProps {
    isWalkMode: boolean
    walkState: WalkModeState
    setWalkState: React.Dispatch<React.SetStateAction<WalkModeState>>
    controls: WalkControls
}

export function FirstPersonController({
    isWalkMode,
    walkState,
    setWalkState,
    controls
}: FirstPersonControllerProps) {
    const { camera } = useThree()
    const controlsRef = useRef<any>(null)

    // Use refs for physics to avoid re-renders - PERFORMANCE FIX
    const positionRef = useRef(new THREE.Vector3(0, 1.7, 30))
    const velocityRef = useRef(new THREE.Vector3())
    const frameCounter = useRef(0)

    // Sync refs when mode changes
    useEffect(() => {
        if (isWalkMode) {
            positionRef.current.copy(walkState.position)
            velocityRef.current.set(0, 0, 0)
        }
    }, [isWalkMode])

    useFrame((state, delta) => {
        if (!isWalkMode) return

        // Clamp delta to prevent huge jumps
        const clampedDelta = Math.min(delta, 0.05)

        const moveSpeed = controls.sprint ? 15 : 6
        const direction = new THREE.Vector3()

        // Get camera direction
        const cameraDirection = new THREE.Vector3()
        camera.getWorldDirection(cameraDirection)
        cameraDirection.y = 0
        cameraDirection.normalize()

        const right = new THREE.Vector3()
        right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0))

        // Apply movement
        if (controls.forward) direction.add(cameraDirection)
        if (controls.backward) direction.sub(cameraDirection)
        if (controls.left) direction.sub(right)
        if (controls.right) direction.add(right)

        // Smooth acceleration/deceleration
        if (direction.length() > 0) {
            direction.normalize()
            velocityRef.current.lerp(direction.multiplyScalar(moveSpeed), 0.15)
        } else {
            velocityRef.current.lerp(new THREE.Vector3(0, 0, 0), 0.15)
        }

        // Update position ref directly
        positionRef.current.add(velocityRef.current.clone().multiplyScalar(clampedDelta))

        // Boundary check
        positionRef.current.x = Math.max(-70, Math.min(70, positionRef.current.x))
        positionRef.current.z = Math.max(-70, Math.min(70, positionRef.current.z))
        positionRef.current.y = walkState.height

        // Update camera position directly (no React re-render)
        camera.position.copy(positionRef.current)

        // Throttled state update for HUD (every 8 frames)
        frameCounter.current++
        if (frameCounter.current % 8 === 0) {
            setWalkState(prev => ({
                ...prev,
                position: positionRef.current.clone(),
                isWalking: direction.length() > 0
            }))
        }
    })

    if (!isWalkMode) return null

    return (
        <>
            <DreiPointerLockControls ref={controlsRef} />
        </>
    )
}

// Walk Mode HUD
interface WalkModeHUDProps {
    walkState: WalkModeState
    isWalkMode: boolean
    onExit: () => void
    onReset: () => void
}

export function WalkModeHUD({ walkState, isWalkMode, onExit, onReset }: WalkModeHUDProps) {
    if (!isWalkMode) return null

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
                justifyContent: 'center',
                padding: '1rem',
                background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)'
            }}>
                <div style={{
                    background: 'rgba(0, 0, 0, 0.7)',
                    padding: '8px 20px',
                    borderRadius: '20px',
                    color: 'white',
                    fontSize: '0.9rem',
                    fontWeight: 600
                }}>
                    🚶 1인칭 현장 탐색 모드
                </div>
            </div>

            {/* Crosshair */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '8px',
                height: '8px',
                border: '2px solid rgba(255, 255, 255, 0.5)',
                borderRadius: '50%'
            }} />

            {/* Position info */}
            <div style={{
                position: 'absolute',
                bottom: '100px',
                left: '20px',
                color: 'white',
                fontSize: '0.75rem',
                opacity: 0.7
            }}>
                <div>X: {walkState.position.x.toFixed(1)}</div>
                <div>Z: {walkState.position.z.toFixed(1)}</div>
            </div>

            {/* Controls info */}
            <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0, 0, 0, 0.7)',
                padding: '12px 24px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '0.8rem',
                display: 'flex',
                gap: '24px',
                alignItems: 'center'
            }}>
                <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 이동</span>
                <span><kbd>Shift</kbd> 달리기</span>
                <span><kbd>마우스</kbd> 시점</span>
                <button
                    onClick={onReset}
                    style={{
                        padding: '4px 12px',
                        background: '#374151',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        pointerEvents: 'auto'
                    }}
                >
                    ↺ 초기화
                </button>
                <button
                    onClick={onExit}
                    style={{
                        padding: '4px 12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        pointerEvents: 'auto'
                    }}
                >
                    ESC 종료
                </button>
            </div>
        </div>
    )
}

export default useWalkMode
