// 실무 수준의 건설 프로젝트 데이터
// 출처: 한국건설기술연구원, 건설산업정보센터 기준 데이터

export interface ConstructionProject {
    id: string
    name: string
    location: string
    client: string
    contractor: string
    startDate: Date
    endDate: Date
    budget: number // 억원
    currentProgress: number
    plannedProgress: number
    status: 'on-track' | 'delayed' | 'ahead' | 'critical'
}

export interface ConstructionPhase {
    id: string
    name: string
    startDate: Date
    endDate: Date
    progress: number
    status: 'completed' | 'in-progress' | 'pending'
    tasks: ConstructionTask[]
}

export interface ConstructionTask {
    id: string
    name: string
    wbsCode: string
    duration: number // days
    predecessors: string[]
    resources: ResourceAssignment[]
    progress: number
    status: 'completed' | 'in-progress' | 'pending' | 'delayed'
}

export interface ResourceAssignment {
    type: 'labor' | 'equipment' | 'material'
    name: string
    quantity: number
    unit: string
    costPerUnit: number
}

// 실무 수준 센서 데이터 임계값
export const SENSOR_THRESHOLDS = {
    temperature: {
        min: -10,
        max: 35,
        warning: { min: -5, max: 30 },
        danger: { min: -10, max: 35 },
        unit: '°C'
    },
    humidity: {
        min: 30,
        max: 80,
        warning: { min: 40, max: 70 },
        unit: '%'
    },
    windSpeed: {
        max: 25,
        craneStop: 10,
        warning: 8,
        danger: 15,
        unit: 'm/s'
    },
    dustLevel: {
        good: 30,
        normal: 80,
        warning: 100,
        danger: 150,
        unit: 'μg/m³'
    },
    noiseLevel: {
        normal: 75,
        warning: 85,
        danger: 100,
        unit: 'dB'
    },
    vibration: {
        normal: 2.5,
        warning: 5,
        danger: 10,
        unit: 'mm/s'
    }
}

// 실무 공정 데이터 (P6 스타일)
export const PROJECT_DATA: ConstructionProject = {
    id: 'SONGDO-A1-2026',
    name: '송도 스마트시티 A블록 복합시설',
    location: '인천광역시 연수구 송도동 123-45',
    client: '송도개발공사',
    contractor: 'P6IX SC 컨소시엄',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2027-06-30'),
    budget: 2850, // 억원
    currentProgress: 67,
    plannedProgress: 65,
    status: 'ahead'
}

export const CONSTRUCTION_PHASES: ConstructionPhase[] = [
    {
        id: 'phase-1',
        name: '기초 공사',
        startDate: new Date('2025-03-01'),
        endDate: new Date('2025-06-30'),
        progress: 100,
        status: 'completed',
        tasks: [
            { id: 'T001', name: '터파기', wbsCode: '01.01', duration: 30, predecessors: [], resources: [{ type: 'equipment', name: '굴삭기', quantity: 3, unit: '대', costPerUnit: 150000 }], progress: 100, status: 'completed' },
            { id: 'T002', name: '흙막이 공사', wbsCode: '01.02', duration: 45, predecessors: ['T001'], resources: [{ type: 'labor', name: '토목공', quantity: 15, unit: '명', costPerUnit: 250000 }], progress: 100, status: 'completed' },
            { id: 'T003', name: '기초 콘크리트', wbsCode: '01.03', duration: 60, predecessors: ['T002'], resources: [{ type: 'material', name: '콘크리트', quantity: 5000, unit: 'm³', costPerUnit: 120000 }], progress: 100, status: 'completed' },
        ]
    },
    {
        id: 'phase-2',
        name: '골조 공사',
        startDate: new Date('2025-07-01'),
        endDate: new Date('2025-12-31'),
        progress: 100,
        status: 'completed',
        tasks: [
            { id: 'T004', name: '지하 골조', wbsCode: '02.01', duration: 90, predecessors: ['T003'], resources: [{ type: 'equipment', name: '타워크레인', quantity: 2, unit: '대', costPerUnit: 500000 }], progress: 100, status: 'completed' },
            { id: 'T005', name: '지상 골조 1~10층', wbsCode: '02.02', duration: 120, predecessors: ['T004'], resources: [{ type: 'labor', name: '철근공', quantity: 25, unit: '명', costPerUnit: 280000 }], progress: 100, status: 'completed' },
        ]
    },
    {
        id: 'phase-3',
        name: '외장 공사',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-04-30'),
        progress: 75,
        status: 'in-progress',
        tasks: [
            { id: 'T006', name: '커튼월 설치', wbsCode: '03.01', duration: 60, predecessors: ['T005'], resources: [{ type: 'material', name: '유리', quantity: 3500, unit: '장', costPerUnit: 85000 }], progress: 85, status: 'in-progress' },
            { id: 'T007', name: '외벽 마감', wbsCode: '03.02', duration: 45, predecessors: ['T006'], resources: [{ type: 'labor', name: '외장공', quantity: 20, unit: '명', costPerUnit: 300000 }], progress: 60, status: 'in-progress' },
        ]
    },
    {
        id: 'phase-4',
        name: '내장 공사',
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-08-31'),
        progress: 45,
        status: 'in-progress',
        tasks: [
            { id: 'T008', name: '경량벽체', wbsCode: '04.01', duration: 90, predecessors: ['T007'], resources: [{ type: 'material', name: '석고보드', quantity: 8000, unit: '장', costPerUnit: 12000 }], progress: 55, status: 'in-progress' },
            { id: 'T009', name: '바닥 타일', wbsCode: '04.02', duration: 60, predecessors: ['T008'], resources: [{ type: 'labor', name: '타일공', quantity: 15, unit: '명', costPerUnit: 320000 }], progress: 30, status: 'in-progress' },
        ]
    },
    {
        id: 'phase-5',
        name: '설비 공사',
        startDate: new Date('2026-05-01'),
        endDate: new Date('2026-10-31'),
        progress: 25,
        status: 'in-progress',
        tasks: [
            { id: 'T010', name: '전기 배관', wbsCode: '05.01', duration: 120, predecessors: ['T008'], resources: [{ type: 'labor', name: '전기공', quantity: 20, unit: '명', costPerUnit: 350000 }], progress: 35, status: 'in-progress' },
            { id: 'T011', name: '급배수 설비', wbsCode: '05.02', duration: 90, predecessors: ['T008'], resources: [{ type: 'equipment', name: '배관용접기', quantity: 5, unit: '대', costPerUnit: 80000 }], progress: 20, status: 'in-progress' },
            { id: 'T012', name: 'HVAC 설비', wbsCode: '05.03', duration: 100, predecessors: ['T010', 'T011'], resources: [{ type: 'material', name: '덕트', quantity: 15000, unit: 'm', costPerUnit: 25000 }], progress: 15, status: 'in-progress' },
        ]
    },
    {
        id: 'phase-6',
        name: '마감 공사',
        startDate: new Date('2026-11-01'),
        endDate: new Date('2027-06-30'),
        progress: 0,
        status: 'pending',
        tasks: [
            { id: 'T013', name: '도장 공사', wbsCode: '06.01', duration: 90, predecessors: ['T009', 'T012'], resources: [{ type: 'labor', name: '도장공', quantity: 25, unit: '명', costPerUnit: 280000 }], progress: 0, status: 'pending' },
            { id: 'T014', name: '조경 공사', wbsCode: '06.02', duration: 60, predecessors: ['T013'], resources: [{ type: 'material', name: '조경수', quantity: 500, unit: '그루', costPerUnit: 150000 }], progress: 0, status: 'pending' },
            { id: 'T015', name: '준공 검사', wbsCode: '06.03', duration: 30, predecessors: ['T013', 'T014'], resources: [], progress: 0, status: 'pending' },
        ]
    }
]

// 장비 데이터
export interface Equipment {
    id: string
    name: string
    type: 'crane' | 'excavator' | 'truck' | 'mixer' | 'pump' | 'loader' | 'robot'
    status: 'active' | 'idle' | 'maintenance' | 'offline'
    location: { x: number; y: number; z: number }
    operator?: string
    fuelLevel: number
    operatingHours: number
    nextMaintenance: Date
    specifications: {
        capacity?: number
        capacityUnit?: string
        maxReach?: number
        maxLoad?: number
    }
}

export const EQUIPMENT_DATA: Equipment[] = [
    { id: 'TC-001', name: '타워 크레인 #1', type: 'crane', status: 'active', location: { x: -25, y: 0, z: 0 }, operator: '김철수', fuelLevel: 85, operatingHours: 2450, nextMaintenance: new Date('2026-01-15'), specifications: { maxReach: 55, maxLoad: 8, capacityUnit: 'ton' } },
    { id: 'TC-002', name: '타워 크레인 #2', type: 'crane', status: 'idle', location: { x: 25, y: 0, z: 15 }, operator: '이영희', fuelLevel: 72, operatingHours: 1890, nextMaintenance: new Date('2026-02-20'), specifications: { maxReach: 60, maxLoad: 10, capacityUnit: 'ton' } },
    { id: 'EX-001', name: '굴삭기 #1', type: 'excavator', status: 'active', location: { x: -35, y: 0, z: 25 }, operator: '박민수', fuelLevel: 45, operatingHours: 3200, nextMaintenance: new Date('2026-01-10'), specifications: { capacity: 1.2, capacityUnit: 'm³' } },
    { id: 'EX-002', name: '굴삭기 #2', type: 'excavator', status: 'maintenance', location: { x: 30, y: 0, z: -25 }, fuelLevel: 20, operatingHours: 4100, nextMaintenance: new Date('2026-01-05'), specifications: { capacity: 0.8, capacityUnit: 'm³' } },
    { id: 'DT-001', name: '덤프트럭 #1', type: 'truck', status: 'active', location: { x: -40, y: 0, z: -20 }, operator: '최동훈', fuelLevel: 60, operatingHours: 5600, nextMaintenance: new Date('2026-01-25'), specifications: { capacity: 15, capacityUnit: 'ton' } },
    { id: 'DT-002', name: '덤프트럭 #2', type: 'truck', status: 'active', location: { x: 40, y: 0, z: 30 }, operator: '정수진', fuelLevel: 38, operatingHours: 4800, nextMaintenance: new Date('2026-01-30'), specifications: { capacity: 15, capacityUnit: 'ton' } },
    { id: 'CM-001', name: '콘크리트 믹서', type: 'mixer', status: 'idle', location: { x: 0, y: 0, z: -30 }, fuelLevel: 90, operatingHours: 1200, nextMaintenance: new Date('2026-02-15'), specifications: { capacity: 6, capacityUnit: 'm³' } },
    { id: 'CP-001', name: '콘크리트 펌프카', type: 'pump', status: 'active', location: { x: -15, y: 0, z: 10 }, operator: '한상철', fuelLevel: 55, operatingHours: 2800, nextMaintenance: new Date('2026-01-20'), specifications: { maxReach: 42, capacityUnit: 'm' } },
    { id: 'WL-001', name: '휠로더', type: 'loader', status: 'active', location: { x: -45, y: 0, z: 5 }, operator: '오민정', fuelLevel: 70, operatingHours: 3400, nextMaintenance: new Date('2026-02-01'), specifications: { capacity: 3.5, capacityUnit: 'm³' } },
    // Robot AMRs for Physical AI
    { id: 'AMR-001', name: 'AMR 로봇 #1', type: 'robot', status: 'active', location: { x: -10, y: 0, z: -5 }, fuelLevel: 82, operatingHours: 450, nextMaintenance: new Date('2026-03-01'), specifications: { maxLoad: 500, capacityUnit: 'kg' } },
    { id: 'AMR-002', name: 'AMR 로봇 #2', type: 'robot', status: 'active', location: { x: 5, y: 0, z: 15 }, fuelLevel: 68, operatingHours: 380, nextMaintenance: new Date('2026-03-15'), specifications: { maxLoad: 500, capacityUnit: 'kg' } },
]

// 작업자 데이터
export interface Worker {
    id: string
    name: string
    role: string
    team: string
    zone: string
    status: 'working' | 'break' | 'absent' | 'safety-alert'
    safetyEquipment: {
        helmet: boolean
        vest: boolean
        harness: boolean
        boots: boolean
    }
    certifications: string[]
    currentTask?: string
}

export const WORKER_DATA: Worker[] = [
    { id: 'W001', name: '김철수', role: '크레인 운전사', team: 'A조', zone: 'B구역', status: 'working', safetyEquipment: { helmet: true, vest: true, harness: true, boots: true }, certifications: ['크레인운전기능사', '중장비운전면허'], currentTask: '타워크레인 #1 운전' },
    { id: 'W002', name: '이영희', role: '크레인 운전사', team: 'B조', zone: 'A구역', status: 'break', safetyEquipment: { helmet: true, vest: true, harness: true, boots: true }, certifications: ['크레인운전기능사'] },
    { id: 'W003', name: '박민수', role: '굴삭기 운전사', team: 'A조', zone: 'C구역', status: 'working', safetyEquipment: { helmet: true, vest: true, harness: false, boots: true }, certifications: ['굴삭기운전기능사'] },
    { id: 'W004', name: '최동훈', role: '덤프트럭 운전사', team: 'A조', zone: '외부', status: 'working', safetyEquipment: { helmet: true, vest: true, harness: false, boots: true }, certifications: ['1종대형면허'] },
    { id: 'W005', name: '정재현', role: '철근공', team: 'A조', zone: 'B구역 3층', status: 'safety-alert', safetyEquipment: { helmet: true, vest: false, harness: true, boots: true }, certifications: ['철근기능사'], currentTask: '철근 배근 작업' },
    { id: 'W006', name: '한상원', role: '용접공', team: 'B조', zone: 'A구역 2층', status: 'working', safetyEquipment: { helmet: true, vest: true, harness: true, boots: true }, certifications: ['용접기능사', '가스용접기능사'] },
]

// 자재 데이터
export interface Material {
    id: string
    name: string
    category: 'steel' | 'concrete' | 'glass' | 'finishing' | 'equipment'
    quantity: number
    unit: string
    storageLocation: string
    status: 'in-stock' | 'low-stock' | 'ordered' | 'in-transit'
    supplier: string
    expectedDelivery?: Date
    unitCost: number
}

export const MATERIAL_DATA: Material[] = [
    { id: 'M001', name: '철근 (D25)', category: 'steel', quantity: 85000, unit: 'kg', storageLocation: '자재 야적장 A', status: 'in-stock', supplier: '포스코건재', unitCost: 1200 },
    { id: 'M002', name: '철근 (D16)', category: 'steel', quantity: 12000, unit: 'kg', storageLocation: '자재 야적장 A', status: 'low-stock', supplier: '포스코건재', unitCost: 1100 },
    { id: 'M003', name: '레미콘 (25MPa)', category: 'concrete', quantity: 500, unit: 'm³', storageLocation: '현장 타설', status: 'ordered', supplier: '삼표산업', expectedDelivery: new Date('2026-01-02'), unitCost: 120000 },
    { id: 'M004', name: '커튼월 유리', category: 'glass', quantity: 850, unit: '장', storageLocation: '자재 창고 B', status: 'in-stock', supplier: 'KCC', unitCost: 95000 },
    { id: 'M005', name: '석고보드 (12mm)', category: 'finishing', quantity: 2500, unit: '장', storageLocation: '자재 창고 C', status: 'in-stock', supplier: 'KCC', unitCost: 8500 },
    { id: 'M006', name: 'H빔 (300x300)', category: 'steel', quantity: 45, unit: '본', storageLocation: '자재 야적장 B', status: 'in-transit', supplier: '현대제철', expectedDelivery: new Date('2026-01-03'), unitCost: 850000 },
]

// 날씨 데이터 (시뮬레이션)
export interface WeatherData {
    timestamp: Date
    temperature: number
    humidity: number
    windSpeed: number
    windDirection: string
    condition: 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog'
    precipitation: number
    visibility: number
    uvIndex: number
    forecast: WeatherForecast[]
}

export interface WeatherForecast {
    date: Date
    high: number
    low: number
    condition: 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog'
    precipitation: number
    workable: boolean
    advisory?: string
}

export function getCurrentWeather(): WeatherData {
    const now = new Date()
    return {
        timestamp: now,
        temperature: -2 + Math.random() * 5 - 2.5,
        humidity: 45 + Math.random() * 20 - 10,
        windSpeed: 8 + Math.random() * 8,
        windDirection: 'NW',
        condition: 'cloudy',
        precipitation: 0,
        visibility: 8,
        uvIndex: 2,
        forecast: [
            { date: new Date(now.getTime() + 86400000), high: 3, low: -4, condition: 'clear', precipitation: 0, workable: true },
            { date: new Date(now.getTime() + 172800000), high: 5, low: -2, condition: 'cloudy', precipitation: 10, workable: true },
            { date: new Date(now.getTime() + 259200000), high: 1, low: -6, condition: 'snow', precipitation: 80, workable: false, advisory: '폭설 예상 - 옥외 작업 중단 권고' },
            { date: new Date(now.getTime() + 345600000), high: 0, low: -8, condition: 'clear', precipitation: 0, workable: true },
            { date: new Date(now.getTime() + 432000000), high: 2, low: -5, condition: 'cloudy', precipitation: 20, workable: true },
        ]
    }
}

export default {
    PROJECT_DATA,
    CONSTRUCTION_PHASES,
    EQUIPMENT_DATA,
    WORKER_DATA,
    MATERIAL_DATA,
    SENSOR_THRESHOLDS,
    getCurrentWeather
}
