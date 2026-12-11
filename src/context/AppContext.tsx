import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import type { ActiveExamState, AppSettings, ExamResultLog, ProgressEntry } from '../types/curriculum';
import {
  computeStars,
  loadActiveExam,
  loadExamLogs,
  loadGuruPin,
  loadProgress,
  loadSettings,
  saveActiveExam,
  saveExamLogs,
  saveGuruPin,
  saveProgress,
  saveSettings,
} from '../utils/storage';
import { playBlockClick } from '../utils/sfx';

interface VoiceState {
  currentText: string;
  isSpeaking: boolean;
  isPaused: boolean;
  charIndex: number;
  hasIndonesianVoice: boolean;
  supported: boolean;
  visible: boolean;
}

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  progress: Record<string, ProgressEntry>;
  markMateriRead: (subBabId: string) => void;
  recordQuizScore: (subBabId: string, score: number) => { xpEarned: number; stars: number };
  activeExam: ActiveExamState | null;
  setActiveExamState: (state: ActiveExamState | null) => void;
  examLogs: ExamResultLog[];
  addExamLog: (log: ExamResultLog) => void;
  clearExamLogs: () => void;
  guruPin: string;
  updateGuruPin: (newPin: string) => void;
  welcomeUnlocked: boolean;
  unlockWelcome: () => void;
  voice: VoiceState;
  speak: (text: string, opts?: { force?: boolean; showBar?: boolean }) => void;
  speakSequence: (lines: string[], opts?: { force?: boolean }) => void;
  toggleVoicePause: () => void;
  repeatVoice: () => void;
  stopVoice: () => void;
  hideVoiceBar: () => void;
  clickSfx: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<Record<string, ProgressEntry>>(() => loadProgress());
  const [activeExam, setActiveExam] = useState<ActiveExamState | null>(() => loadActiveExam());
  const [examLogs, setExamLogs] = useState<ExamResultLog[]>(() => loadExamLogs());
  const [guruPin, setGuruPin] = useState<string>(() => loadGuruPin());
  const [welcomeUnlocked, setWelcomeUnlocked] = useState<boolean>(false);

  const [voice, setVoice] = useState<VoiceState>({
    currentText: `Halo! Aku ${APP_CONFIG.NAMA_PEMANDU}, pemandu belajarmu.`,
    isSpeaking: false,
    isPaused: false,
    charIndex: 0,
    hasIndonesianVoice: true,
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    visible: false,
  });

  const indonesianVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const lastSpokenRef = useRef<string>('');
  const queueRef = useRef<string[]>([]);

  // Apply Dark Mode & Reading Font Scale on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (settings.darkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    const scale =
      settings.fontScale === 'kecil' ? '0.92' : settings.fontScale === 'besar' ? '1.16' : '1.03';
    html.style.setProperty('--reading-scale', scale);
    saveSettings(settings);
  }, [settings]);

  // Discover best Indonesian voice (id-ID)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      const idVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('id'));
      const preferred =
        idVoices.find((v) => /google|damayanti|gadis|female/i.test(v.name)) || idVoices[0] || null;
      indonesianVoiceRef.current = preferred;
      setVoice((prev) => ({ ...prev, hasIndonesianVoice: Boolean(preferred) }));
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const stopVoice = useCallback(() => {
    queueRef.current = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoice((prev) => ({ ...prev, isSpeaking: false, isPaused: false, charIndex: 0 }));
  }, []);

  // Automatically stop speech when printing (BAGIAN 16.4)
  useEffect(() => {
    const onBeforePrint = () => stopVoice();
    window.addEventListener('beforeprint', onBeforePrint);
    return () => window.removeEventListener('beforeprint', onBeforePrint);
  }, [stopVoice]);

  const speakSingleInternal = useCallback(
    (text: string, rateMode: 'lambat' | 'normal', onDone?: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setVoice((prev) => ({
          ...prev,
          currentText: text,
          isSpeaking: false,
          isPaused: false,
          visible: true,
        }));
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      if (indonesianVoiceRef.current) {
        utter.voice = indonesianVoiceRef.current;
      }
      utter.rate = rateMode === 'lambat' ? 0.8 : 0.94;
      utter.pitch = 1.08;

      utter.onstart = () => {
        setVoice((prev) => ({
          ...prev,
          currentText: text,
          isSpeaking: true,
          isPaused: false,
          charIndex: 0,
          visible: true,
        }));
      };
      utter.onboundary = (ev) => {
        if (typeof ev.charIndex === 'number') {
          setVoice((prev) => ({ ...prev, charIndex: ev.charIndex }));
        }
      };
      utter.onend = () => {
        if (onDone) {
          onDone();
        } else {
          setVoice((prev) => ({ ...prev, isSpeaking: false, isPaused: false, charIndex: text.length }));
        }
      };
      utter.onerror = () => {
        setVoice((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));
      };

      setVoice((prev) => ({
        ...prev,
        currentText: text,
        visible: true,
      }));
      window.speechSynthesis.speak(utter);
    },
    []
  );

  const speak = useCallback(
    (text: string, opts?: { force?: boolean; showBar?: boolean }) => {
      if (!text.trim()) return;
      lastSpokenRef.current = text;
      queueRef.current = [];

      if (!settings.voiceEnabled && !opts?.force) {
        if (opts?.showBar) {
          setVoice((prev) => ({ ...prev, currentText: text, visible: true, isSpeaking: false }));
        }
        return;
      }
      speakSingleInternal(text, settings.voiceRate);
    },
    [settings.voiceEnabled, settings.voiceRate, speakSingleInternal]
  );

  const speakSequence = useCallback(
    (lines: string[], opts?: { force?: boolean }) => {
      const cleaned = lines.map((l) => l.trim()).filter(Boolean);
      if (!cleaned.length) return;
      lastSpokenRef.current = cleaned.join(' ');
      if (!settings.voiceEnabled && !opts?.force) {
        setVoice((prev) => ({
          ...prev,
          currentText: cleaned.join(' '),
          visible: true,
          isSpeaking: false,
        }));
        return;
      }
      queueRef.current = cleaned.slice(1);
      const runNext = () => {
        const next = queueRef.current.shift();
        if (next) {
          speakSingleInternal(next, settings.voiceRate, runNext);
        } else {
          setVoice((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));
        }
      };
      speakSingleInternal(cleaned[0], settings.voiceRate, runNext);
    },
    [settings.voiceEnabled, settings.voiceRate, speakSingleInternal]
  );

  const toggleVoicePause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (voice.isSpeaking && !voice.isPaused) {
      window.speechSynthesis.pause();
      setVoice((prev) => ({ ...prev, isPaused: true }));
    } else if (voice.isPaused) {
      window.speechSynthesis.resume();
      setVoice((prev) => ({ ...prev, isPaused: false }));
    } else if (lastSpokenRef.current) {
      speak(lastSpokenRef.current, { force: true });
    }
  }, [voice.isSpeaking, voice.isPaused, speak]);

  const repeatVoice = useCallback(() => {
    if (lastSpokenRef.current) {
      speak(lastSpokenRef.current, { force: true });
    }
  }, [speak]);

  const hideVoiceBar = useCallback(() => {
    stopVoice();
    setVoice((prev) => ({ ...prev, visible: false }));
  }, [stopVoice]);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      if (partial.voiceEnabled === false && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }, []);

  const markMateriRead = useCallback((subBabId: string) => {
    setProgress((prev) => {
      const existing = prev[subBabId];
      if (existing?.materiDibaca) return prev;
      const updated: Record<string, ProgressEntry> = {
        ...prev,
        [subBabId]: {
          materiDibaca: true,
          bestScore: existing?.bestScore || 0,
          stars: existing?.stars || 0,
          attempts: existing?.attempts || 0,
          xp: (existing?.xp || 0) + 25,
          lastUpdated: new Date().toISOString(),
        },
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const recordQuizScore = useCallback((subBabId: string, score: number) => {
    const stars = computeStars(score);
    const xpEarned = Math.max(10, Math.round(score * 1.2));
    setProgress((prev) => {
      const existing = prev[subBabId];
      const updated: Record<string, ProgressEntry> = {
        ...prev,
        [subBabId]: {
          materiDibaca: existing?.materiDibaca ?? true,
          bestScore: Math.max(existing?.bestScore || 0, score),
          stars: Math.max(existing?.stars || 0, stars),
          attempts: (existing?.attempts || 0) + 1,
          xp: (existing?.xp || 0) + xpEarned,
          lastUpdated: new Date().toISOString(),
        },
      };
      saveProgress(updated);
      return updated;
    });
    return { xpEarned, stars };
  }, []);

  const setActiveExamState = useCallback((state: ActiveExamState | null) => {
    setActiveExam(state);
    saveActiveExam(state);
  }, []);

  const addExamLog = useCallback((log: ExamResultLog) => {
    setExamLogs((prev) => {
      const next = [log, ...prev];
      saveExamLogs(next);
      return next;
    });
  }, []);

  const clearExamLogs = useCallback(() => {
    setExamLogs([]);
    saveExamLogs([]);
  }, []);

  const updateGuruPin = useCallback((newPin: string) => {
    const clean = newPin.trim();
    if (!clean) return;
    setGuruPin(clean);
    saveGuruPin(clean);
  }, []);

  const unlockWelcome = useCallback(() => {
    setWelcomeUnlocked(true);
  }, []);

  const clickSfx = useCallback(() => {
    playBlockClick(settings.sfxEnabled);
  }, [settings.sfxEnabled]);

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      updateSettings,
      progress,
      markMateriRead,
      recordQuizScore,
      activeExam,
      setActiveExamState,
      examLogs,
      addExamLog,
      clearExamLogs,
      guruPin,
      updateGuruPin,
      welcomeUnlocked,
      unlockWelcome,
      voice,
      speak,
      speakSequence,
      toggleVoicePause,
      repeatVoice,
      stopVoice,
      hideVoiceBar,
      clickSfx,
    }),
    [
      settings,
      updateSettings,
      progress,
      markMateriRead,
      recordQuizScore,
      activeExam,
      setActiveExamState,
      examLogs,
      addExamLog,
      clearExamLogs,
      guruPin,
      updateGuruPin,
      welcomeUnlocked,
      unlockWelcome,
      voice,
      speak,
      speakSequence,
      toggleVoicePause,
      repeatVoice,
      stopVoice,
      hideVoiceBar,
      clickSfx,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
