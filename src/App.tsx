import { useEffect, useMemo, useRef, useState } from 'react'

type Language = 'English' | 'हिन्दी' | 'ಕನ್ನಡ' | 'தமிழ்' | 'తెలుగు' | 'मराठी'
type Risk = 'high' | 'medium' | 'low'
type ZoneName = 'East wall' | 'Kitchen base' | 'Store room' | 'Field edge'
type IconName =
  | 'mic'
  | 'wave'
  | 'pin'
  | 'drop'
  | 'pulse'
  | 'gas'
  | 'undo'
  | 'check'
  | 'volume'
  | 'chevron'
  | 'home'
  | 'leaf'

type Observation = {
  id: number
  zone: ZoneName
  signs: string[]
  moisture: 'High' | 'Medium' | 'Low'
  risk: Risk
  time: string
  transcript: string
}

type Zone = {
  name: ZoneName
  risk: Risk
  moisture: number
  vibration: number
  gas: number
  detail: string
}

const languages: { name: Language; helper: string; code: string }[] = [
  { name: 'English', helper: 'English', code: 'en-GB' },
  { name: 'हिन्दी', helper: 'Hindi', code: 'hi-IN' },
  { name: 'ಕನ್ನಡ', helper: 'Kannada', code: 'kn-IN' },
  { name: 'తెలుగు', helper: 'Telugu', code: 'te-IN' },
  { name: 'தமிழ்', helper: 'Tamil', code: 'ta-IN' },
  { name: 'मराठी', helper: 'Marathi', code: 'mr-IN' },
]

const femaleVoiceNames = [
  'female',
  'sonia',
  'libby',
  'serena',
  'susan',
  'hazel',
  'samantha',
  'victoria',
  'veena',
  'heera',
  'swara',
  'shruti',
  'lekha',
  'kalpana',
  'google हिन्दी',
  'google ಕನ್ನಡ',
  'google தமிழ்',
  'google తెలుగు',
  'google मराठी',
]

const zoneData: Zone[] = [
  { name: 'East wall', risk: 'high', moisture: 82, vibration: 68, gas: 74, detail: 'Mud tubes + high moisture' },
  { name: 'Kitchen base', risk: 'medium', moisture: 71, vibration: 42, gas: 38, detail: 'Hollow wood + moisture' },
  { name: 'Store room', risk: 'low', moisture: 34, vibration: 18, gas: 21, detail: 'No active signs' },
  { name: 'Field edge', risk: 'medium', moisture: 58, vibration: 54, gas: 46, detail: 'Wings found nearby' },
]

const copy: Record<Language, { greeting: string; ready: string; prompt: string; noted: string; report: string }> = {
  English: {
    greeting: 'Good morning, Ravi',
    ready: 'Ready for the next observation',
    prompt: 'Tell me what you see and where.',
    noted: 'Noted: mud tubes, east wall, moisture high. Risk is high.',
    report: 'East wall needs treatment first because moisture and termite activity are high. Check the kitchen base next and keep both areas dry.',
  },
  'हिन्दी': {
    greeting: 'नमस्ते, रवि',
    ready: 'अगली जानकारी के लिए तैयार',
    prompt: 'आपने क्या देखा और कहाँ, बताइए।',
    noted: 'दर्ज किया: मिट्टी की नली, पूर्वी दीवार, नमी अधिक। जोखिम अधिक है।',
    report: 'पूर्वी दीवार पर पहले उपचार करें क्योंकि नमी और दीमक की हलचल अधिक है। फिर रसोई का निचला हिस्सा देखें और दोनों जगह सूखी रखें।',
  },
  'ಕನ್ನಡ': {
    greeting: 'ನಮಸ್ಕಾರ, ರವಿ',
    ready: 'ಮುಂದಿನ ಮಾಹಿತಿಗೆ ಸಿದ್ಧ',
    prompt: 'ಎಲ್ಲಿ ಏನು ಕಂಡಿತು ಎಂದು ಹೇಳಿ.',
    noted: 'ದಾಖಲಾಗಿದೆ: ಮಣ್ಣಿನ ಕೊಳವೆ, ಪೂರ್ವ ಗೋಡೆ, ತೇವಾಂಶ ಹೆಚ್ಚು. ಅಪಾಯ ಹೆಚ್ಚು.',
    report: 'ಪೂರ್ವ ಗೋಡೆಗೆ ಮೊದಲು ಚಿಕಿತ್ಸೆ ನೀಡಿ. ಅಲ್ಲಿ ತೇವಾಂಶ ಮತ್ತು ಗೆದ್ದಲು ಚಟುವಟಿಕೆ ಹೆಚ್ಚು. ನಂತರ ಅಡುಗೆಮನೆಯ ಕೆಳಭಾಗ ಪರಿಶೀಲಿಸಿ.',
  },
  'தமிழ்': {
    greeting: 'வணக்கம், ரவி',
    ready: 'அடுத்த பதிவுக்குத் தயார்',
    prompt: 'எங்கே என்ன பார்த்தீர்கள் என்று சொல்லுங்கள்.',
    noted: 'பதிவு செய்தேன்: மண் குழாய், கிழக்கு சுவர், ஈரம் அதிகம். ஆபத்து அதிகம்.',
    report: 'கிழக்கு சுவருக்கு முதலில் சிகிச்சை அளிக்கவும். அங்கு ஈரமும் கரையான் செயல்பாடும் அதிகம். அடுத்து சமையலறை அடிப்பகுதியைப் பாருங்கள்.',
  },
  'తెలుగు': {
    greeting: 'నమస్కారం, రవి',
    ready: 'తదుపరి వివరాలకు సిద్ధం',
    prompt: 'ఎక్కడ ఏమి చూశారో చెప్పండి.',
    noted: 'నమోదు చేశాను: మట్టి గొట్టాలు, తూర్పు గోడ, తేమ ఎక్కువ. ప్రమాదం ఎక్కువ.',
    report: 'తూర్పు గోడకు ముందుగా చికిత్స చేయండి. అక్కడ తేమ, చెదపురుగుల కదలిక ఎక్కువ. తర్వాత వంటగది కింది భాగం చూడండి.',
  },
  'मराठी': {
    greeting: 'नमस्कार, रवी',
    ready: 'पुढील नोंदीसाठी तयार',
    prompt: 'कुठे काय दिसले ते सांगा.',
    noted: 'नोंद केली: मातीच्या नळ्या, पूर्व भिंत, ओलावा जास्त. धोका जास्त आहे.',
    report: 'पूर्व भिंतीवर आधी उपचार करा. तिथे ओलावा आणि वाळवीची हालचाल जास्त आहे. नंतर स्वयंपाकघराचा पाया तपासा.',
  },
}

const riskStyles: Record<Risk, string> = {
  high: 'bg-[#fbe7e3] text-[#ba3b2b]',
  medium: 'bg-[#fff1cd] text-[#936717]',
  low: 'bg-[#dcefe4] text-[#247148]',
}

function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" /></>,
    wave: <><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" /></>,
    pin: <><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="9" r="2.3" /></>,
    drop: <path d="M12 3S6.5 9.3 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9.3 12 3 12 3Z" />,
    pulse: <path d="M3 12h4l2-5 4 10 2-5h6" />,
    gas: <><path d="M5 16c-2.5-1.2-1.5-5 1-5 .2-3.7 5.3-4.7 7-1.7 3-1.2 6 1.2 5.4 4.2 3 .7 2.3 5.5-.8 5.5H7" /><path d="M8 6h.01M17 5h.01" /></>,
    undo: <><path d="M9 8H4V3" /><path d="M4.5 7.5A8 8 0 1 1 5 17" /></>,
    check: <path d="m5 12 4.2 4.2L19 6.5" />,
    volume: <><path d="M5 10v4h3l4 3V7l-4 3H5Z" /><path d="M15 10a3 3 0 0 1 0 4M17.5 7.5a6 6 0 0 1 0 9" /></>,
    chevron: <path d="m9 6 6 6-6 6" />,
    home: <><path d="m4 11 8-7 8 7" /><path d="M6 10v10h12V10M10 20v-6h4v6" /></>,
    leaf: <><path d="M5 21c1-8 6-13 15-16-1 9-5 14-12 14" /><path d="M6 18c4-4 7-6 11-8" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function RiskPill({ risk }: { risk: Risk }) {
  return <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.12em] ${riskStyles[risk]}`}>{risk}</span>
}

export default function App() {
  const [language, setLanguage] = useState<Language | null>(null)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState<'idle' | 'heard' | 'confirm'>('idle')
  const [showReport, setShowReport] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [observations, setObservations] = useState<Observation[]>([
    { id: 1, zone: 'East wall', signs: ['Mud tubes', 'Hollow wood'], moisture: 'High', risk: 'high', time: '10:42 AM', transcript: 'Mud tubes near the east wall, wood sounds hollow, moisture is high.' },
    { id: 2, zone: 'Kitchen base', signs: ['Hollow wood'], moisture: 'High', risk: 'medium', time: '10:36 AM', transcript: 'Hollow sound under the kitchen cabinet. It feels damp.' },
    { id: 3, zone: 'Field edge', signs: ['Wings'], moisture: 'Medium', risk: 'medium', time: '10:28 AM', transcript: 'Found loose wings close to the south field edge.' },
  ])
  const recognitionRef = useRef<any>(null)
  const lang = language ?? 'English'

  const speechCode = useMemo(() => languages.find((item) => item.name === lang)?.code ?? 'en-GB', [lang])

  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices())
      loadVoices()
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
        recognitionRef.current?.stop?.()
        window.speechSynthesis.cancel()
      }
    }
    return () => {
      recognitionRef.current?.stop?.()
    }
  }, [])

  const getPreferredVoice = (code: string) => {
    const locale = code.toLowerCase()
    const languageCode = locale.split('-')[0]
    const matchingVoices = availableVoices.filter((voice) => {
      const voiceLocale = voice.lang.toLowerCase().replace('_', '-')
      return voiceLocale === locale || voiceLocale.startsWith(`${languageCode}-`)
    })
    const exactLocaleVoices = matchingVoices.filter(
      (voice) => voice.lang.toLowerCase().replace('_', '-') === locale,
    )
    const candidates = exactLocaleVoices.length ? exactLocaleVoices : matchingVoices
    return (
      candidates.find((voice) =>
        femaleVoiceNames.some((name) => voice.name.toLowerCase().includes(name)),
      ) ??
      candidates.find((voice) => voice.default) ??
      candidates[0] ??
      null
    )
  }

  const speak = (text: string, locale = speechCode) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = locale
    utterance.rate = 1
    utterance.pitch = 1
    utterance.volume = 1
    const preferredVoice = getPreferredVoice(locale)
    if (preferredVoice) utterance.voice = preferredVoice
    window.speechSynthesis.speak(utterance)
  }

  const selectLanguage = (selected: Language) => {
    setLanguage(selected)
    const selectedCode = languages.find((item) => item.name === selected)?.code ?? 'en-GB'
    setTimeout(() => speak(copy[selected].prompt, selectedCode), 200)
  }

  const saveVoiceObservation = (heard: string) => {
    const lower = heard.toLowerCase()
    const undoCommand = /undo|correct|हटाओ|सुधार|ರದ್ದು|ಸರಿಪಡಿಸಿ|நீக்கு|திருத்து|తొలగించు|సరిచేయి|काढा|दुरुस्त/.test(lower)
    const priorityQuestion = /where.*treat|treat.*first|कहाँ.*उपचार|पहले.*उपचार|ಎಲ್ಲಿ.*ಚಿಕಿತ್ಸೆ|ಮೊದಲು.*ಚಿಕಿತ್ಸೆ|எங்கே.*சிகிச்சை|முதலில்.*சிகிச்சை|ఎక్కడ.*చికిత్స|ముందు.*చికిత్స|कुठे.*उपचार|आधी.*उपचार/.test(lower)
    const finishCommand = /finish.*report|finish.*inspection|रिपोर्ट.*पूरा|निरीक्षण.*पूरा|ವರದಿ.*ಮುಗಿಸಿ|ಪರಿಶೀಲನೆ.*ಮುಗಿಸಿ|அறிக்கை.*முடி|ஆய்வு.*முடி|నివేదిక.*పూర్తి|తనిఖీ.*పూర్తి|अहवाल.*पूर्ण|तपासणी.*पूर्ण/.test(lower)

    if (undoCommand) {
      setObservations((items) => items.slice(1))
      setTranscript('Last observation removed.')
      speak('Last observation removed. Please say it again.')
      setStatus('heard')
      return
    }
    if (priorityQuestion) {
      const answer = lang === 'English' ? 'Treat the east wall first. Moisture and termite activity are both high there.' : copy[lang].report.split('।')[0] + '।'
      setTranscript(answer)
      speak(answer)
      setStatus('heard')
      return
    }
    if (finishCommand) {
      setShowReport(true)
      speak(copy[lang].report)
      setStatus('heard')
      return
    }

    const isKitchen = /kitchen|रसोई|ಅಡುಗೆ|சமையல்|వంట|स्वयंपाक/.test(lower)
    const isField = /field|खेत|ಹೊಲ|வயல்|పొలం|शेत/.test(lower)
    const zone: ZoneName = isKitchen ? 'Kitchen base' : isField ? 'Field edge' : 'East wall'
    const signs = [
      /mud|मिट्टी|ಮಣ್ಣು|மண்|మట్టి/.test(lower) ? 'Mud tubes' : '',
      /hollow|खोख|ಟೊಳ್ಳು|காலி|బోలు|पोकळ/.test(lower) ? 'Hollow wood' : '',
      /wing|पंख|ರೆಕ್ಕೆ|இறக்கை|రెక్క|पंख/.test(lower) ? 'Wings' : '',
    ].filter(Boolean)
    const moisture = /high|wet|damp|ज्यादा|ಹೆಚ್ಚು|அதிக|ఎక్కువ|जास्त/.test(lower) ? 'High' : 'Medium'
    const risk: Risk = moisture === 'High' && signs.length > 0 ? 'high' : 'medium'
    const newItem: Observation = {
      id: Date.now(),
      zone,
      signs: signs.length ? signs : ['Possible activity'],
      moisture,
      risk,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      transcript: heard,
    }
    setObservations((items) => [newItem, ...items])
    setStatus('heard')
    setTranscript(heard)
    speak(copy[lang].noted)
  }

  const startListening = async (languageChoice = false) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setVoiceError('Live voice input needs Chrome, Edge, or Safari. Please open this app in a supported browser.')
      setShowFallback(!languageChoice)
      return
    }

    setVoiceError('')
    setShowFallback(false)
    window.speechSynthesis?.cancel()

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((track) => track.stop())
      }
    } catch {
      setVoiceError('Microphone access is blocked. Allow microphone access in the browser address bar, then tap again.')
      setShowFallback(!languageChoice)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = languageChoice ? 'en-GB' : speechCode
    recognition.interimResults = true
    recognition.continuous = true
    recognition.maxAlternatives = 3
    recognitionRef.current = recognition
    setListening(true)
    setStatus('idle')
    setTranscript('')
    let latestTranscript = ''
    let latestConfidence = 1
    let completed = false
    let pauseTimer: ReturnType<typeof setTimeout> | undefined

    const completeRecognition = () => {
      if (completed || !latestTranscript.trim()) return
      completed = true
      if (pauseTimer) clearTimeout(pauseTimer)
      recognition.stop()
      const finalText = latestTranscript.trim()
      if (languageChoice) {
        const found = languages.find(
          (item) =>
            finalText.toLowerCase().includes(item.helper.toLowerCase()) ||
            finalText.includes(item.name),
        )
        if (found) {
          selectLanguage(found.name)
        } else {
          setVoiceError('I could not identify that language. Please say its English name or tap a language.')
        }
      } else if (
        latestConfidence < 0.48 &&
        /east|पूर्व|ಪೂರ್ವ|கிழக்கு|తూర్పు/.test(finalText.toLowerCase())
      ) {
        setStatus('confirm')
        speak(lang === 'English' ? 'Did you say east wall?' : copy[lang].prompt)
      } else {
        saveVoiceObservation(finalText)
      }
    }

    recognition.onresult = (event: any) => {
      latestTranscript = Array.from(event.results)
        .map((item: any) => item[0].transcript)
        .join(' ')
        .trim()
      const lastResult = event.results[event.results.length - 1]
      if (lastResult?.isFinal) {
        latestConfidence = lastResult[0]?.confidence ?? 0.8
      }
      setTranscript(latestTranscript)
      if (pauseTimer) clearTimeout(pauseTimer)
      pauseTimer = setTimeout(completeRecognition, 1400)
    }
    recognition.onspeechend = () => {
      if (latestTranscript.trim()) {
        if (pauseTimer) clearTimeout(pauseTimer)
        pauseTimer = setTimeout(completeRecognition, 500)
      }
    }
    recognition.onerror = (event: any) => {
      if (pauseTimer) clearTimeout(pauseTimer)
      setListening(false)
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone access is blocked. Allow it in your browser settings and tap again.')
      } else if (event.error === 'no-speech') {
        setVoiceError('I could not hear speech. Move closer to the microphone and tap to try again.')
      } else if (event.error !== 'aborted') {
        setVoiceError('Voice input was interrupted. Check your internet connection and try again.')
      }
      setShowFallback(!languageChoice)
    }
    recognition.onend = () => {
      if (pauseTimer) clearTimeout(pauseTimer)
      setListening(false)
      if (!completed && latestTranscript.trim()) completeRecognition()
    }
    try {
      recognition.start()
    } catch {
      setListening(false)
      setVoiceError('The microphone is already in use. Wait a moment, then tap to speak again.')
    }
  }

  const undo = () => {
    setObservations((items) => items.slice(1))
    setTranscript('Last observation removed.')
    speak('Last observation removed.')
  }

  if (!language) {
    return (
      <main className="language-screen">
        <div className="language-glow" />
        <section className="language-card">
          <div className="brand-mark"><Icon name="wave" size={28} /></div>
          <p className="eyebrow">VAANITERMITE</p>
          <h1>Choose your language</h1>
          <p className="language-intro">अपनी भाषा चुनें · ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ</p>
          <button className="voice-language" onClick={() => startListening(true)}>
            <span className="voice-icon"><Icon name="mic" size={26} /></span>
            <span><strong>Say your language</strong><small>“Hindi”, “Kannada”, “Tamil”...</small></span>
            <span className="sound-bars"><i /><i /><i /><i /></span>
          </button>
          {voiceError && <p className="language-error">{voiceError}</p>}
          <div className="language-grid">
            {languages.map((item) => (
              <button key={item.name} onClick={() => selectLanguage(item.name)}>
                <strong>{item.name}</strong>
                <span>{item.helper}</span>
              </button>
            ))}
          </div>
          <p className="language-note"><Icon name="volume" size={16} /> All instructions will be spoken in your language</p>
        </section>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <header>
        <div className="brand">
          <div className="mini-mark"><Icon name="wave" size={19} /></div>
          <span>VaaniTermite</span>
        </div>
        <div className="site-chip"><span className="online-dot" /> <span className="hide-mobile">Inspection active · </span>Sharma Residence</div>
        <button className="language-switch" onClick={() => setLanguage(null)}>{language}<Icon name="chevron" size={15} /></button>
      </header>

      <main className="dashboard">
        <section className="welcome-row">
          <div>
            <p className="date-line">TODAY · 18 JUNE · 10:45 AM</p>
            <h1>{copy[lang].greeting}</h1>
            <p>{copy[lang].ready}</p>
          </div>
          <button className="undo-button" onClick={undo} disabled={!observations.length}><Icon name="undo" /> Undo last</button>
        </section>

        <section className={`voice-panel ${listening ? 'is-listening' : ''}`}>
          <div className="voice-copy">
            <p className="voice-label"><span className="online-dot" /> {listening ? 'LISTENING NOW' : status === 'heard' ? 'OBSERVATION SAVED' : 'VOICE ASSISTANT READY'}</p>
            <h2>{listening ? 'I’m listening…' : status === 'confirm' ? 'Did you say “east wall”?' : copy[lang].prompt}</h2>
            <div className={`live-caption ${listening ? 'caption-active' : ''}`}>
              {listening && <span className="caption-label">LIVE CAPTION</span>}
              <p>{transcript || (listening ? 'Start speaking now…' : 'Speak naturally — mixed languages are okay')}</p>
              {listening && <span className="caption-cursor" />}
            </div>
            {voiceError && <p className="voice-error">{voiceError}</p>}
            {status === 'confirm' && (
              <div className="confirm-actions">
                <button onClick={() => saveVoiceObservation(transcript)}><Icon name="check" /> Yes</button>
                <button onClick={() => { setStatus('idle'); startListening() }}>No, try again</button>
              </div>
            )}
          </div>
          <div className="mic-wrap">
            <span className="mic-ring ring-1" />
            <span className="mic-ring ring-2" />
            <button className="main-mic" onClick={() => listening ? recognitionRef.current?.stop?.() : startListening()} aria-label="Start speaking">
              <Icon name={listening ? 'wave' : 'mic'} size={34} />
            </button>
            <span className="tap-label">{listening ? 'Tap to stop' : 'Tap to speak'}</span>
          </div>
        </section>

        {showFallback && (
          <section className="fallback-panel">
            <div><strong>I didn’t catch that.</strong><span>Choose one to keep moving.</span></div>
            <button onClick={() => saveVoiceObservation('Mud tubes near the east wall')}>East wall</button>
            <button onClick={() => saveVoiceObservation('Hollow wood at kitchen base')}>Hollow wood</button>
            <button onClick={() => saveVoiceObservation('Where should I treat first?')}>Treatment priority</button>
          </section>
        )}

        <section className="content-grid">
          <div className="zones-card">
            <div className="section-heading">
              <div><p>SITE OVERVIEW</p><h2>Risk by zone</h2></div>
              <div className="legend"><span className="low-dot" /> Low <span className="medium-dot" /> Medium <span className="high-dot" /> High</div>
            </div>
            <div className="zone-layout">
              <div className="map">
                <div className="compass">N</div>
                <div className="map-label map-living"><Icon name="home" size={15} /> Living room</div>
                <div className="map-label map-kitchen">Kitchen</div>
                <div className="map-label map-store">Store</div>
                <button className="zone-hot east"><span>East wall</span><RiskPill risk="high" /></button>
                <button className="zone-hot kitchen"><span>Kitchen base</span><RiskPill risk="medium" /></button>
                <button className="zone-hot field"><Icon name="leaf" size={17} /><span>Field edge</span></button>
                <div className="map-wall wall-a" /><div className="map-wall wall-b" /><div className="map-wall wall-c" />
              </div>
              <div className="sensor-list">
                {zoneData.map((zone) => (
                  <div className="sensor-row" key={zone.name}>
                    <div className={`risk-bar ${zone.risk}`} />
                    <div className="sensor-main"><strong>{zone.name}</strong><span>{zone.detail}</span></div>
                    <RiskPill risk={zone.risk} />
                    <div className="reading"><Icon name="drop" /><span><b>{zone.moisture}%</b> moisture</span></div>
                    <div className="reading"><Icon name="pulse" /><span><b>{zone.vibration}</b> vibration</span></div>
                    <div className="reading"><Icon name="gas" /><span><b>{zone.gas}</b> gas</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="priority-card">
            <p className="priority-label">TREAT FIRST</p>
            <div className="priority-icon"><Icon name="pin" size={24} /></div>
            <h2>East wall</h2>
            <RiskPill risk="high" />
            <p>Mud tubes and high moisture show active termite movement.</p>
            <button onClick={() => speak(lang === 'English' ? 'Treat the east wall first. Moisture and termite activity are both high there.' : copy[lang].report)}>
              <Icon name="volume" /> Hear priority
            </button>
            <div className="priority-stats">
              <div><Icon name="drop" /><span><b>82%</b> moisture</span></div>
              <div><Icon name="pulse" /><span><b>68</b> activity</span></div>
            </div>
          </aside>
        </section>

        <section className="log-card">
          <div className="section-heading">
            <div><p>FIELD NOTES</p><h2>Observation log</h2></div>
            <span>{observations.length} entries</span>
          </div>
          <div className="log-list">
            {observations.map((item) => (
              <article key={item.id}>
                <div className={`timeline-dot ${item.risk}`}><Icon name="check" size={14} /></div>
                <div className="log-time">{item.time}</div>
                <div className="log-copy">
                  <div><strong>{item.zone}</strong><RiskPill risk={item.risk} /></div>
                  <p>“{item.transcript}”</p>
                  <div className="tags">{item.signs.map((sign) => <span key={sign}>{sign}</span>)}<span>{item.moisture} moisture</span></div>
                </div>
                <button className="play-note" onClick={() => speak(item.transcript)} aria-label="Read observation"><Icon name="volume" /></button>
              </article>
            ))}
          </div>
        </section>

        <button className="finish-button" onClick={() => { setShowReport(true); speak(copy[lang].report) }}>
          <span><Icon name="check" size={22} /></span>
          <strong>Finish inspection</strong>
          <small>Say “finish report” or tap here</small>
        </button>
      </main>

      {showReport && (
        <div className="modal-backdrop" onClick={() => setShowReport(false)}>
          <section className="report-modal" onClick={(event) => event.stopPropagation()}>
            <button className="close-modal" onClick={() => setShowReport(false)}>×</button>
            <div className="report-check"><Icon name="check" size={30} /></div>
            <p className="eyebrow">INSPECTION COMPLETE</p>
            <h2>Homeowner report</h2>
            <p className="report-site">Sharma Residence · 18 June 2025</p>
            <div className="report-message">{copy[lang].report}</div>
            <div className="report-risk"><div><span>1</span><p><b>East wall</b> · Treat first</p></div><RiskPill risk="high" /></div>
            <div className="report-risk"><div><span>2</span><p><b>Kitchen base</b> · Check next</p></div><RiskPill risk="medium" /></div>
            <button className="report-audio" onClick={() => speak(copy[lang].report)}><Icon name="volume" /> Read report aloud</button>
          </section>
        </div>
      )}
    </div>
  )
}
