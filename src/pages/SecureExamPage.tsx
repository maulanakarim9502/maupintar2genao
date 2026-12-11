import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Lock,
  RotateCcw,
  Clock,
  Volume2,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import {
  findSubBabMeta,
  loadAnswerKeyForGrading,
  loadExamQuestionsWithoutKeys,
  suaraScripts,
} from '../data/loader';
import { computeStars } from '../utils/storage';
import { playRewardChime, playWarningBeep } from '../utils/sfx';
import { PixelBlockIcon, PixelHeart, PixelStar } from '../components/PixelIcons';
import type {
  ActiveExamState,
  ExamResultLog,
  PelanggaranLog,
  PilihanKey,
  SoalPilgan,
  SoalPilganTanpaKunci,
} from '../types/curriculum';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function SecureExamPage() {
  const { subBabId = '' } = useParams<{ subBabId: string }>();
  const navigate = useNavigate();
  const {
    settings,
    activeExam,
    setActiveExamState,
    recordQuizScore,
    addExamLog,
    guruPin,
    speak,
    stopVoice,
    clickSfx,
  } = useApp();

  const meta = findSubBabMeta(subBabId);

  const [namaSiswa, setNamaSiswa] = useState('');
  const [kelasSiswa, setKelasSiswa] = useState('2A');
  const [formError, setFormError] = useState('');

  // Questions held WITHOUT answer keys while exam runs (BAGIAN 15.1.g)
  const [questions, setQuestions] = useState<SoalPilganTanpaKunci[]>([]);
  const [loadingQ, setLoadingQ] = useState(true);
  const [remainingSec, setRemainingSec] = useState(settings.durasiUjianMenit * 60);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);

  // Teacher PIN unlock inside locked/paused overlay
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Result state (answer keys loaded ONLY after submission)
  const [resultLog, setResultLog] = useState<ExamResultLog | null>(null);
  const [gradedKeys, setGradedKeys] = useState<SoalPilgan[]>([]);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, PilihanKey>>({});

  const examRef = useRef<ActiveExamState | null>(activeExam);
  examRef.current = activeExam;

  const isRunning = Boolean(activeExam && activeExam.subBabId === subBabId && !resultLog);
  const lastViolationAtRef = useRef<number>(0);
  const baseWinSizeRef = useRef<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });
  const questionEnterRef = useRef<number>(Date.now());
  const pasteAttemptCountRef = useRef<number>(0);
  const reloadLoggedRef = useRef<boolean>(false);

  // Load key-stripped questions
  useEffect(() => {
    if (!subBabId) return;
    setLoadingQ(true);
    loadExamQuestionsWithoutKeys(subBabId)
      .then((qs) => setQuestions(qs))
      .finally(() => setLoadingQ(false));
  }, [subBabId]);

  // Play intro voice instruction on opening screen
  useEffect(() => {
    if (!isRunning && !resultLog && meta) {
      speak(suaraScripts.ujian.pembuka);
    }
  }, [isRunning, resultLog, meta, speak]);

  const requestFullscreenSafe = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      baseWinSizeRef.current = { w: window.innerWidth, h: window.innerHeight };
    } catch {
      // Some iOS Safari/iframe sandboxes restrict Fullscreen API; handled gracefully.
    }
  }, []);

  const exitFullscreenSafe = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
  }, []);

  const finalizeExam = useCallback(
    async (
      session: ActiveExamState,
      status: ExamResultLog['status']
    ) => {
      stopVoice();
      exitFullscreenSafe();
      const keys = await loadAnswerKeyForGrading(session.subBabId);
      let benar = 0;
      let salah = 0;
      let kosong = 0;

      for (const q of keys) {
        const ans = session.answers[q.id];
        if (!ans) kosong++;
        else if (ans === q.kunci) benar++;
        else salah++;
      }

      const total = keys.length || 20;
      const skor = Math.round((benar / total) * 100);
      const stars = computeStars(skor);
      const elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));

      // Suspicious behavior analysis (BAGIAN 15.1.h — neutral observation notes for teacher)
      const catatanPerilaku: string[] = [];
      const avgSecPerAnswered =
        benar + salah > 0 ? elapsedSec / (benar + salah) : elapsedSec;
      if (benar + salah >= 10 && avgSecPerAnswered < 3) {
        catatanPerilaku.push(
          `Rata-rata waktu jawab sangat cepat (${avgSecPerAnswered.toFixed(1)} detik/soal).`
        );
      }
      const focusDrops = session.violations.filter((v) =>
        ['pindah-tab', 'hilang-fokus', 'keluar-fullscreen'].includes(v.jenis)
      ).length;
      if (focusDrops >= 2) {
        catatanPerilaku.push(`Terjadi perpindahan fokus/layar berulang (${focusDrops} kali).`);
      }
      if (pasteAttemptCountRef.current > 0) {
        catatanPerilaku.push(`Percobaan salin/tempel terdeteksi (${pasteAttemptCountRef.current} kali).`);
      }

      const { xpEarned } = recordQuizScore(session.subBabId, skor);

      const log: ExamResultLog = {
        sessionId: session.sessionId,
        namaSiswa: session.namaSiswa,
        kelasSiswa: session.kelasSiswa,
        subBabId: session.subBabId,
        mapelId: session.mapelId,
        mapelNama: session.mapelNama,
        babNo: session.babNo,
        subBabNo: session.subBabNo,
        subBabJudul: session.subBabJudul,
        tanggal: new Date().toLocaleString('id-ID'),
        durasiDetik: elapsedSec,
        benar,
        salah,
        kosong,
        total,
        skor,
        bintang: stars,
        xp: xpEarned,
        jumlahPelanggaran: session.violations.length,
        pelanggaran: session.violations,
        status,
        catatanPerilaku,
      };

      addExamLog(log);
      setSubmittedAnswers({ ...session.answers });
      setGradedKeys(keys);
      setResultLog(log);
      setActiveExamState(null);
      setConfirmFinishOpen(false);

      if (status === 'dihentikan-pelanggaran') {
        playWarningBeep(settings.sfxEnabled);
        speak(suaraScripts.ujian.terkunci);
      } else {
        playRewardChime(settings.sfxEnabled);
        if (skor >= 85) speak(suaraScripts.ujian.selesaiTinggi);
        else if (skor >= 65) speak(suaraScripts.ujian.selesaiSedang);
        else speak(suaraScripts.ujian.selesaiRendah);
      }
    },
    [
      stopVoice,
      exitFullscreenSafe,
      recordQuizScore,
      addExamLog,
      setActiveExamState,
      settings.sfxEnabled,
      speak,
    ]
  );

  const registerViolation = useCallback(
    (jenis: PelanggaranLog['jenis'], keterangan: string, pauseExam = true) => {
      const current = examRef.current;
      if (!current || current.locked) return;

      // Throttle rapid duplicate events (e.g., blur + visibilitychange within 1.2s)
      const now = Date.now();
      if (now - lastViolationAtRef.current < 1200 && jenis !== 'refresh-halaman') {
        return;
      }
      lastViolationAtRef.current = now;

      playWarningBeep(settings.sfxEnabled);

      const entry: PelanggaranLog = {
        waktu: new Date().toLocaleTimeString('id-ID'),
        jenis,
        keterangan,
      };
      const nextViolations = [...current.violations, entry];
      const count = nextViolations.length;
      const reachedLimit = count >= current.batasPelanggaran;

      const updated: ActiveExamState = {
        ...current,
        violations: nextViolations,
        paused: pauseExam || reachedLimit,
        locked: reachedLimit,
        pauseReason: reachedLimit
          ? `Ujian DIKUNCI karena mencapai batas ${current.batasPelanggaran} pelanggaran (${keterangan}).`
          : `Pelanggaran ${count}/${current.batasPelanggaran}: ${keterangan}`,
        lastTickAt: now,
      };
      setActiveExamState(updated);

      if (reachedLimit) {
        speak(suaraScripts.ujian.terkunci);
      } else if (count === 1) {
        speak(suaraScripts.ujian.pelanggaran1);
      } else {
        speak(suaraScripts.ujian.pelanggaran2);
      }
    },
    [setActiveExamState, settings.sfxEnabled, speak]
  );

  // Detect browser reload during active session (BAGIAN 15.1.e)
  useEffect(() => {
    if (!isRunning || !activeExam || reloadLoggedRef.current) return;
    const elapsedSinceTick = Date.now() - (activeExam.lastTickAt || activeExam.startedAt);
    if (elapsedSinceTick > 2500 && !activeExam.locked) {
      reloadLoggedRef.current = true;
      registerViolation(
        'refresh-halaman',
        'Halaman dimuat ulang / dibuka kembali saat ujian berlangsung.',
        true
      );
    }
  }, [isRunning, activeExam, registerViolation]);

  // Timer countdown synced to startedAt (cannot be reset by refresh)
  useEffect(() => {
    if (!isRunning || !activeExam) return;
    const tick = () => {
      if (!settings.timerAktif) return;
      const elapsed = Math.floor((Date.now() - activeExam.startedAt) / 1000);
      const left = Math.max(0, activeExam.durationSec - elapsed);
      setRemainingSec(left);
      if (left <= 0 && !activeExam.locked) {
        finalizeExam(activeExam, 'waktu-habis');
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, activeExam, settings.timerAktif, finalizeExam]);

  // Security listeners: fullscreen, visibilitychange, blur, pagehide, resize, beforeunload, popstate, copy/contextmenu/keys
  useEffect(() => {
    if (!isRunning) return;

    // Trap browser Back button (BAGIAN 15.1.d)
    window.history.pushState({ examLock: true }, '', window.location.href);
    const onPopState = () => {
      window.history.pushState({ examLock: true }, '', window.location.href);
      registerViolation('tombol-back', 'Menekan tombol Kembali (Back) browser.', true);
    };

    const onFullscreenChange = () => {
      if (!document.fullscreenElement && examRef.current && !examRef.current.locked) {
        registerViolation('keluar-fullscreen', 'Keluar dari mode layar penuh.', true);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        registerViolation('pindah-tab', 'Berpindah tab atau meminimalkan browser.', true);
      }
    };

    const onBlur = () => {
      registerViolation('hilang-fokus', 'Jendela ujian kehilangan fokus (membuka aplikasi lain).', true);
    };

    const onPageHide = () => {
      registerViolation('pagehide', 'Meninggalkan halaman ujian.', true);
    };

    const onResize = () => {
      const base = baseWinSizeRef.current;
      const shrinkW = base.w > 0 && window.innerWidth < base.w * 0.78;
      const shrinkH = base.h > 0 && window.innerHeight < base.h * 0.72;
      if (shrinkW || shrinkH) {
        registerViolation(
          'ubah-ukuran',
          'Ukuran jendela mengecil drastis (dugaan split-screen/floating window).',
          true
        );
      }
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (examRef.current) {
        e.preventDefault();
        e.returnValue = 'Ujian masih berlangsung. Yakin ingin meninggalkan halaman?';
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      registerViolation('klik-kanan', 'Mencoba membuka menu klik kanan.', false);
    };

    const onClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      pasteAttemptCountRef.current += 1;
      registerViolation('salin-tempel', `Mencoba ${e.type} teks soal.`, false);
    };

    const onDragStart = (e: DragEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const blockedCombo =
        (ctrlOrMeta && ['c', 'v', 'x', 'a', 'p', 's', 'u', 'f'].includes(key)) ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        e.key === 'F12' ||
        e.key === 'PrintScreen';
      if (blockedCombo) {
        e.preventDefault();
        registerViolation(
          'pintasan-terlarang',
          `Menekan pintasan terlarang (${ctrlOrMeta ? 'Ctrl/Cmd+' : ''}${e.key}).`,
          false
        );
      }
    };

    window.addEventListener('popstate', onPopState);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isRunning, registerViolation]);

  const handleStartExam = async (e: React.FormEvent) => {
    e.preventDefault();
    clickSfx();
    if (!namaSiswa.trim()) {
      setFormError('Silakan tulis nama lengkapmu terlebih dahulu.');
      return;
    }
    if (!meta || questions.length === 0) return;
    setFormError('');
    stopVoice();
    await requestFullscreenSafe();

    const shuffledIds = shuffleArray(questions.map((q) => q.id));
    const optionOrders: Record<string, PilihanKey[]> = {};
    for (const q of questions) {
      optionOrders[q.id] = shuffleArray<PilihanKey>(['A', 'B', 'C', 'D']);
    }

    const now = Date.now();
    const newSession: ActiveExamState = {
      sessionId: `ex-${now}`,
      namaSiswa: namaSiswa.trim(),
      kelasSiswa: kelasSiswa.trim() || '3',
      subBabId: meta.sub.id,
      mapelId: meta.mapel.id,
      mapelNama: meta.mapel.namaSingkat,
      babNo: meta.bab.no,
      subBabNo: meta.sub.no,
      subBabJudul: meta.sub.judul,
      startedAt: now,
      durationSec: settings.durasiUjianMenit * 60,
      batasPelanggaran: settings.batasPelanggaran,
      questionOrder: shuffledIds,
      optionOrders,
      answers: {},
      questionTimesMs: {},
      currentIndex: 0,
      violations: [],
      locked: false,
      paused: false,
      lastTickAt: now,
    };
    pasteAttemptCountRef.current = 0;
    reloadLoggedRef.current = true;
    questionEnterRef.current = now;
    setResultLog(null);
    setGradedKeys([]);
    setActiveExamState(newSession);
  };

  const orderedQuestions = useMemo(() => {
    if (!activeExam || questions.length === 0) return [];
    const map = new Map(questions.map((q) => [q.id, q]));
    return activeExam.questionOrder
      .map((id) => map.get(id))
      .filter((x): x is SoalPilganTanpaKunci => Boolean(x));
  }, [activeExam, questions]);

  const selectAnswer = (qId: string, originalKey: PilihanKey) => {
    if (!activeExam || activeExam.paused || activeExam.locked) return;
    clickSfx();
    const now = Date.now();
    const spent = now - questionEnterRef.current;
    setActiveExamState({
      ...activeExam,
      answers: { ...activeExam.answers, [qId]: originalKey },
      questionTimesMs: {
        ...activeExam.questionTimesMs,
        [qId]: (activeExam.questionTimesMs[qId] || 0) + spent,
      },
      lastTickAt: now,
    });
    questionEnterRef.current = now;
  };

  const goToIndex = (nextIdx: number) => {
    if (!activeExam) return;
    clickSfx();
    const clamped = Math.max(0, Math.min(orderedQuestions.length - 1, nextIdx));
    questionEnterRef.current = Date.now();
    setActiveExamState({ ...activeExam, currentIndex: clamped, lastTickAt: Date.now() });
  };

  const handleResumeFromPause = async () => {
    if (!activeExam || activeExam.locked) return;
    clickSfx();
    await requestFullscreenSafe();
    setActiveExamState({
      ...activeExam,
      paused: false,
      pauseReason: undefined,
      lastTickAt: Date.now(),
    });
  };

  const handleGuruAction = (action: 'lanjut' | 'kumpulkan' | 'batalkan') => {
    if (!activeExam) return;
    if (pinInput.trim() !== guruPin) {
      setPinError('PIN Guru salah.');
      return;
    }
    setPinError('');
    setPinInput('');
    if (action === 'lanjut') {
      requestFullscreenSafe();
      setActiveExamState({
        ...activeExam,
        locked: false,
        paused: false,
        pauseReason: undefined,
        batasPelanggaran: activeExam.violations.length + 2,
        lastTickAt: Date.now(),
      });
    } else if (action === 'kumpulkan') {
      finalizeExam(activeExam, 'dihentikan-pelanggaran');
    } else {
      finalizeExam(activeExam, 'dihentikan-guru');
    }
  };

  if (!meta) {
    return (
      <div className="max-w-xl mx-auto p-6 mt-12 board-panel text-center">
        <p className="font-bold">Sub bab ujian tidak ditemukan.</p>
        <Link to="/mapel" className="btn-block btn-stone mt-4 px-4 py-2 text-sm">
          Kembali ke Mapel
        </Link>
      </div>
    );
  }

  // 1) RESULT SCREEN
  if (resultLog) {
    const hearts = Math.max(0, Math.min(5, Math.ceil(resultLog.skor / 20)));
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 space-y-6">
        <section className="board-panel p-6 sm:p-8 bg-white dark:bg-slate-900 text-center space-y-4">
          <div className="flex justify-center">
            <PixelBlockIcon name="chest" className="w-16 h-16" />
          </div>
          <p className="text-xs font-bold text-stone-500 dark:text-slate-400">
            {resultLog.mapelNama} · Bab {resultLog.babNo} · {resultLog.subBabJudul}
          </p>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white">
            Skor Kamu: {resultLog.skor}
          </h1>

          {/* Stars & Hearts */}
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <PixelStar key={i} filled={i < resultLog.bintang} className="w-9 h-9" />
            ))}
          </div>
          <div className="flex items-center justify-center gap-1" aria-label={`${hearts} dari 5 hati`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <PixelHeart key={i} filled={i < hearts} className="w-5 h-5" />
            ))}
            <span className="ml-2 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              +{resultLog.xp} XP
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-mono tabular-nums text-stone-700 dark:text-slate-200 pt-2">
            <span>Siswa: {resultLog.namaSiswa} ({resultLog.kelasSiswa})</span>
            <span>·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">Benar: {resultLog.benar}</span>
            <span>·</span>
            <span className="text-red-600 font-bold">Salah: {resultLog.salah}</span>
            <span>·</span>
            <span>Kosong: {resultLog.kosong}</span>
            <span>·</span>
            <span>Waktu: {formatTime(resultLog.durasiDetik)}</span>
          </div>

          {resultLog.status !== 'selesai' && (
            <p className="text-xs font-bold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded p-2.5 max-w-lg mx-auto">
              Status: {resultLog.status.replace(/-/g, ' ').toUpperCase()} · Pelanggaran: {resultLog.jumlahPelanggaran}
            </p>
          )}

          {resultLog.pelanggaran.length > 0 && (
            <div className="text-left max-w-xl mx-auto p-3 rounded border border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-xs space-y-1">
              <p className="font-bold text-amber-900 dark:text-amber-300">
                Catatan Pelanggaran ({resultLog.pelanggaran.length}):
              </p>
              <ul className="list-disc pl-5 space-y-0.5 text-stone-700 dark:text-slate-200">
                {resultLog.pelanggaran.map((p, i) => (
                  <li key={i}>
                    [{p.waktu}] {p.keterangan}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                clickSfx();
                setResultLog(null);
                setGradedKeys([]);
              }}
              className="btn-block btn-emerald px-5 py-2.5 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi &amp; Acak Ulang Soal</span>
            </button>
            <Link
              to={`/mapel/${meta.mapel.id}/bab/${meta.bab.no}?tab=materi&sub=${meta.sub.id}`}
              onClick={clickSfx}
              className="btn-block btn-stone px-4 py-2.5 text-sm"
            >
              Kembali ke Materi
            </Link>
            <Link
              to="/mapel"
              onClick={clickSfx}
              className="btn-block btn-stone px-4 py-2.5 text-sm"
            >
              Pilih Mapel Lain
            </Link>
          </div>
        </section>

        {/* Full Discussion / Pembahasan (loaded ONLY after submit) */}
        <section className="board-panel p-5 sm:p-7 bg-white dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-extrabold text-stone-900 dark:text-white">
            Pembahasan 20 Soal Pilihan Ganda
          </h2>
          <ol className="space-y-4">
            {gradedKeys.map((q, idx) => {
              const userAns = submittedAnswers[q.id];
              const isCorrect = userAns === q.kunci;
              return (
                <li
                  key={q.id}
                  className={`p-4 rounded border ${
                    isCorrect
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-red-300 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20'
                  } space-y-1.5 text-sm`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-stone-900 dark:text-white">
                      {idx + 1}. {q.soal}
                    </p>
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold">
                      {isCorrect ? (
                        <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Benar
                        </span>
                      ) : (
                        <span className="text-red-600 inline-flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> {userAns ? 'Salah' : 'Kosong'}
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-slate-200">
                    Jawabanmu: <strong>{userAns ? `${userAns}. ${q.pilihan[userAns]}` : 'Tidak dijawab'}</strong> ·
                    Kunci benar: <strong className="text-emerald-800 dark:text-emerald-300">{q.kunci}. {q.pilihan[q.kunci]}</strong>
                  </p>
                  <p className="text-xs text-stone-600 dark:text-slate-300">
                    <strong>Pembahasan:</strong> {q.pembahasan}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  // 2) OPENING / RULES SCREEN
  if (!isRunning || !activeExam) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <div className="board-panel p-6 sm:p-8 bg-white dark:bg-slate-900 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/mapel/${meta.mapel.id}/bab/${meta.bab.no}?tab=materi&sub=${meta.sub.id}`}
              className="text-xs font-bold text-stone-600 dark:text-slate-300 hover:underline inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Kembali ke Materi
            </Link>
            <button
              type="button"
              onClick={() => speak(suaraScripts.ujian.pembuka, { force: true })}
              className="text-xs font-bold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1 cursor-pointer hover:underline"
            >
              <Volume2 className="w-4 h-4" /> Bacakan Aturan
            </button>
          </div>

          <div className="flex items-center gap-3">
            <ShieldCheck className="w-10 h-10 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                MODE UJIAN AMAN · {meta.mapel.namaSingkat} BAB {meta.bab.no}
              </p>
              <h1 className="font-pixel text-lg sm:text-xl font-bold text-stone-900 dark:text-white">
                {meta.sub.judul}
              </h1>
            </div>
          </div>

          <div className="p-4 rounded border border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-sm text-stone-800 dark:text-slate-200 space-y-1.5">
            <p className="font-bold">Aturan yang wajib dipatuhi siswa:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Jumlah soal: <strong>20 Pilihan Ganda</strong> (acak soal &amp; pilihan).</li>
              <li>Timer: <strong>{settings.timerAktif ? `${settings.durasiUjianMenit} menit` : 'Nonaktif'}</strong> (tetap berjalan walau di-refresh).</li>
              <li>Layar harus <strong>penuh (Fullscreen)</strong> sampai menekan tombol Selesai.</li>
              <li>Keluar fullscreen, pindah tab, split-screen, refresh, atau tombol Back dicatat sebagai pelanggaran.</li>
              <li>Batas pelanggaran: <strong>{settings.batasPelanggaran} kali</strong> (ujian dikunci otomatis dan butuh PIN Guru).</li>
              <li>Klik kanan, salin/tempel, dan pintasan keyboard diblokir. Dilarang memakai AI atau buku.</li>
            </ul>
          </div>

          <form onSubmit={handleStartExam} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="nama-siswa" className="block text-xs font-bold mb-1">
                  Nama Lengkap Siswa *
                </label>
                <input
                  id="nama-siswa"
                  type="text"
                  required
                  value={namaSiswa}
                  onChange={(e) => setNamaSiswa(e.target.value)}
                  placeholder="Contoh: Rani Putri"
                  className="w-full px-3 py-2.5 text-sm rounded border-2 border-stone-700 dark:border-slate-600 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label htmlFor="kelas-siswa" className="block text-xs font-bold mb-1">
                  Kelas
                </label>
                <input
                  id="kelas-siswa"
                  type="text"
                  value={kelasSiswa}
                  onChange={(e) => setKelasSiswa(e.target.value)}
                  placeholder="2A"
                  className="w-full px-3 py-2.5 text-sm rounded border-2 border-stone-700 dark:border-slate-600 bg-white dark:bg-slate-800"
                />
              </div>
            </div>
            {formError && <p className="text-xs font-bold text-red-600">{formError}</p>}

            <button
              type="submit"
              disabled={loadingQ}
              className="btn-block btn-emerald w-full py-3.5 text-base font-pixel"
            >
              <Maximize2 className="w-5 h-5" />
              <span>{loadingQ ? 'Menyiapkan Soal...' : 'Saya Siap! Mulai Ujian'}</span>
            </button>
          </form>

          <p className="text-[11px] text-stone-500 dark:text-slate-400 leading-relaxed">
            Keterbukaan untuk guru &amp; orang tua: Semua pemantauan hanya berlangsung di dalam
            halaman web ini tanpa kamera/mikrofon/pelacak tersembunyi. Web tidak dapat mengunci
            tombol Home atau perangkat kedua; gunakan Screen Pinning (Android) / Guided Access
            (iPad) dan pengawasan langsung untuk penguncian penuh.
          </p>
        </div>
      </div>
    );
  }

  // 3) ACTIVE SECURE EXAM SCREEN
  const currentQ = orderedQuestions[activeExam.currentIndex];
  const answeredCount = Object.keys(activeExam.answers).length;
  const displayLetters: PilihanKey[] = ['A', 'B', 'C', 'D'];
  const currentOptOrder = currentQ ? activeExam.optionOrders[currentQ.id] || displayLetters : displayLetters;

  return (
    <div className="exam-locked min-h-screen relative flex flex-col bg-stone-100 dark:bg-slate-950 text-stone-900 dark:text-slate-100">
      {/* Subtle required anti-screenshot watermark (BAGIAN 15.1.f) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-[0.06] select-none flex flex-wrap gap-16 p-8 -rotate-12 text-xs font-mono font-bold text-stone-900 dark:text-white"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i}>
            {activeExam.namaSiswa} ({activeExam.kelasSiswa}) · {new Date(activeExam.startedAt).toLocaleDateString('id-ID')}
          </span>
        ))}
      </div>

      {/* Exam Top Bar (No back-to-materi or external links!) */}
      <header className="relative z-20 bg-stone-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-emerald-600">
        <div className="text-xs sm:text-sm font-bold truncate">
          <span className="text-emerald-400 font-pixel mr-2">UJIAN</span>
          <span>{activeExam.namaSiswa} ({activeExam.kelasSiswa})</span>
          <span className="hidden md:inline text-stone-400"> · {activeExam.mapelNama} Bab {activeExam.babNo}</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className={activeExam.violations.length > 0 ? 'text-amber-300 font-bold' : 'text-stone-300'}>
            Pelanggaran: {activeExam.violations.length}/{activeExam.batasPelanggaran}
          </span>
          {settings.timerAktif && (
            <span className={`inline-flex items-center gap-1 font-bold ${remainingSec < 120 ? 'text-red-400' : 'text-white'}`}>
              <Clock className="w-3.5 h-3.5" />
              {formatTime(remainingSec)}
            </span>
          )}
          <button
            type="button"
            onClick={() => setConfirmFinishOpen(true)}
            className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs cursor-pointer"
          >
            Selesai ({answeredCount}/{orderedQuestions.length})
          </button>
        </div>
      </header>

      {/* Main single-question card */}
      <div className="relative z-20 flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-5">
        {/* Question number indicator */}
        <div className="flex flex-wrap gap-1.5 justify-center" aria-label="Nomor soal">
          {orderedQuestions.map((q, idx) => {
            const isAns = Boolean(activeExam.answers[q.id]);
            const isCur = idx === activeExam.currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToIndex(idx)}
                className={`w-8 h-8 text-xs font-mono font-bold rounded border cursor-pointer transition-colors ${
                  isCur
                    ? 'bg-amber-400 text-stone-950 border-stone-950 ring-2 ring-amber-500'
                    : isAns
                    ? 'bg-emerald-600 text-white border-emerald-800'
                    : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-stone-400 dark:border-slate-600'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentQ && (
          <div className="board-panel p-5 sm:p-7 bg-white dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 font-semibold">
              <span>
                Soal {activeExam.currentIndex + 1} dari {orderedQuestions.length} · Tingkat: {currentQ.level}
              </span>
              <span>{APP_CONFIG.NAMA_BIMBEL}</span>
            </div>

            <p className="text-base sm:text-lg font-bold text-stone-900 dark:text-white leading-relaxed reading-prose">
              {currentQ.soal}
            </p>

            <div className="space-y-2.5">
              {currentOptOrder.map((origKey, i) => {
                const labelLetter = displayLetters[i];
                const selected = activeExam.answers[currentQ.id] === origKey;
                return (
                  <button
                    key={origKey}
                    type="button"
                    onClick={() => selectAnswer(currentQ.id, origKey)}
                    className={`w-full text-left p-3.5 sm:p-4 rounded border-2 flex items-start gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-stone-950 dark:text-white font-bold'
                        : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-stone-50 dark:hover:bg-slate-700/70'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded flex items-center justify-center text-xs font-mono font-bold shrink-0 border ${
                        selected
                          ? 'bg-emerald-700 text-white border-emerald-900'
                          : 'bg-stone-100 dark:bg-slate-900 text-stone-800 dark:text-slate-200 border-stone-400'
                      }`}
                    >
                      {labelLetter}
                    </span>
                    <span className="text-sm sm:text-base leading-snug pt-0.5">
                      {currentQ.pilihan[origKey]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-stone-200 dark:border-slate-800 gap-3">
              <button
                type="button"
                disabled={activeExam.currentIndex === 0}
                onClick={() => goToIndex(activeExam.currentIndex - 1)}
                className="btn-block btn-stone px-4 py-2 text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              {activeExam.currentIndex < orderedQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToIndex(activeExam.currentIndex + 1)}
                  className="btn-block btn-emerald px-5 py-2 text-sm"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmFinishOpen(true)}
                  className="btn-block btn-gold px-5 py-2 text-sm"
                >
                  <span>Kumpulkan Ujian</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirm Submit Modal */}
      {confirmFinishOpen && !activeExam.locked && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4">
          <div className="board-panel max-w-md w-full p-6 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-lg font-extrabold">Kumpulkan Jawaban Sekarang?</h2>
            <p className="text-sm text-stone-600 dark:text-slate-300">
              Kamu sudah menjawab <strong>{answeredCount}</strong> dari{' '}
              <strong>{orderedQuestions.length}</strong> soal.
              {answeredCount < orderedQuestions.length
                ? ` Masih ada ${orderedQuestions.length - answeredCount} soal yang belum dijawab.`
                : ' Semua soal sudah dijawab!'}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setConfirmFinishOpen(false)}
                className="btn-block btn-stone px-4 py-2 text-sm"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={() => finalizeExam(activeExam, 'selesai')}
                className="btn-block btn-emerald px-4 py-2 text-sm"
              >
                Ya, Kumpulkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paused / Locked Security Overlay */}
      {(activeExam.paused || activeExam.locked) && (
        <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-50 bg-stone-950/92 flex items-center justify-center p-4">
          <div className="board-panel max-w-md w-full p-6 bg-white dark:bg-slate-900 space-y-4 text-center">
            {activeExam.locked ? (
              <Lock className="w-12 h-12 text-red-600 mx-auto" />
            ) : (
              <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
            )}
            <h2 className="font-pixel text-lg font-bold text-stone-900 dark:text-white">
              {activeExam.locked ? 'UJIAN DIKUNCI' : 'UJIAN DIJEDA'}
            </h2>
            <p className="text-sm text-stone-700 dark:text-slate-200">
              {activeExam.pauseReason || 'Kamu keluar dari area ujian aman.'}
            </p>
            <p className="text-xs font-mono tabular-nums text-red-600 font-bold">
              Pelanggaran tercatat: {activeExam.violations.length} / {activeExam.batasPelanggaran}
            </p>

            {!activeExam.locked ? (
              <button
                type="button"
                onClick={handleResumeFromPause}
                className="btn-block btn-emerald w-full py-3 text-sm"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Kembali ke Layar Penuh &amp; Lanjutkan</span>
              </button>
            ) : (
              <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-slate-800 text-left">
                <p className="text-xs font-bold text-stone-700 dark:text-slate-300">
                  Panggil Guru / Orang Tua untuk membuka kunci ujian:
                </p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan PIN Guru"
                  className="w-full px-3 py-2 text-sm rounded border border-stone-400 dark:border-slate-600 bg-white dark:bg-slate-800"
                />
                {pinError && <p className="text-xs text-red-600 font-bold">{pinError}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleGuruAction('lanjut')}
                    className="btn-block btn-gold py-2 text-xs"
                  >
                    Buka Kunci (+2 Kesempatan)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuruAction('kumpulkan')}
                    className="btn-block btn-danger py-2 text-xs"
                  >
                    Kumpulkan Otomatis
                  </button>
                </div>
              </div>
            )}

            {/* Quick teacher stop option even when merely paused */}
            {!activeExam.locked && (
              <details className="text-left text-xs text-stone-500 dark:text-slate-400 pt-2">
                <summary className="cursor-pointer font-semibold">Opsi Guru (Hentikan Ujian)</summary>
                <div className="mt-2 flex gap-2">
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="PIN Guru"
                    className="flex-1 px-2 py-1.5 rounded border border-stone-400 bg-white dark:bg-slate-800 text-stone-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleGuruAction('batalkan')}
                    className="px-3 py-1.5 rounded bg-red-600 text-white font-bold cursor-pointer"
                  >
                    Hentikan
                  </button>
                </div>
                {pinError && <p className="text-red-600 mt-1">{pinError}</p>}
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
