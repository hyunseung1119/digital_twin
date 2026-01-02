import { useState, useEffect, useCallback, useRef } from 'react'

// AI Prediction Types
export interface SafetyPrediction {
    timestamp: Date
    riskLevel: 'low' | 'medium' | 'high' | 'critical'
    riskScore: number // 0-100
    factors: RiskFactor[]
    recommendations: string[]
    affectedZones: string[]
}

export interface RiskFactor {
    name: string
    weight: number // 0-1
    currentValue: number
    threshold: number
    status: 'normal' | 'warning' | 'danger'
}

export interface SchedulePrediction {
    taskId: string
    taskName: string
    originalEndDate: Date
    predictedEndDate: Date
    delayDays: number
    confidence: number // 0-1
    causes: DelayCause[]
}

export interface DelayCause {
    type: 'weather' | 'resource' | 'material' | 'labor' | 'equipment' | 'design'
    description: string
    impact: number // delay days
    probability: number // 0-1
}

export interface ResourceOptimization {
    type: 'equipment' | 'labor' | 'material'
    currentUtilization: number
    optimalUtilization: number
    savings: number
    suggestions: string[]
}

// Simulated sensor data
export interface SensorData {
    temperature: number
    humidity: number
    windSpeed: number
    dustLevel: number
    noiseLevel: number
    vibration: number
    workerCount: number
    equipmentActive: number
}

// AI Prediction Service Hook
export function useAIPrediction() {
    const [safetyPrediction, setSafetyPrediction] = useState<SafetyPrediction | null>(null)
    const [schedulePredictions, setSchedulePredictions] = useState<SchedulePrediction[]>([])
    const [resourceOptimizations, setResourceOptimizations] = useState<ResourceOptimization[]>([])
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [sensorData, setSensorData] = useState<SensorData>(getInitialSensorData())

    const analysisInterval = useRef<ReturnType<typeof setInterval> | null>(null)
    const lastAnalysisTime = useRef<number>(0)
    const isInitialized = useRef(false)

    // Simulate real-time sensor data updates
    useEffect(() => {
        const interval = setInterval(() => {
            setSensorData(prevData => ({
                temperature: clamp(prevData.temperature + (Math.random() - 0.5) * 0.5, -10, 40),
                humidity: clamp(prevData.humidity + (Math.random() - 0.5) * 2, 20, 95),
                windSpeed: clamp(prevData.windSpeed + (Math.random() - 0.5) * 1, 0, 25),
                dustLevel: clamp(prevData.dustLevel + (Math.random() - 0.5) * 5, 0, 300),
                noiseLevel: clamp(prevData.noiseLevel + (Math.random() - 0.5) * 3, 40, 120),
                vibration: clamp(prevData.vibration + (Math.random() - 0.5) * 0.2, 0, 10),
                workerCount: Math.floor(clamp(prevData.workerCount + (Math.random() - 0.5) * 2, 10, 80)),
                equipmentActive: Math.floor(clamp(prevData.equipmentActive + (Math.random() - 0.5) * 1, 2, 15)),
            }))
        }, 3000) // Slower updates for stability

        return () => clearInterval(interval)
    }, [])

    // Initial analysis (silent - no "analyzing" indicator)
    useEffect(() => {
        if (!isInitialized.current) {
            isInitialized.current = true
            const safety = analyzeSafety(sensorData)
            setSafetyPrediction(safety)
            const schedule = analyzeSchedule(sensorData)
            setSchedulePredictions(schedule)
            const resources = analyzeResources(sensorData)
            setResourceOptimizations(resources)
            lastAnalysisTime.current = Date.now()
        }
    }, [])

    // Background analysis (silent - updates data without showing indicator)
    useEffect(() => {
        const runSilentAnalysis = () => {
            const safety = analyzeSafety(sensorData)
            setSafetyPrediction(safety)
            const schedule = analyzeSchedule(sensorData)
            setSchedulePredictions(schedule)
            const resources = analyzeResources(sensorData)
            setResourceOptimizations(resources)
        }

        // Only run if enough time has passed (30 seconds minimum between analyses)
        analysisInterval.current = setInterval(() => {
            if (Date.now() - lastAnalysisTime.current > 30000) {
                runSilentAnalysis()
                lastAnalysisTime.current = Date.now()
            }
        }, 30000)

        return () => {
            if (analysisInterval.current) {
                clearInterval(analysisInterval.current)
            }
        }
    }, [sensorData])

    // Manual force analysis (shows "analyzing" indicator briefly)
    const forceAnalysis = useCallback(() => {
        setIsAnalyzing(true)
        setTimeout(() => {
            const safety = analyzeSafety(sensorData)
            setSafetyPrediction(safety)
            const schedule = analyzeSchedule(sensorData)
            setSchedulePredictions(schedule)
            const resources = analyzeResources(sensorData)
            setResourceOptimizations(resources)
            lastAnalysisTime.current = Date.now()
            setIsAnalyzing(false)
        }, 1500)
    }, [sensorData])

    return {
        safetyPrediction,
        schedulePredictions,
        resourceOptimizations,
        sensorData,
        isAnalyzing,
        forceAnalysis
    }
}


// Helper functions
function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
}

function getInitialSensorData(): SensorData {
    return {
        temperature: -2,
        humidity: 45,
        windSpeed: 12,
        dustLevel: 85,
        noiseLevel: 75,
        vibration: 2.5,
        workerCount: 45,
        equipmentActive: 8,
    }
}

// AI Safety Analysis (Simulated ML Model)
function analyzeSafety(data: SensorData): SafetyPrediction {
    const factors: RiskFactor[] = []
    let totalRisk = 0

    // Wind speed analysis
    const windRisk = data.windSpeed > 15 ? 'danger' : data.windSpeed > 10 ? 'warning' : 'normal'
    const windScore = Math.min(100, (data.windSpeed / 25) * 100)
    factors.push({
        name: '풍속',
        weight: 0.25,
        currentValue: data.windSpeed,
        threshold: 15,
        status: windRisk
    })
    totalRisk += windScore * 0.25

    // Temperature analysis (extreme cold or heat)
    const tempRisk = data.temperature < -5 || data.temperature > 35 ? 'danger'
        : data.temperature < 0 || data.temperature > 30 ? 'warning' : 'normal'
    const tempScore = data.temperature < 0
        ? Math.min(100, Math.abs(data.temperature) * 10)
        : data.temperature > 25 ? Math.min(100, (data.temperature - 25) * 10) : 0
    factors.push({
        name: '온도',
        weight: 0.15,
        currentValue: data.temperature,
        threshold: data.temperature < 10 ? 0 : 35,
        status: tempRisk
    })
    totalRisk += tempScore * 0.15

    // Dust level analysis
    const dustRisk = data.dustLevel > 150 ? 'danger' : data.dustLevel > 100 ? 'warning' : 'normal'
    const dustScore = Math.min(100, (data.dustLevel / 200) * 100)
    factors.push({
        name: '미세먼지',
        weight: 0.15,
        currentValue: data.dustLevel,
        threshold: 150,
        status: dustRisk
    })
    totalRisk += dustScore * 0.15

    // Noise level analysis
    const noiseRisk = data.noiseLevel > 100 ? 'danger' : data.noiseLevel > 85 ? 'warning' : 'normal'
    const noiseScore = Math.min(100, Math.max(0, (data.noiseLevel - 60) / 60 * 100))
    factors.push({
        name: '소음',
        weight: 0.1,
        currentValue: data.noiseLevel,
        threshold: 85,
        status: noiseRisk
    })
    totalRisk += noiseScore * 0.1

    // Vibration analysis
    const vibrationRisk = data.vibration > 5 ? 'danger' : data.vibration > 3 ? 'warning' : 'normal'
    const vibrationScore = Math.min(100, (data.vibration / 10) * 100)
    factors.push({
        name: '진동',
        weight: 0.1,
        currentValue: data.vibration,
        threshold: 5,
        status: vibrationRisk
    })
    totalRisk += vibrationScore * 0.1

    // Worker density analysis
    const workerDensity = data.workerCount / 50 // normalized
    const workerRisk = workerDensity > 1.5 ? 'danger' : workerDensity > 1 ? 'warning' : 'normal'
    const workerScore = Math.min(100, workerDensity * 50)
    factors.push({
        name: '작업자 밀집도',
        weight: 0.15,
        currentValue: data.workerCount,
        threshold: 50,
        status: workerRisk
    })
    totalRisk += workerScore * 0.15

    // Equipment activity analysis
    const equipmentRisk = data.equipmentActive > 10 ? 'warning' : 'normal'
    const equipmentScore = Math.min(100, (data.equipmentActive / 15) * 100)
    factors.push({
        name: '장비 가동률',
        weight: 0.1,
        currentValue: data.equipmentActive,
        threshold: 12,
        status: equipmentRisk
    })
    totalRisk += equipmentScore * 0.1

    // Determine overall risk level
    const riskLevel: SafetyPrediction['riskLevel'] =
        totalRisk >= 70 ? 'critical' :
            totalRisk >= 50 ? 'high' :
                totalRisk >= 30 ? 'medium' : 'low'

    // Generate recommendations
    const recommendations: string[] = []
    const affectedZones: string[] = []

    if (windRisk !== 'normal') {
        recommendations.push('크레인 작업 중단 권고')
        recommendations.push('고소 작업자 안전 점검 필요')
        affectedZones.push('A구역 3층', 'B구역 크레인')
    }
    if (tempRisk !== 'normal') {
        recommendations.push('한랭 질환 예방을 위한 휴식 시간 확보')
        recommendations.push('콘크리트 양생 온도 관리 필요')
        affectedZones.push('전 구역')
    }
    if (dustRisk !== 'normal') {
        recommendations.push('방진 마스크 착용 필수')
        recommendations.push('살수 작업 필요')
        affectedZones.push('C구역 굴착 현장')
    }

    return {
        timestamp: new Date(),
        riskLevel,
        riskScore: Math.round(totalRisk),
        factors,
        recommendations,
        affectedZones
    }
}

// AI Schedule Analysis
function analyzeSchedule(data: SensorData): SchedulePrediction[] {
    const predictions: SchedulePrediction[] = []
    const today = new Date()

    // Weather impact on outdoor work
    const weatherDelay = data.windSpeed > 15 ? 1 : data.temperature < -5 ? 0.5 : 0

    predictions.push({
        taskId: 'task-001',
        taskName: '골조 공사 - B구역 4층',
        originalEndDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
        predictedEndDate: new Date(today.getTime() + (7 + weatherDelay + 2) * 24 * 60 * 60 * 1000),
        delayDays: weatherDelay + 2,
        confidence: 0.78,
        causes: [
            { type: 'weather', description: '강풍으로 인한 크레인 작업 지연', impact: weatherDelay, probability: 0.85 },
            { type: 'material', description: '철근 납품 지연', impact: 2, probability: 0.65 },
        ]
    })

    predictions.push({
        taskId: 'task-002',
        taskName: '외장 공사 - A구역',
        originalEndDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
        predictedEndDate: new Date(today.getTime() + (14 + weatherDelay) * 24 * 60 * 60 * 1000),
        delayDays: weatherDelay,
        confidence: 0.92,
        causes: [
            { type: 'weather', description: '저온으로 인한 도장 작업 지연', impact: weatherDelay, probability: 0.90 },
        ]
    })

    predictions.push({
        taskId: 'task-003',
        taskName: '설비 공사 - C구역 지하 2층',
        originalEndDate: new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000),
        predictedEndDate: new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000),
        delayDays: 0,
        confidence: 0.95,
        causes: []
    })

    return predictions
}

// AI Resource Optimization
function analyzeResources(data: SensorData): ResourceOptimization[] {
    const optimizations: ResourceOptimization[] = []

    // Equipment optimization
    const equipmentUtilization = (data.equipmentActive / 12) * 100
    optimizations.push({
        type: 'equipment',
        currentUtilization: equipmentUtilization,
        optimalUtilization: 85,
        savings: equipmentUtilization < 70 ? 15 : 0,
        suggestions: [
            '유휴 장비 재배치로 효율성 향상 가능',
            '크레인 #2 B구역 이동 권고'
        ]
    })

    // Labor optimization
    const laborEfficiency = 100 - (data.workerCount > 50 ? (data.workerCount - 50) * 2 : 0)
    optimizations.push({
        type: 'labor',
        currentUtilization: laborEfficiency,
        optimalUtilization: 95,
        savings: laborEfficiency < 85 ? 10 : 0,
        suggestions: [
            'B구역 인력 과밀 - 일부 C구역 재배치 권고',
            '휴게 시간 조정으로 생산성 향상 가능'
        ]
    })

    // Material optimization
    optimizations.push({
        type: 'material',
        currentUtilization: 78,
        optimalUtilization: 90,
        savings: 8,
        suggestions: [
            '자재 적치장 재정리로 운반 시간 단축',
            '철근 발주량 조정으로 재고 비용 절감'
        ]
    })

    return optimizations
}

export default useAIPrediction
