import React, { useEffect, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Activity, Cpu, LogOut, X } from 'lucide-react';
import Block from './Block';
import useStore from '../store/useStore';
import { PinchStoreState } from '../types/pinch';

const formatFileSize = (bytes: number) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const ViseHeader = memo(() => {
  const file = useStore((state: PinchStoreState) => state.file);
  const files = useStore((state: PinchStoreState) => state.files);
  const settings = useStore((state: PinchStoreState) => state.settings);
  const executionMode = useStore((state: PinchStoreState) => state.executionMode);
  const user = useStore((state: PinchStoreState) => state.user);
  const logoutUser = useStore((state: PinchStoreState) => state.logoutUser);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const executionBadge =
    executionMode === 'web'
      ? 'WEB MODE'
      : `${settings.profile} // ${settings.accelerator}`;

  const targetLabel =
    files.length > 1 ? `${files.length} FILES PARALLEL BATCH` : file?.name || 'UNKNOWN_STREAM';

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8 bg-[#171513] border-b border-[#2B2724]">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="p-2 rounded-[2px] bg-[#090807] border border-[#2B2724] shrink-0">
          <Cpu size={18} className="text-[#FF4D1C]" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#9C9488]">
              Process Node
            </h2>
            <span
              className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-[2px] border ${
                executionMode === 'web'
                  ? 'bg-[#D4FF3F]/10 border-[#D4FF3F]/40 text-[#D4FF3F]'
                  : 'bg-[#FF4D1C]/10 border-[#FF4D1C]/50 text-[#FF4D1C]'
              }`}
            >
              {executionBadge}
            </span>
          </div>
          <p className="text-xs font-mono text-[#F4EFE6] max-w-[260px] sm:max-w-[380px] truncate">
            {targetLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 md:gap-10">
        <div className="text-right">
          <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#9C9488] mb-0.5">
            Time Elapsed
          </h2>
          <p className="text-lg md:text-xl font-mono tabular-nums text-[#F4EFE6]">
            {elapsedTime}s <span className="text-[10px] text-[#5E5850]">/ 08s</span>
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#9C9488] mb-0.5">
            Target Reduction
          </h2>
          <p className="text-lg md:text-xl font-mono tabular-nums text-[#D4FF3F]">~70%</p>
        </div>
        {user && (
          <div className="flex items-center gap-2 bg-[#090807] border border-[#2B2724] rounded-[2px] px-2.5 py-1.5">
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name}
                className="w-5 h-5 rounded-[2px] border border-[#2B2724] object-cover"
              />
            )}
            <span className="text-[11px] font-mono text-[#F4EFE6] hidden md:inline max-w-[100px] truncate">
              {user.name}
            </span>
            <button
              type="button"
              onClick={logoutUser}
              className="text-[#9C9488] hover:text-[#E11D48] transition-colors p-0.5"
              title="Logout session"
            >
              <LogOut size={12} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
});

const ViseWalls = memo(() => {
  const progress = useStore((state: PinchStoreState) => state.compressionProgress);
  return (
    <>
      <motion.div
        className="absolute left-0 h-full w-14 md:w-28 bg-[#171513] border-r-2 border-[#FF4D1C] flex items-center justify-end pr-2 pointer-events-none z-10"
        initial={{ x: '-100%' }}
        animate={{ x: `${(progress / 100) * 35}%` }}
        transition={{ type: 'spring', damping: 26, stiffness: 130 }}
      >
        <div className="flex flex-col items-end gap-3 opacity-60">
          <span className="w-3 h-px bg-[#5E5850]" />
          <span className="w-5 h-px bg-[#FF4D1C]" />
          <div className="h-32 w-[2px] bg-[#FF4D1C] rounded-[1px]" />
          <span className="w-5 h-px bg-[#FF4D1C]" />
          <span className="w-3 h-px bg-[#5E5850]" />
        </div>
      </motion.div>

      <motion.div
        className="absolute right-0 h-full w-14 md:w-28 bg-[#171513] border-l-2 border-[#FF4D1C] flex items-center justify-start pl-2 pointer-events-none z-10"
        initial={{ x: '100%' }}
        animate={{ x: `-${(progress / 100) * 35}%` }}
        transition={{ type: 'spring', damping: 26, stiffness: 130 }}
      >
        <div className="flex flex-col items-start gap-3 opacity-60">
          <span className="w-3 h-px bg-[#5E5850]" />
          <span className="w-5 h-px bg-[#FF4D1C]" />
          <div className="h-32 w-[2px] bg-[#FF4D1C] rounded-[1px]" />
          <span className="w-5 h-px bg-[#FF4D1C]" />
          <span className="w-3 h-px bg-[#5E5850]" />
        </div>
      </motion.div>
    </>
  );
});

const ViseOverlay = memo(() => {
  const compressedSize = useStore((state: PinchStoreState) => state.compressedSize);
  const files = useStore((state: PinchStoreState) => state.files);
  const fileType = useStore((state: PinchStoreState) => state.file?.type);
  const fileName = useStore((state: PinchStoreState) => state.file?.name || '');
  const isVideo =
    fileType?.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi|m4v|wmv|flv)$/i.test(fileName);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
      <div className="relative text-center px-6 py-4 bg-[#0E0D0C]/75 border border-[#2B2724] rounded-[2px]">
        <motion.div
          className="text-4xl md:text-6xl font-mono tabular-nums font-bold tracking-tight text-[#F4EFE6]"
          animate={{ opacity: [0.92, 1, 0.92] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
        >
          {formatFileSize(compressedSize)}
        </motion.div>
        <div className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#FF4D1C] mt-2">
          {files.length > 1
            ? 'Parallel Bulk Squeezing...'
            : isVideo
              ? 'Pinching Pixels...'
              : 'Squeezing Sound...'}
        </div>
      </div>
    </div>
  );
});

const ViseFooter = memo(() => {
  const progress = useStore((state: PinchStoreState) => state.compressionProgress);
  const cancelCompression = useStore((state: PinchStoreState) => state.cancelCompression);

  return (
    <footer className="relative z-20 p-5 md:p-7 bg-[#171513] border-t border-[#2B2724]">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-end mb-3">
          <div className="flex items-center gap-2.5">
            <Activity className="text-[#FF4D1C] animate-pulse" size={14} />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9C9488]">
              {progress < 30
                ? 'Initializing Clamps...'
                : progress < 70
                  ? 'Structural Squeeze...'
                  : 'Finalizing Bit-Pinch...'}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-[#D4FF3F]">
            {progress.toFixed(2)}%
          </span>
        </div>

        {/* Cinema Ruler Progress Strip */}
        <div className="relative h-2 w-full bg-[#2B2724] rounded-[1px] overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-full bg-[#FF4D1C]"
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'linear', duration: 0.1 }}
          />
        </div>

        <div className="mt-5 md:mt-6 flex justify-center">
          <button
            type="button"
            data-testid="abort-compression-btn"
            onClick={cancelCompression}
            className="group flex items-center gap-2 px-5 py-2 rounded-[2px] bg-[#090807] border border-[#2B2724] hover:border-[#E11D48] transition-colors"
          >
            <X size={12} className="text-[#9C9488] group-hover:text-[#E11D48]" />
            <span className="text-[10px] font-mono uppercase font-bold tracking-[0.18em] text-[#9C9488] group-hover:text-[#E11D48]">
              Abort Compression
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
});

const Vise: React.FC = () => {
  return (
    <div className="fixed inset-0 z-40 bg-[#0E0D0C] flex flex-col overflow-hidden font-sans">
      <ViseHeader />

      <main className="relative flex-grow flex items-center justify-center overflow-hidden">
        <ViseWalls />

        <div className="w-full h-full">
          <Canvas dpr={[1, 2]}>
            <Block />
          </Canvas>
        </div>

        <ViseOverlay />
      </main>

      <ViseFooter />
    </div>
  );
};

export default Vise;
