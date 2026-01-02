import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, Loader2, Mic, MicOff } from 'lucide-react'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
}

interface AIChatPanelProps {
    isVisible: boolean
    onClose: () => void
}

const AI_SUGGESTIONS = [
    "현재 공정 상태를 분석해줘",
    "안전 위험 요소를 확인해줘",
    "오늘 일정 지연 위험은?",
    "자원 최적화 방안 제안해줘",
    "드론 순찰 결과 요약해줘"
]

// Simulated AI responses
const getAIResponse = (query: string): string => {
    if (query.includes('공정') || query.includes('상태')) {
        return `📊 **현재 공정 분석 결과**

현재 전체 공정률: **67%** (계획 대비 +2%)

✅ **정상 진행 중인 작업:**
- 3층 골조 공사 (95% 완료)
- MEP 배관 설치 (78% 완료)

⚠️ **주의 필요 작업:**
- 외장 마감재 발주 지연 (3일)
- 전기 배선 인력 부족

💡 **AI 권장사항:**
인력 재배치를 통해 전기 배선 작업 병목 해소 권장`
    }
    if (query.includes('안전') || query.includes('위험')) {
        return `🛡️ **안전 위험 분석**

현재 안전 점수: **82점** (양호)

⚠️ **식별된 위험 요소:**
1. A구역 크레인 작업 반경 내 작업자 2명 감지
2. 풍속 12m/s - 고소 작업 주의 필요
3. 3층 안전망 점검 필요

✅ **조치 완료:**
- IoT 센서 실시간 모니터링 활성화
- 드론 순찰 경로 최적화 완료

💡 **AI 권장사항:**
오후 2시 풍속 15m/s 예보, 고소 작업 일시 중지 권장`
    }
    if (query.includes('일정') || query.includes('지연')) {
        return `📅 **일정 지연 위험 분석**

🔮 **AI 예측 결과:**

| 작업 | 예상 지연 | 신뢰도 |
|-----|---------|-------|
| 외장 마감 | 3일 | 87% |
| 설비 테스트 | 1일 | 72% |
| 준공 검사 | 0일 | 95% |

📈 **원인 분석:**
- 자재 수급 지연 (40%)
- 기상 악화 (35%)
- 인력 부족 (25%)

💡 **AI 권장사항:**
대체 자재 업체 연락 및 야간 작업 투입 검토`
    }
    return `🤖 **AI 어시스턴트 응답**

질문을 분석했습니다. 현재 디지털 트윈 시스템에서 다음 정보를 확인할 수 있습니다:

- 실시간 센서 데이터 (온도, 습도, 풍속)
- 작업자 위치 및 안전 상태
- 장비 운용 현황
- AI 예측 분석 결과

더 구체적인 질문을 해주시면 상세한 분석을 제공해드리겠습니다.`
}

export default function AIChatPanel({ isVisible, onClose }: AIChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: '안녕하세요! 디지털 트윈 AI 어시스턴트입니다. 🏗️\n\n공정 현황, 안전 분석, 일정 예측 등 건설 현장에 대한 모든 질문에 답변해 드립니다.',
            timestamp: new Date()
        }
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || isLoading) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        // Simulate AI response
        await new Promise(resolve => setTimeout(resolve, 1500))

        const aiMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: getAIResponse(input),
            timestamp: new Date()
        }

        setMessages(prev => [...prev, aiMessage])
        setIsLoading(false)
    }

    const handleSuggestionClick = (suggestion: string) => {
        setInput(suggestion)
    }

    if (!isVisible) return null

    return (
        <div className="ai-chat-panel">
            <div className="ai-chat-header">
                <div className="ai-chat-title">
                    <Sparkles size={18} />
                    <span>AI 어시스턴트</span>
                </div>
                <button className="ai-chat-close" onClick={onClose}>×</button>
            </div>

            <div className="ai-chat-messages">
                {messages.map(message => (
                    <div key={message.id} className={`ai-message ${message.role}`}>
                        <div className="ai-message-avatar">
                            {message.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
                        </div>
                        <div className="ai-message-content">
                            <div className="ai-message-text">{message.content}</div>
                            <div className="ai-message-time">
                                {message.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="ai-message assistant">
                        <div className="ai-message-avatar">
                            <Bot size={18} />
                        </div>
                        <div className="ai-message-content">
                            <div className="ai-typing">
                                <Loader2 size={16} className="spin" />
                                <span>AI가 분석 중입니다...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="ai-suggestions">
                {AI_SUGGESTIONS.map((suggestion, i) => (
                    <button
                        key={i}
                        className="ai-suggestion-chip"
                        onClick={() => handleSuggestionClick(suggestion)}
                    >
                        {suggestion}
                    </button>
                ))}
            </div>

            <div className="ai-chat-input">
                <button
                    className={`ai-voice-btn ${isListening ? 'active' : ''}`}
                    onClick={() => setIsListening(!isListening)}
                >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="AI에게 질문하세요..."
                    disabled={isLoading}
                />
                <button
                    className="ai-send-btn"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    )
}
