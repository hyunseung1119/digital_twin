import { useState, useCallback, useRef, useEffect } from 'react'
import * as THREE from 'three'

// IFC File Loader Hook
export function useIFCLoader() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [ifcModel, setIfcModel] = useState<THREE.Group | null>(null)
    const [ifcElements, setIfcElements] = useState<IFCElement[]>([])

    const loadIFC = useCallback(async (file: File) => {
        setLoading(true)
        setError(null)

        try {
            // In a real implementation, we would use web-ifc-three here
            // For now, we'll create a demo structure from the file name
            const reader = new FileReader()

            reader.onload = () => {
                // Simulate IFC parsing delay
                setTimeout(() => {
                    // Create demo IFC structure
                    const demoElements = generateDemoIFCElements(file.name)
                    setIfcElements(demoElements)

                    // Create 3D representation
                    const group = createIFCGeometry(demoElements)
                    setIfcModel(group)
                    setLoading(false)
                }, 1500)
            }

            reader.onerror = () => {
                setError('파일을 읽는 중 오류가 발생했습니다.')
                setLoading(false)
            }

            reader.readAsArrayBuffer(file)
        } catch (err) {
            setError('IFC 파일 로딩 중 오류가 발생했습니다.')
            setLoading(false)
        }
    }, [])

    return { loading, error, ifcModel, ifcElements, loadIFC }
}

// IFC Element interface
export interface IFCElement {
    id: string
    type: IFCElementType
    name: string
    level: number
    position: [number, number, number]
    dimensions: [number, number, number]
    material?: string
    properties?: Record<string, unknown>
}

export type IFCElementType =
    | 'IfcWall'
    | 'IfcSlab'
    | 'IfcColumn'
    | 'IfcBeam'
    | 'IfcWindow'
    | 'IfcDoor'
    | 'IfcStair'
    | 'IfcRoof'
    | 'IfcRailing'
    | 'IfcFurniture'

// Generate demo IFC elements
function generateDemoIFCElements(fileName: string): IFCElement[] {
    const elements: IFCElement[] = []
    const floors = 5
    const floorHeight = 3.5

    for (let floor = 0; floor < floors; floor++) {
        const y = floor * floorHeight

        // Floor slab
        elements.push({
            id: `slab-${floor}`,
            type: 'IfcSlab',
            name: `${floor + 1}층 바닥`,
            level: floor,
            position: [0, y, 0],
            dimensions: [20, 0.3, 15],
            material: 'Concrete'
        })

        // Walls
        const wallPositions = [
            { pos: [-10, y + floorHeight / 2, 0], dim: [0.25, floorHeight, 15] },
            { pos: [10, y + floorHeight / 2, 0], dim: [0.25, floorHeight, 15] },
            { pos: [0, y + floorHeight / 2, -7.5], dim: [20, floorHeight, 0.25] },
            { pos: [0, y + floorHeight / 2, 7.5], dim: [20, floorHeight, 0.25] },
        ]

        wallPositions.forEach((wall, idx) => {
            elements.push({
                id: `wall-${floor}-${idx}`,
                type: 'IfcWall',
                name: `벽체 ${floor + 1}-${idx + 1}`,
                level: floor,
                position: wall.pos as [number, number, number],
                dimensions: wall.dim as [number, number, number],
                material: 'Concrete'
            })
        })

        // Columns
        const columnPositions = [
            [-8, y, -6], [-8, y, 0], [-8, y, 6],
            [0, y, -6], [0, y, 6],
            [8, y, -6], [8, y, 0], [8, y, 6],
        ]

        columnPositions.forEach((pos, idx) => {
            elements.push({
                id: `column-${floor}-${idx}`,
                type: 'IfcColumn',
                name: `기둥 ${floor + 1}-${idx + 1}`,
                level: floor,
                position: [pos[0], pos[1] + floorHeight / 2, pos[2]],
                dimensions: [0.5, floorHeight, 0.5],
                material: 'ReinforcedConcrete'
            })
        })

        // Windows (only on mid floors)
        if (floor > 0) {
            const windowPositions = [
                [-10, y + 1.5, -3], [-10, y + 1.5, 3],
                [10, y + 1.5, -3], [10, y + 1.5, 3],
            ]

            windowPositions.forEach((pos, idx) => {
                elements.push({
                    id: `window-${floor}-${idx}`,
                    type: 'IfcWindow',
                    name: `창문 ${floor + 1}-${idx + 1}`,
                    level: floor,
                    position: pos as [number, number, number],
                    dimensions: [0.1, 1.5, 2],
                    material: 'Glass'
                })
            })
        }

        // Beams
        const beamPositions = [
            { pos: [0, y + floorHeight - 0.3, -6], dim: [20, 0.6, 0.4] },
            { pos: [0, y + floorHeight - 0.3, 0], dim: [20, 0.6, 0.4] },
            { pos: [0, y + floorHeight - 0.3, 6], dim: [20, 0.6, 0.4] },
        ]

        beamPositions.forEach((beam, idx) => {
            elements.push({
                id: `beam-${floor}-${idx}`,
                type: 'IfcBeam',
                name: `보 ${floor + 1}-${idx + 1}`,
                level: floor,
                position: beam.pos as [number, number, number],
                dimensions: beam.dim as [number, number, number],
                material: 'ReinforcedConcrete'
            })
        })
    }

    // Roof
    elements.push({
        id: 'roof',
        type: 'IfcRoof',
        name: '지붕',
        level: floors,
        position: [0, floors * floorHeight + 0.5, 0],
        dimensions: [22, 1, 17],
        material: 'Concrete'
    })

    // Stairs
    elements.push({
        id: 'stair-main',
        type: 'IfcStair',
        name: '메인 계단',
        level: 0,
        position: [7, floors * floorHeight / 2, 0],
        dimensions: [3, floors * floorHeight, 4],
        material: 'Concrete'
    })

    return elements
}

// Create 3D geometry from IFC elements
function createIFCGeometry(elements: IFCElement[]): THREE.Group {
    const group = new THREE.Group()

    const materials: Record<string, THREE.MeshStandardMaterial> = {
        Concrete: new THREE.MeshStandardMaterial({ color: '#94a3b8' }),
        ReinforcedConcrete: new THREE.MeshStandardMaterial({ color: '#64748b' }),
        Glass: new THREE.MeshStandardMaterial({
            color: '#38bdf8',
            transparent: true,
            opacity: 0.4,
            metalness: 0.9,
            roughness: 0.1
        }),
        default: new THREE.MeshStandardMaterial({ color: '#e2e8f0' }),
    }

    elements.forEach(element => {
        const geometry = new THREE.BoxGeometry(...element.dimensions)
        const material = materials[element.material || 'default'] || materials.default
        const mesh = new THREE.Mesh(geometry, material)
        mesh.position.set(...element.position)
        mesh.castShadow = true
        mesh.receiveShadow = true
        mesh.userData = { ifcElement: element }
        group.add(mesh)
    })

    return group
}

// IFC Element List Component Hook
export function useIFCElementSelection() {
    const [selectedElement, setSelectedElement] = useState<IFCElement | null>(null)
    const [hoveredElement, setHoveredElement] = useState<IFCElement | null>(null)
    const [filterType, setFilterType] = useState<IFCElementType | 'all'>('all')
    const [filterLevel, setFilterLevel] = useState<number | 'all'>('all')

    const selectElement = useCallback((element: IFCElement | null) => {
        setSelectedElement(element)
    }, [])

    const hoverElement = useCallback((element: IFCElement | null) => {
        setHoveredElement(element)
    }, [])

    return {
        selectedElement,
        hoveredElement,
        filterType,
        filterLevel,
        selectElement,
        hoverElement,
        setFilterType,
        setFilterLevel
    }
}

export default useIFCLoader
