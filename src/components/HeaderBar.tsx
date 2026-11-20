import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ChevronDown,
  Globe,
  HardDrive,
  LogOut,
  RefreshCw,
  Server,
  Zap,
} from 'lucide-react';
import useStore from '../store/useStore';
import { HardwareAccelerator, PinchStoreState } from '../types/pinch';

const ACCEL_BADGE_LIST: HardwareAccelerator[] = ['CPU', 'NVENC', 'QSV', 'AMF', 'VAAPI'];

const HeaderBar: React.FC = () => {
  const user = useStore((state: PinchStoreState) => state.user);
  const logoutUser = useStore((state: PinchStoreState) => state.logoutUser);
  const executionMode = useStore((state: PinchStoreState) => state.executionMode);
  const setExecutionMode = useStore((state: PinchStoreState) => state.setExecutionMode);
  const apiUrl = useStore((state: PinchStoreState) => state.apiUrl);
  const setApiUrl = useStore((state: PinchStoreState) => state.setApiUrl);
  const backendOnline = useStore((state: PinchStoreState) => state.backendOnline);
  const checkingBackend = useStore((state: PinchStoreState) => state.checkingBackend);
  const systemCapabilities = useStore((state: PinchStoreState) => state.systemCapabilities);
  const fetchSystemCapabilities = useStore(
    (state: PinchStoreState) => state.fetchSystemCapabilities,
  );

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(apiUrl);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSystemCapabilities();
  }, [fetchSystemCapabilities]);

  useEffect(() => {
    setDraftUrl(apiUrl);
  }, [apiUrl]);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [popoverOpen]);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUrl.trim();
    if (trimmed) {
      setApiUrl(trimmed);
    }
  };

  const renderNodePillContent = () => {
    if (executionMode === 'web') {
      return (
        <>
          <span className="w-1.5 h-1.5 bg-[#D4FF3F] shrink-0" />
          <span className="truncate text-[#F4EFE6]">WEB MODE · CLIENT ENGINE</span>
        </>
      );
    }

    if (backendOnline && systemCapabilities) {
      const hasNvenc = systemCapabilities.detectedAccelerators?.includes('NVENC');
      return (
        <>
          <span className="w-1.5 h-1.5 bg-[#D4FF3F] shrink-0" />
          <span className="truncate text-[#F4EFE6] tabular-nums">
            ENGINE ONLINE · {systemCapabilities.availableCpuCores} CORES
            {hasNvenc ? ' · NVENC GPU' : ''}
          </span>
        </>
      );
    }

    return (
      <>
        <span className="w-1.5 h-1.5 bg-[#E3B341] shrink-0" />
        <span className="truncate text-[#E3B341]">ENGINE OFFLINE · CHECK URL OR WEB MODE</span>
      </>
    );
  };

  const detectedSet = new Set(systemCapabilities?.detectedAccelerators || []);

  return (
    <header className="sticky top-0 z-30 w-full min-h-[52px] bg-[#0E0D0C]/95 border-b border-[#2B2724] select-none">
      <div className="max-w-7xl mx-auto px-4 md:px-6 min-h-[52px] py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand Mark + Node Status Pill */}
        <div className="flex items-center gap-3 flex-wrap relative" ref={popoverRef}>
          <div className="flex items-center gap-2.5 pr-1">
            <span className="w-2.5 h-2.5 bg-[#FF4D1C] shrink-0" />
            <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F4EFE6]">
              PINCH
            </span>
          </div>

          <button
            type="button"
            data-testid="node-status-pill"
            onClick={() => setPopoverOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-[2px] bg-[#171513] border border-[#2B2724] hover:border-[#5E5850] px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#F4EFE6] transition-colors max-w-full"
          >
            {renderNodePillContent()}
            <ChevronDown
              size={12}
              className={`text-[#9C9488] transition-transform shrink-0 ${popoverOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {popoverOpen && (
            <div className="absolute left-0 top-full mt-2 w-[340px] sm:w-[390px] z-50 rounded-[2px] bg-[#171513] border border-[#2B2724] shadow-[0_18px_48px_rgba(0,0,0,0.85)] p-4">
              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#2B2724]">
                <div className="flex items-center gap-2">
                  <Server size={13} className="text-[#FF4D1C]" />
                  <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#F4EFE6]">
                    Node Telemetry Inspector
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-[2px] border ${
                    backendOnline
                      ? 'bg-[#090807] border-[#D4FF3F]/40 text-[#D4FF3F]'
                      : 'bg-[#090807] border-[#E3B341]/40 text-[#E3B341]'
                  }`}
                >
                  {checkingBackend ? 'PROBING...' : backendOnline ? 'CONNECTED' : 'UNREACHABLE'}
                </span>
              </div>

              <form onSubmit={handleConnect} className="space-y-2 mb-4">
                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#9C9488]">
                  Backend API URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="http://localhost:8080"
                    className="flex-1 bg-[#090807] border border-[#2B2724] focus:border-[#FF4D1C] rounded-[2px] px-2.5 py-1.5 text-xs font-mono text-[#F4EFE6] outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-[2px] bg-[#FF4D1C] hover:bg-[#FF6236] text-[#0E0D0C] text-[11px] font-mono font-bold uppercase tracking-wider transition-colors"
                  >
                    Connect
                  </button>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => fetchSystemCapabilities()}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#9C9488] hover:text-[#FF4D1C] transition-colors"
                  >
                    <RefreshCw size={11} className={checkingBackend ? 'animate-spin' : ''} />
                    <span>Refresh Probe</span>
                  </button>
                </div>
              </form>

              {backendOnline && systemCapabilities ? (
                <div className="border-t border-[#2B2724] pt-3 space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded-[2px] bg-[#090807] border border-[#2B2724]">
                      <p className="text-[9px] font-mono uppercase text-[#5E5850]">CPU Cores</p>
                      <p className="text-sm font-mono tabular-nums font-bold text-[#F4EFE6]">
                        {systemCapabilities.availableCpuCores}
                      </p>
                    </div>
                    <div className="p-2 rounded-[2px] bg-[#090807] border border-[#2B2724]">
                      <p className="text-[9px] font-mono uppercase text-[#5E5850]">JVM Heap</p>
                      <p className="text-sm font-mono tabular-nums font-bold text-[#F4EFE6]">
                        {systemCapabilities.maxJvmMemoryMb} MB
                      </p>
                    </div>
                    <div className="p-2 rounded-[2px] bg-[#090807] border border-[#2B2724]">
                      <p className="text-[9px] font-mono uppercase text-[#5E5850]">Jobs</p>
                      <p className="text-sm font-mono tabular-nums font-bold text-[#D4FF3F]">
                        {systemCapabilities.activeJobs}/{systemCapabilities.maxConcurrentJobs}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-[2px] border bg-[#090807] ${
                        systemCapabilities.ffmpegAvailable
                          ? 'border-[#D4FF3F]/40 text-[#D4FF3F]'
                          : 'border-[#E11D48]/50 text-[#E11D48]'
                      }`}
                    >
                      <Activity size={10} />
                      FFmpeg {systemCapabilities.ffmpegAvailable ? 'Ready' : 'Missing'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-[2px] border bg-[#090807] ${
                        systemCapabilities.ffprobeAvailable
                          ? 'border-[#D4FF3F]/40 text-[#D4FF3F]'
                          : 'border-[#E11D48]/50 text-[#E11D48]'
                      }`}
                    >
                      <HardDrive size={10} />
                      FFprobe {systemCapabilities.ffprobeAvailable ? 'Ready' : 'Missing'}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#9C9488] mb-1.5">
                      Detected GPU / Hardware Accelerators
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ACCEL_BADGE_LIST.map((accel) => {
                        const available = detectedSet.has(accel);
                        return (
                          <span
                            key={accel}
                            className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-[2px] border bg-[#090807] ${
                              available
                                ? 'border-[#D4FF3F]/50 text-[#D4FF3F]'
                                : 'border-[#2B2724] text-[#5E5850]'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 ${
                                available ? 'bg-[#D4FF3F]' : 'bg-[#5E5850]'
                              }`}
                            />
                            {accel}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-t border-[#2B2724] pt-3 text-[11px] font-mono text-[#9C9488] leading-relaxed">
                  Java Engine API is currently offline at{' '}
                  <span className="text-[#F4EFE6]">{apiUrl}</span>. Start the Spring Boot backend or
                  switch to <span className="text-[#D4FF3F]">Browser Web Mode</span>.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Execution Mode Segmented Rocker + User Pill */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-[#090807] border border-[#2B2724] p-0.5 rounded-[2px] flex items-center">
            <button
              type="button"
              data-testid="mode-toggle-api"
              onClick={() => setExecutionMode('api')}
              className={`relative flex items-center gap-1.5 px-3 py-1 rounded-[2px] text-[11px] font-mono transition-colors ${
                executionMode === 'api'
                  ? 'text-[#0E0D0C] font-semibold'
                  : 'text-[#9C9488] hover:text-[#F4EFE6]'
              }`}
            >
              {executionMode === 'api' && (
                <motion.span
                  layoutId="exec-mode-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-[#FF4D1C] rounded-[2px]"
                />
              )}
              <Zap size={12} className="relative z-10 shrink-0" />
              <span className="relative z-10">Java Engine API</span>
            </button>

            <button
              type="button"
              data-testid="mode-toggle-web"
              onClick={() => setExecutionMode('web')}
              className={`relative flex items-center gap-1.5 px-3 py-1 rounded-[2px] text-[11px] font-mono transition-colors ${
                executionMode === 'web'
                  ? 'text-[#0E0D0C] font-semibold'
                  : 'text-[#9C9488] hover:text-[#F4EFE6]'
              }`}
            >
              {executionMode === 'web' && (
                <motion.span
                  layoutId="exec-mode-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-[#D4FF3F] rounded-[2px]"
                />
              )}
              <Globe size={12} className="relative z-10 shrink-0" />
              <span className="relative z-10">Browser Web Mode</span>
            </button>
          </div>

          {user && (
            <div className="flex items-center gap-2 bg-[#171513] border border-[#2B2724] rounded-[2px] pl-2 pr-2 py-1">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-5 h-5 rounded-[2px] border border-[#2B2724] object-cover"
                />
              ) : (
                <div className="w-5 h-5 rounded-[2px] bg-[#090807] border border-[#2B2724] flex items-center justify-center text-[10px] font-mono font-bold text-[#FF4D1C]">
                  {user.name?.charAt(0)?.toUpperCase() || 'G'}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#F4EFE6] font-mono max-w-[120px] truncate">
                  {user.name}
                </span>
                {user.isGuest && (
                  <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-[#090807] text-[#D4FF3F] border border-[#2B2724]">
                    Showcase
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={logoutUser}
                data-testid="logout-btn"
                className="text-[#9C9488] hover:text-[#E11D48] transition-colors p-0.5 ml-0.5"
                title="Logout session"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default HeaderBar;
