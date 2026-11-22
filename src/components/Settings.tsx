import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Gauge, RefreshCw, Settings2, Sliders } from 'lucide-react';
import useStore from '../store/useStore';
import {
  AudioFormat,
  ComputeProfile,
  HardwareAccelerator,
  PinchStoreState,
} from '../types/pinch';
import Tooltip from './ui/tooltip';

const PROFILES: { id: ComputeProfile; label: string; desc: string }[] = [
  { id: 'ECO', label: 'ECO', desc: '1-2 vCPU / Low RAM' },
  { id: 'BALANCED', label: 'BALANCED', desc: 'Dynamic Core Split' },
  { id: 'TURBO', label: 'TURBO', desc: 'Max Throughput' },
];

const ACCELERATORS: HardwareAccelerator[] = [
  'AUTO',
  'CPU',
  'NVENC',
  'QSV',
  'AMF',
  'VIDEOTOOLBOX',
  'VAAPI',
];

const RESOLUTION_OPTIONS: { label: string; value: number }[] = [
  { label: '1080p (1920px)', value: 1920 },
  { label: '720p (1280px)', value: 1280 },
  { label: 'Original 4K/8K (0)', value: 0 },
];

const AUDIO_BITRATES = [64, 96, 128, 192, 256, 320];

const AUDIO_FORMATS: { id: AudioFormat; label: string }[] = [
  { id: 'mp3', label: 'MP3' },
  { id: 'aac', label: 'AAC (.m4a)' },
  { id: 'opus', label: 'OPUS (.opus)' },
];

const CRF_TICKS = Array.from({ length: 18 }, (_, i) => 18 + i);

const isVideoFile = (file: File) =>
  file.type.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi|m4v|wmv|flv)$/i.test(file.name);

const isAudioFile = (file: File) =>
  file.type.startsWith('audio/') || /\.(mp3|wav|flac|ogg|opus|aac|m4a|wma)$/i.test(file.name);

const getCrfTierLabel = (crf: number) => {
  if (crf <= 22) return 'Archival';
  if (crf <= 28) return 'Balanced';
  return 'Max Squeeze';
};

const Settings: React.FC = () => {
  const settings = useStore((state: PinchStoreState) => state.settings);
  const updateSettings = useStore((state: PinchStoreState) => state.updateSettings);
  const resetSettings = useStore((state: PinchStoreState) => state.resetSettings);
  const files = useStore((state: PinchStoreState) => state.files);
  const executionMode = useStore((state: PinchStoreState) => state.executionMode);
  const systemCapabilities = useStore((state: PinchStoreState) => state.systemCapabilities);

  const detectedVideo = files.some(isVideoFile);
  const detectedAudio = files.some(isAudioFile);
  const hasVideo = detectedVideo || (!detectedAudio && files.length > 0);
  const hasAudio = detectedAudio;
  const isBulk = files.length > 1;

  const detectedAccelerators = new Set(systemCapabilities?.detectedAccelerators || []);

  const pipelineSubtitle = isBulk
    ? `Bulk Parallel Matrix (${files.length} Files)`
    : hasVideo && hasAudio
      ? 'Hybrid Media Pipeline'
      : hasVideo
        ? 'Video Transcode Pipeline'
        : 'Audio Transcode Pipeline';

  return (
    <div className="space-y-6">
      {/* Editorial Calibration Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#2B2724] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-[2px] bg-[#090807] border border-[#2B2724]">
            <Sliders size={15} className="text-[#FF4D1C]" />
          </div>
          <div>
            <h2 className="font-display text-2xl leading-none text-[#F4EFE6]">
              Engine Calibration
            </h2>
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488] mt-1">
              {pipelineSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#9C9488] hover:text-[#F4EFE6] transition-colors px-2.5 py-1.5 rounded-[2px] bg-[#090807] border border-[#2B2724] hover:border-[#5E5850]"
        >
          <RefreshCw size={10} />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Compute Resource Profile */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488] flex items-center gap-1.5">
            <Gauge size={12} className="text-[#FF4D1C]" />
            Compute Resource Profile
          </span>
          <span className="text-[10px] font-mono text-[#5E5850]">Thread &amp; Memory Cap</span>
        </div>

        <div className="bg-[#090807] border border-[#2B2724] p-1 rounded-[2px] grid grid-cols-3 gap-1">
          {PROFILES.map((profile) => {
            const active = settings.profile === profile.id;
            const isTurbo = profile.id === 'TURBO';
            return (
              <button
                key={profile.id}
                type="button"
                data-testid={`profile-${profile.id}`}
                onClick={() => updateSettings({ profile: profile.id })}
                className="relative text-left px-3 py-2.5 rounded-[2px] transition-colors focus:outline-none"
              >
                {active && (
                  <motion.div
                    layoutId="profile-active-plate"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-[2px] ${
                      isTurbo ? 'bg-[#E3B341]' : 'bg-[#F4EFE6]'
                    }`}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between mb-0.5">
                  <span
                    className={`text-xs font-mono font-bold tracking-wider ${
                      active ? 'text-[#0E0D0C]' : 'text-[#F4EFE6]'
                    }`}
                  >
                    {profile.label}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-[1px] ${
                      active
                        ? 'bg-[#0E0D0C]'
                        : isTurbo
                          ? 'bg-[#E3B341]/50'
                          : 'bg-[#2B2724]'
                    }`}
                  />
                </div>
                <p
                  className={`relative z-10 text-[10px] font-mono truncate ${
                    active ? 'text-[#0E0D0C]/80' : 'text-[#9C9488]'
                  }`}
                >
                  {profile.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hardware Accelerator (API + Video) */}
      {hasVideo && executionMode === 'api' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488] flex items-center gap-1.5">
              <Cpu size={12} className="text-[#D4FF3F]" />
              Hardware Accelerator
            </span>
            <span className="text-[10px] font-mono text-[#D4FF3F] flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-[1px] bg-[#D4FF3F]" />
              Detected on Host
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ACCELERATORS.map((accel) => {
              const active = settings.accelerator === accel;
              const isDetected = detectedAccelerators.has(accel);
              return (
                <button
                  key={accel}
                  type="button"
                  data-testid={`accel-${accel}`}
                  onClick={() => updateSettings({ accelerator: accel })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-[11px] font-mono border transition-colors ${
                    active
                      ? 'bg-[#FF4D1C]/10 border-[#FF4D1C] text-[#FF4D1C] font-semibold'
                      : 'bg-[#090807] border-[#2B2724] text-[#9C9488] hover:text-[#F4EFE6] hover:border-[#5E5850]'
                  }`}
                >
                  {isDetected && (
                    <span className="w-1.5 h-1.5 rounded-[1px] bg-[#D4FF3F]" />
                  )}
                  <span>{accel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Smart Content-Aware Optimizer Toggle */}
      <div className="p-3.5 rounded-[2px] bg-[#090807] border border-[#2B2724] flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-[1px] bg-[#FF4D1C]" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#F4EFE6]">
              Smart Content-Aware Optimizer
            </span>
          </div>
          <p className="text-[11px] text-[#9C9488] leading-snug">
            Zero-decode I/P-frame motion search pruning, stream-copy &amp; VBV anti-inflation guard
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.smartOptimize}
          data-testid="smart-optimize-toggle"
          onClick={() => updateSettings({ smartOptimize: !settings.smartOptimize })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-[2px] border p-0.5 transition-colors duration-150 ${
            settings.smartOptimize
              ? 'bg-[#FF4D1C] border-[#FF4D1C]'
              : 'bg-[#2B2724] border-[#5E5850]'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-[1px] bg-[#F4EFE6] transition-transform duration-150 ${
              settings.smartOptimize ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Video Quality (CRF Caliper) & Resolution */}
      {hasVideo && (
        <div className="space-y-4 pt-4 border-t border-[#2B2724]">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Tooltip text="Constant Rate Factor: Lower values preserve more detail; higher values squeeze harder.">
                <label
                  htmlFor="crf-slider"
                  className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488] flex items-center gap-1.5 cursor-help"
                >
                  <Settings2 size={12} className="text-[#FF4D1C]" />
                  Video Quality (CRF)
                </label>
              </Tooltip>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-[#FF4D1C]/10 border border-[#FF4D1C]/60 text-[11px] font-mono tabular-nums font-semibold text-[#FF4D1C]">
                CRF {settings.crf} • {getCrfTierLabel(settings.crf)}
              </span>
            </div>

            <input
              id="crf-slider"
              data-testid="crf-slider"
              type="range"
              min={18}
              max={35}
              step={1}
              value={settings.crf}
              onChange={(e) => updateSettings({ crf: Number(e.target.value) })}
            />

            {/* 18 Hairline Ruler Tick Marks (18..35) */}
            <div className="flex items-end justify-between px-1 h-3.5" aria-hidden="true">
              {CRF_TICKS.map((tick) => {
                const isActive = tick === settings.crf;
                const isLandmark = tick === 18 || tick === 26 || tick === 35;
                return (
                  <div key={tick} className="flex flex-col items-center">
                    <span
                      className={`w-px transition-colors ${
                        isActive
                          ? 'h-3.5 w-[2px] bg-[#FF4D1C]'
                          : isLandmark
                            ? 'h-2.5 bg-[#5E5850]'
                            : 'h-1.5 bg-[#5E5850]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between text-[10px] font-mono tabular-nums text-[#5E5850]">
              <span>18 (Archival)</span>
              <span>26 (Balanced)</span>
              <span>35 (Max Squeeze)</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488]">
              Resolution Cap
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#2B2724] gap-px border border-[#2B2724] rounded-[2px] overflow-hidden">
              {RESOLUTION_OPTIONS.map((res) => {
                const active = settings.maxWidth === res.value;
                return (
                  <button
                    key={res.value}
                    type="button"
                    data-testid={`resolution-${res.value}`}
                    onClick={() => updateSettings({ maxWidth: res.value })}
                    className={`px-3 py-2 text-[11px] font-mono tabular-nums transition-colors ${
                      active
                        ? 'bg-[#FF4D1C]/15 text-[#FF4D1C] font-semibold'
                        : 'bg-[#090807] text-[#9C9488] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {res.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Audio Target Bitrate & Codec */}
      {hasAudio && (
        <div className="space-y-4 pt-4 border-t border-[#2B2724]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488]">
                Audio Target Bitrate
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#FF4D1C]">
                {settings.bitrate} kbps
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 bg-[#2B2724] gap-px border border-[#2B2724] rounded-[2px] overflow-hidden">
              {AUDIO_BITRATES.map((val) => {
                const active = settings.bitrate === val;
                return (
                  <button
                    key={val}
                    type="button"
                    data-testid={`bitrate-${val}`}
                    onClick={() => updateSettings({ bitrate: val })}
                    className={`py-2 px-2 text-xs font-mono tabular-nums transition-colors ${
                      active
                        ? 'bg-[#FF4D1C]/15 text-[#FF4D1C] font-semibold'
                        : 'bg-[#090807] text-[#9C9488] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {val}k
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#9C9488]">
              Target Audio Codec
            </span>
            <div className="grid grid-cols-3 bg-[#2B2724] gap-px border border-[#2B2724] rounded-[2px] overflow-hidden">
              {AUDIO_FORMATS.map((fmt) => {
                const active = settings.audioFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    data-testid={`format-${fmt.id}`}
                    onClick={() => updateSettings({ audioFormat: fmt.id })}
                    className={`py-2 px-3 text-xs font-mono transition-colors ${
                      active
                        ? 'bg-[#FF4D1C]/15 text-[#FF4D1C] font-semibold'
                        : 'bg-[#090807] text-[#9C9488] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
