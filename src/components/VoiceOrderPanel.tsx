import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Languages, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { SAMPLE_VOICE_PROMPTS } from '../data/mockData';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceOrderPanelProps {
  onTranscriptParsed: (transcript: string, languageHint: 'en-IN' | 'hi-IN') => void;
}

function getSpeechRecognitionConstructor():
  | (new () => SpeechRecognitionInstance)
  | undefined {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition;
}

export const VoiceOrderPanel: React.FC<VoiceOrderPanelProps> = ({ onTranscriptParsed }) => {
  const [speechSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionConstructor()));
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<'en-IN' | 'hi-IN'>('en-IN');
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [showTextInput, setShowTextInput] = useState<boolean>(() => !getSpeechRecognitionConstructor());

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalTranscriptRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup stop errors
        }
      }
    };
  }, []);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }
    setIsListening(false);
  };

  const startListening = () => {
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      setSpeechError(
        'Browser speech recognition is not supported here. Please use the text input below.'
      );
      setShowTextInput(true);
      return;
    }

    setSpeechError(null);
    setInterimText('');
    finalTranscriptRef.current = '';

    const recognition = new SpeechRec();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let finals = '';
      let interims = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finals += `${text} `;
        } else {
          interims += `${text} `;
        }
      }
      if (finals.trim()) {
        finalTranscriptRef.current = finals.trim();
        setTranscript(finalTranscriptRef.current);
      }
      setInterimText(interims.trim());
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      setIsListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setSpeechError(
          'Microphone permission was denied. Allow mic access or type your order below.'
        );
      } else if (event.error === 'no-speech') {
        setSpeechError('No speech detected. Tap the mic and speak clearly, or type below.');
      } else {
        setSpeechError(`Voice capture issue (${event.error}). You can also type your order below.`);
      }
      setShowTextInput(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText('');
      const captured = finalTranscriptRef.current.trim();
      if (captured) {
        onTranscriptParsed(captured, language);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setSpeechError('Could not start microphone. Please use the text input below.');
      setShowTextInput(true);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleManualConvert = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = transcript.trim();
    if (!cleaned) return;
    onTranscriptParsed(cleaned, language);
  };

  const handleUseSample = (sampleText: string) => {
    setSpeechError(null);
    setTranscript(sampleText);
    onTranscriptParsed(sampleText, language);
  };

  const displayedTranscript = interimText
    ? `${transcript ? `${transcript} ` : ''}${interimText}`
    : transcript;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-5 text-white shadow-xl shadow-emerald-950/10 sm:p-8">
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Language & Mode Bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-sm">
            <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
            <span>Speak in Hindi, English, or Hinglish</span>
          </div>

          <div className="inline-flex items-center rounded-full bg-white/10 p-0.5 text-xs">
            <Languages className="mr-1 ml-2 h-3.5 w-3.5 text-emerald-200" />
            <button
              type="button"
              onClick={() => setLanguage('en-IN')}
              className={`rounded-full px-2.5 py-1 font-semibold transition ${
                language === 'en-IN'
                  ? 'bg-white text-emerald-950'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Hinglish / EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi-IN')}
              className={`rounded-full px-2.5 py-1 font-semibold transition ${
                language === 'hi-IN'
                  ? 'bg-white text-emerald-950'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {/* Hero Microphone CTA */}
        <div className="mt-7 mb-4 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="animate-pulse-ring absolute h-28 w-28 rounded-full bg-emerald-400/50" />
            )}
            <button
              type="button"
              onClick={handleMicToggle}
              aria-label={isListening ? 'Stop listening' : 'Speak Your Order'}
              className={`relative flex h-24 w-24 items-center justify-center rounded-full border-4 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-300/60 sm:h-28 sm:w-28 ${
                isListening
                  ? 'scale-105 border-rose-200 bg-rose-500 text-white shadow-lg shadow-rose-500/40'
                  : 'border-emerald-300/70 bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 hover:scale-105 hover:bg-emerald-400'
              }`}
            >
              {isListening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>

          <div className="mt-4 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {isListening ? 'Listening... Tap to Finish' : 'Speak Your Order'}
          </div>
          <p className="mt-1 max-w-md text-xs text-emerald-100/85 sm:text-sm">
            Try saying: &ldquo;Mujhe 5 kg rice, 2 bags chips aur 20 masala packets chahiye.&rdquo;
          </p>
        </div>

        {/* Recognized Speech Preview */}
        {(displayedTranscript || isListening) && (
          <div className="mt-2 w-full max-w-2xl rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-sm">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              <span>{isListening ? 'Live Speech Recognition' : 'Recognised Speech'}</span>
              {displayedTranscript && !isListening && (
                <button
                  type="button"
                  onClick={() => onTranscriptParsed(displayedTranscript, language)}
                  className="text-emerald-300 underline hover:text-white"
                >
                  Re-parse order
                </button>
              )}
            </div>
            <p className="text-sm leading-relaxed text-white sm:text-base">
              {displayedTranscript || 'Speak clearly into your microphone...'}
            </p>
          </div>
        )}

        {speechError && (
          <div className="mt-3 w-full max-w-2xl rounded-xl border border-amber-300/40 bg-amber-500/15 px-3.5 py-2 text-xs text-amber-100">
            {speechError}
          </div>
        )}

        {/* Quick Voice Simulation Chips & Text Fallback Toggle */}
        <div className="mt-5 flex w-full max-w-2xl flex-col gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-200">
              <Sparkles className="h-3 w-3" /> Quick voice samples:
            </span>
            {SAMPLE_VOICE_PROMPTS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleUseSample(sample.text)}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50 transition hover:bg-white/20"
              >
                {sample.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowTextInput((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-800/60 px-3 py-1 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-700/70"
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>{showTextInput ? 'Hide Text Fallback' : 'Type Order Instead'}</span>
            </button>
          </div>

          {showTextInput && (
            <form
              onSubmit={handleManualConvert}
              className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/95 p-3 text-slate-900 shadow-sm sm:flex-row"
            >
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder='Type e.g. "5 kg rice, 2 bags chips aur 20 masala packets"'
                aria-label="Type your order in Hindi, English, or Hinglish"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!transcript.trim()}
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Convert to Order
              </button>
            </form>
          )}

          {!speechSupported && !showTextInput && (
            <p className="text-xs text-emerald-200">
              Speech recognition is unavailable in this browser; use text input above.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
