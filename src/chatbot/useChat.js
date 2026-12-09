import { useCallback, useEffect, useRef, useState } from 'react'
import { understand } from './engine.js'
import { facts } from './knowledge.js'
import { detectIntroduction } from './nlu/selfIntroductions.js'
import { detectLanguage } from './nlu/social.js'
import { extractEntities } from './nlp.js'

const SESSION_KEY = 'hv-chat-session'
const MISS_KEY = 'hv-chat-misses'
const FEEDBACK_KEY = 'hv-chat-feedback'
const MAX_MESSAGES = 50

function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
}

export function useChat() {
  const initial = readSession()
  const [messages, setMessages] = useState(initial?.messages || [])
  const [open, setOpen] = useState(Boolean(initial?.open))
  const [typing, setTyping] = useState(false)
  const [streaming, setStreaming] = useState(null)
  const [scrollTop, setScrollTop] = useState(initial?.scrollTop || 0)
  const [context, setContext] = useState(initial?.context || { history: [], role: null, fallbacks: 0, crop: null, follow: [], language:'en', introductionCount:0, socialTurns:0 })
  const timers = useRef([])
  const lastSent = useRef(0)

  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ messages: messages.slice(-MAX_MESSAGES), open, context, scrollTop })) } catch { /* Chat remains usable without storage. */ }
  }, [messages, open, context, scrollTop])

  useEffect(() => {
    if (import.meta.env.DEV) window.__hvChatMisses = () => JSON.parse(localStorage.getItem(MISS_KEY) || '[]')
  }, [])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const send = useCallback((raw) => {
    const text = raw.trim().slice(0, 500)
    const now = Date.now()
    if (!text || now - lastSent.current < 600 || messages.at(-1)?.text === text) return
    lastSent.current = now
    if (streaming) { setStreaming(null); timers.current.forEach(window.clearTimeout); timers.current = [] }
    const userMessage = { id: `u-${now}`, role: 'user', text, time: now }
    const declaredRole = /\bfarmer|mkulima\b/i.test(text) ? 'farmer' : /\bbuyer|wholesaler\b/i.test(text) ? 'buyer' : context.role
    const cropMatch = Object.keys(facts).length && /\b(maize|mahindi|beans|maharagwe|tomatoes|nyanya|potato|viazi|kale|sukuma wiki|cabbage|kabichi|onions|vitunguu|banana|ndizi|avocado|parachichi|mango|embe|cassava|mihogo|sorghum|mtama|millet|ulezi|coffee|kahawa|tea|chai)\b/i.exec(text)
    const language=detectLanguage(text,context.language||'en')
    const nextContext = { ...context, role: declaredRole, crop: cropMatch ? cropMatch[0] : context.crop, language }
    const answer = understand(text, nextContext)
    const introduction = detectIntroduction(text)
    if (introduction?.type === 'name' || introduction?.type === 'fullname-founder') {
      nextContext.name = introduction.name.replace(/[^\p{L} '-]/gu, '').slice(0, 30)
      nextContext.introductionCount=(context.introductionCount||0)+1
      if(['joseph','elvis'].includes(introduction.first))nextContext.founderNameFactShown=true
    }
    if(introduction?.type==='place')nextContext.location=introduction.candidate.replace(/^(?:from|in|at)\s+/,'').slice(0,40)
    if(introduction?.place)nextContext.location=introduction.place.slice(0,40)
    const entities=extractEntities(text)
    const person=entities.find((entity)=>entity.type==='PERSON')
    if(person)nextContext.lastPerson=person.value.includes('elvis')?'elvis':person.value.includes('joseph')?'joseph':context.lastPerson
    const salient=entities.find((entity)=>['APP','WEBSITE','ORG','CROP'].includes(entity.type))
    if(salient)nextContext.lastEntity=salient.value
    else if(answer.intentId==='app')nextContext.lastEntity='application'
    else if(answer.intentId==='what-is-harvico')nextContext.lastEntity='harvico'
    const assistantId = `a-${now}`
    setMessages((items) => [...items, userMessage].slice(-MAX_MESSAGES))
    if (answer.intentId === 'fallback') {
      nextContext.fallbacks += 1
      try { const old = JSON.parse(localStorage.getItem(MISS_KEY) || '[]'); localStorage.setItem(MISS_KEY, JSON.stringify([...old, { question: text, candidates: answer.candidates || [], at: now }].slice(-100))) } catch { /* Ignore storage failures. */ }
    } else nextContext.fallbacks = 0
    nextContext.history = [...(context.history || []), answer.intentId].slice(-3)
    nextContext.follow = answer.follow
    nextContext.lastIntent=answer.intentId
    if(answer.intentId.startsWith('social:'))nextContext.socialTurns=(context.socialTurns||0)+1
    setContext(nextContext)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if(context.lastIntent===answer.intentId&&answer.intentId!=='fallback'&&answer.blocks[0]?.type==='text'){
      const first=answer.blocks[0].text.split(/[.!?]/).filter(Boolean)[0]
      answer.blocks[0].text=`${first||answer.blocks[0].text} Would you like more detail or help with a related topic?`
      answer.suggestions=[...(answer.suggestions||[]).slice(1,3),'Contact support']
    }
    if(nextContext.name&&answer.intentId!=='fallback'&&answer.intentId!=='intro-name'&&nextContext.history.length%4===0&&answer.blocks[0]?.type==='text')answer.blocks[0].text=`${nextContext.name}, ${answer.blocks[0].text}`
    const assistantMessage = { id: assistantId, role: 'assistant', blocks: answer.blocks, suggestions: answer.suggestions, intentId: answer.intentId, confidence: answer.confidence, debug: answer.debug, time: Date.now() }
    if (reduced) { setMessages((items) => [...items, assistantMessage].slice(-MAX_MESSAGES)); return }
    const words = answer.blocks.map((block) => block.text || '').join(' ').split(/\s+/).length
    setTyping(true)
    const delay = Math.max(500, Math.min(1100, 500 + words * 9))
    timers.current.push(window.setTimeout(() => {
      setTyping(false)
      setMessages((items) => [...items, assistantMessage].slice(-MAX_MESSAGES))
      setStreaming({ id: assistantId, visible: 0 })
      let visible = 0
      const interval = window.setInterval(() => {
        visible += 1
        setStreaming(visible >= words ? null : { id: assistantId, visible })
        if (visible >= words) window.clearInterval(interval)
      }, 27)
      timers.current.push(interval)
    }, delay))
  }, [context, messages, streaming])

  const reset = useCallback(() => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setMessages([])
    setContext({ history: [], role: null, fallbacks: 0, crop: null, follow: [], language:'en', introductionCount:0, socialTurns:0 })
    setScrollTop(0)
  }, [])

  const skip = useCallback(() => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setTyping(false)
    setStreaming(null)
  }, [])

  const rate = useCallback((id, value) => {
    try {
      const stored = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '{}')
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify({ ...stored, [id]: value }))
      if (value < 0) {
        const question = messages.slice(0, messages.findIndex((message) => message.id === id)).filter((message) => message.role === 'user').at(-1)?.text
        const misses = JSON.parse(localStorage.getItem(MISS_KEY) || '[]')
        localStorage.setItem(MISS_KEY, JSON.stringify([...misses, { question, feedback: 'down', at: Date.now() }].slice(-100)))
      }
    } catch { /* Feedback is optional if storage is disabled. */ }
    setMessages((items) => items.map((item) => item.id === id ? { ...item, rating: value } : item))
  }, [messages])

  return { messages, setMessages, open, setOpen, typing, streaming, scrollTop, setScrollTop, send, reset, skip, rate }
}
