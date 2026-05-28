import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, ArrowRight, RefreshCw, Link2, KeyRound, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface OTPConnectModalProps {
  onClose: () => void;
}

type Tab = 'generate' | 'join';

export function OTPConnectModal({ onClose }: OTPConnectModalProps) {
  const { generateOTP, joinWithOTP, activeOTP, clearOTP } = useApp();
  const [tab, setTab] = useState<Tab>('generate');

  // --- Generate tab state ---
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- Join tab state ---
  const [inputs, setInputs] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [joinStatus, setJoinStatus] = useState<'idle' | 'loading' | 'not_found' | 'expired'>('idle');

  const startCountdown = useCallback((expiresAt: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        clearInterval(timerRef.current!);
        setCode('');
      }
    };
    tick();
    timerRef.current = setInterval(tick, 1000);
  }, []);

  // Restore active OTP on mount if one already exists
  useEffect(() => {
    if (activeOTP) {
      setCode(activeOTP.code);
      startCountdown(activeOTP.expiresAt);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const handleGenerate = async () => {
    const newCode = await generateOTP();
    setCode(newCode);
    setCopied(false);
    const expiresAt = Date.now() + 5 * 60 * 1000;
    startCountdown(expiresAt);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleRevoke = () => {
    clearOTP();
    setCode('');
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(0);
  };

  // OTP digit inputs
  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...inputs];
    next[index] = value.slice(-1);
    setInputs(next);
    setJoinStatus('idle');
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !inputs[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setInputs(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleJoin = async () => {
    const fullCode = inputs.join('');
    if (fullCode.length < 6) return;
    setJoinStatus('loading');
    await new Promise(r => setTimeout(r, 800)); // brief loading
    const result = await joinWithOTP(fullCode);
    if (result === 'joined') {
      onClose();
    } else {
      setJoinStatus(result);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressPct = secondsLeft / 300; // 300 = 5 min

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-slate-900 dark:text-white text-lg" style={{ fontWeight: 700 }}>
                Connect Securely
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            Share a one-time code to connect with anyone, privately.
          </p>
        </div>

        {/* Tabs */}
        <div className="px-6 mb-5">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-2xl p-1">
            {(['generate', 'join'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setJoinStatus('idle'); }}
                className={`flex-1 py-2 rounded-xl text-sm transition-all duration-200 ${tab === t
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                style={{ fontWeight: tab === t ? 600 : 500 }}
              >
                {t === 'generate' ? '🔑 Generate Code' : '🚀 Join with Code'}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {tab === 'generate' ? (
            <motion.div
              key="generate"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
              className="px-6 pb-6"
            >
              {!code ? (
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-8 h-8 text-purple-500" />
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">
                    Generate a 6-digit code and share it. The other person enters it in <strong>Join with Code</strong> to start chatting.
                  </p>
                  <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 mb-4">
                    <p className="text-amber-700 dark:text-amber-400 text-xs text-center">
                      💡 <strong>Demo tip:</strong> Open this app in two browser tabs. Generate in Tab A, join in Tab B.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGenerate}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25"
                    style={{ fontWeight: 600 }}
                  >
                    <KeyRound className="w-4 h-4" />
                    Generate Code
                  </motion.button>
                </div>
              ) : (
                <div>
                  {/* Code display */}
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/40 dark:to-blue-950/40 border border-purple-200/60 dark:border-purple-700/40 rounded-2xl p-5 mb-4">
                    <p className="text-xs text-purple-600 dark:text-purple-400 mb-2 text-center" style={{ fontWeight: 600 }}>
                      YOUR ONE-TIME CODE
                    </p>
                    <div className="flex justify-center gap-2 mb-4">
                      {code.split('').map((digit, i) => (
                        <div
                          key={i}
                          className="w-10 h-12 rounded-xl bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-700 flex items-center justify-center text-slate-900 dark:text-white text-xl shadow-sm"
                          style={{ fontWeight: 700, fontFamily: 'monospace' }}
                        >
                          {digit}
                        </div>
                      ))}
                    </div>

                    {/* Timer bar */}
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                      <div className="flex-1 h-1.5 bg-purple-200 dark:bg-purple-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background: secondsLeft > 60
                              ? 'linear-gradient(to right, #9333ea, #3b82f6)'
                              : 'linear-gradient(to right, #ef4444, #f97316)',
                            width: `${progressPct * 100}%`,
                            transition: 'width 1s linear, background 0.5s'
                          }}
                        />
                      </div>
                      <span className={`text-xs tabular-nums flex-shrink-0 ${secondsLeft < 60 ? 'text-red-500' : 'text-purple-600 dark:text-purple-400'}`} style={{ fontWeight: 600 }}>
                        {formatTime(secondsLeft)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopy}
                      className={`flex-1 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 transition-all border ${copied
                        ? 'bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-700 text-green-600 dark:text-green-400'
                        : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      style={{ fontWeight: 600 }}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied!' : 'Copy Code'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleGenerate}
                      title="Regenerate"
                      className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleRevoke}
                      title="Revoke"
                      className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950/50 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                  <p className="text-center text-xs text-slate-400 mt-3">
                    Share this code with anyone — it works <span style={{ fontWeight: 600 }}>once only</span>.
                  </p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="px-6 pb-6"
            >
              <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-5">
                Enter the 6-digit code shared with you to open a private chat.
              </p>

              {/* 6-digit input */}
              <div className="flex justify-center gap-2 mb-4" onPaste={handlePaste}>
                {inputs.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(i, e.target.value)}
                    onKeyDown={e => handleDigitKeyDown(i, e)}
                    className={`w-10 h-12 rounded-xl border-2 text-center text-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none transition-all ${joinStatus === 'not_found' || joinStatus === 'expired'
                      ? 'border-red-400'
                      : digit
                        ? 'border-purple-400'
                        : 'border-slate-200 dark:border-slate-700 focus:border-purple-400'
                      }`}
                    style={{ fontWeight: 700, fontFamily: 'monospace' }}
                  />
                ))}
              </div>

              {/* Error states */}
              <AnimatePresence>
                {(joinStatus === 'not_found' || joinStatus === 'expired') && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-sm text-red-500 mb-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl py-2"
                  >
                    {joinStatus === 'expired' ? '⏰ This code has expired. Ask for a new one.' : '❌ Code not found. Check and try again.'}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleJoin}
                disabled={inputs.join('').length < 6 || joinStatus === 'loading'}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                style={{ fontWeight: 600 }}
              >
                {joinStatus === 'loading' ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Connect
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
