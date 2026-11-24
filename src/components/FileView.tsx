import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Cpu,
  FileArchive,
  Globe,
  Info,
  Layers,
  Music,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Video,
  Zap,
} from 'lucide-react';
import useStore from '../store/useStore';
import { MotionComplexity, PinchStoreState } from '../types/pinch';
import Settings from './Settings';
import Card from './ui/card';

const formatBytes = (bytes: number) => {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const isVideoFile = (file: File) =>
  file.type.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi|m4v|wmv|flv)$/i.test(file.name);

const getMotionBadgeClasses = (complexity: MotionComplexity) => {
  switch (complexity) {
    case 'LOW':
      return 'bg-[#D4FF3F]/10 border-[#D4FF3F]/45 text-[#D4FF3F]';
    case 'MEDIUM':
      return 'bg-[#F4EFE6]/10 border-[#F4EFE6]/35 text-[#F4EFE6]';
    case 'HIGH':
      return 'bg-[#E3B341]/10 border-[#E3B341]/45 text-[#E3B341]';
    default:
      return 'bg-[#090807] border-[#2B2724] text-[#9C9488]';
  }
};

const getMotionBarColor = (complexity: MotionComplexity) => {
  switch (complexity) {
    case 'LOW':
      return 'bg-[#D4FF3F]';
    case 'MEDIUM':
      return 'bg-[#F4EFE6]';
    case 'HIGH':
      return 'bg-[#E3B341]';
    default:
      return 'bg-[#9C9488]';
  }
};

const FileView: React.FC = () => {
  const files = useStore((state: PinchStoreState) => state.files);
  const setFiles = useStore((state: PinchStoreState) => state.setFiles);
  const addFiles = useStore((state: PinchStoreState) => state.addFiles);
  const removeFile = useStore((state: PinchStoreState) => state.removeFile);
  const executionMode = useStore((state: PinchStoreState) => state.executionMode);
  const setExecutionMode = useStore((state: PinchStoreState) => state.setExecutionMode);
  const backendOnline = useStore((state: PinchStoreState) => state.backendOnline);
  const isAnalyzing = useStore((state: PinchStoreState) => state.isAnalyzing);
  const analysisResult = useStore((state: PinchStoreState) => state.analysisResult);
  const analysisError = useStore((state: PinchStoreState) => state.analysisError);
  const analyzeCurrentFile = useStore((state: PinchStoreState) => state.analyzeCurrentFile);
  const compressionError = useStore((state: PinchStoreState) => state.compressionError);
  const compressMedia = useStore((state: PinchStoreState) => state.compressMedia);

  const addInputRef = useRef<HTMLInputElement>(null);
  const probedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (files.length === 1 && executionMode === 'api') {
      const f = files[0];
      const key = `${f.name}-${f.size}-${f.lastModified}`;
      if (probedKeyRef.current !== key && !isAnalyzing && !analysisResult && !analysisError) {
        probedKeyRef.current = key;
        analyzeCurrentFile();
      }
    } else {
      probedKeyRef.current = null;
    }
  }, [files, executionMode, isAnalyzing, analysisResult, analysisError, analyzeCurrentFile]);

  if (files.length === 0) {
    return null;
  }

  const handleAddFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    if (selected.length > 0) {
      addFiles(selected);
    }
    e.target.value = '';
  };

  const isBulk = files.length > 1;
  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

  const launchButtonLabel = isBulk
    ? `Compress ${files.length} Files in Parallel (ZIP)`
    : executionMode === 'web'
      ? 'Compress in Browser'
      : 'Engage Pinch Engine';

  const motionRatioPercent = analysisResult
    ? Math.max(
        4,
        Math.min(
          100,
          analysisResult.probe.motionRatio <= 1
            ? analysisResult.probe.motionRatio * 100
            : analysisResult.probe.motionRatio,
        ),
      )
    : 0;

  return (
    <motion.section
      layoutId="pinch-chassis"
      transition={{ type: 'spring', stiffness: 280, damping: 30, mass: 0.9 }}
      className="max-w-5xl w-full mx-auto px-4 py-6"
    >
      <Card className="p-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#2B2724]">
          {/* Left Column: Queue Ledger & Packet Telemetry */}
          <div className="lg:col-span-5 p-5 md:p-6 flex flex-col gap-5">
            {/* Queue Ledger Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#2B2724] pb-4">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9C9488]">
                  STAGE 02 // QUEUE LEDGER
                </p>
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F4EFE6]">
                  INPUT QUEUE ({files.length})
                </h2>
                <p className="text-[11px] font-mono tabular-nums text-[#9C9488]">
                  Total Payload: <span className="text-[#F4EFE6]">{formatBytes(totalBytes)}</span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  ref={addInputRef}
                  type="file"
                  multiple
                  onChange={handleAddFilesChange}
                  className="hidden"
                  data-testid="add-more-files-input"
                />
                <button
                  type="button"
                  onClick={() => addInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] bg-[#090807] hover:border-[#FF4D1C] border border-[#2B2724] text-[#F4EFE6] hover:text-[#FF4D1C] text-[11px] font-mono uppercase tracking-wider transition-colors"
                >
                  <Plus size={12} />
                  <span>Add Files</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="px-2.5 py-1.5 rounded-[2px] bg-[#090807] hover:border-[#E11D48] border border-[#2B2724] text-[#9C9488] hover:text-[#E11D48] text-[11px] font-mono uppercase tracking-wider transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {isBulk && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-[2px] bg-[#D4FF3F]/[0.06] border border-[#D4FF3F]/40 text-[#D4FF3F] text-[11px] font-mono">
                <FileArchive size={14} className="shrink-0" />
                <span>PARALLEL BULK ZIP MODE ACTIVE • Java 21 Virtual Threads</span>
              </div>
            )}

            {/* Recessed Queue Rows */}
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {files.map((item, idx) => {
                const video = isVideoFile(item);
                return (
                  <div
                    key={`${item.name}-${item.size}-${idx}`}
                    className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-[2px] bg-[#090807] border border-[#2B2724] hover:border-[#5E5850] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border text-[9px] font-mono font-bold tracking-wider shrink-0 ${
                          video
                            ? 'bg-[#FF4D1C]/10 border-[#FF4D1C]/40 text-[#FF4D1C]'
                            : 'bg-[#E3B341]/10 border-[#E3B341]/40 text-[#E3B341]'
                        }`}
                      >
                        {video ? <Video size={10} /> : <Music size={10} />}
                        {video ? 'VID' : 'AUD'}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#F4EFE6] truncate">{item.name}</p>
                        <p className="text-[10px] font-mono tabular-nums text-[#9C9488]">
                          {formatBytes(item.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 rounded-[2px] text-[#5E5850] hover:text-[#E11D48] hover:bg-[#E11D48]/10 transition-colors shrink-0"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Packet Telemetry Ledger (Single file in API mode) */}
            {files.length === 1 && executionMode === 'api' && (
              <div className="border border-[#2B2724] bg-[#090807] rounded-[2px] p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-[#2B2724] pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Activity size={13} className="text-[#FF4D1C] shrink-0" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F4EFE6] truncate">
                      SMART PACKET PROBE (/api/v1/analyze)
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="reprobe-btn"
                    onClick={() => analyzeCurrentFile()}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-[2px] bg-[#171513] hover:border-[#FF4D1C] border border-[#2B2724] text-[10px] font-mono uppercase tracking-wider text-[#F4EFE6] hover:text-[#FF4D1C] disabled:opacity-50 transition-colors shrink-0"
                  >
                    <RefreshCw size={10} className={isAnalyzing ? 'animate-spin' : ''} />
                    <span>Re-Probe</span>
                  </button>
                </div>

                {isAnalyzing ? (
                  <div className="space-y-2.5 animate-pulse">
                    <div className="h-3.5 bg-[#171513] rounded-[2px] w-3/4" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-12 bg-[#171513] border border-[#2B2724] rounded-[2px]" />
                      <div className="h-12 bg-[#171513] border border-[#2B2724] rounded-[2px]" />
                    </div>
                    <div className="h-16 bg-[#171513] border border-[#2B2724] rounded-[2px]" />
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-3">
                    {/* 2x2 Hairline Specification Grid */}
                    <div className="grid grid-cols-2 bg-[#2B2724] gap-px border border-[#2B2724] rounded-[2px] overflow-hidden">
                      <div className="p-2.5 bg-[#171513]">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#9C9488] mb-0.5">
                          Container & Codec
                        </p>
                        <p className="text-xs font-mono text-[#F4EFE6] truncate">
                          {[analysisResult.probe.videoCodec, analysisResult.probe.audioCodec]
                            .filter(Boolean)
                            .join(' / ') || analysisResult.probe.containerFormat}
                        </p>
                      </div>

                      <div className="p-2.5 bg-[#171513]">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#9C9488] mb-0.5">
                          {analysisResult.detectedMediaCategory === 'VIDEO'
                            ? 'Resolution & FPS'
                            : 'Sample Rate'}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#F4EFE6]">
                          {analysisResult.detectedMediaCategory === 'VIDEO'
                            ? `${analysisResult.probe.width}×${analysisResult.probe.height} @ ${Math.round(analysisResult.probe.fps)}fps`
                            : `${analysisResult.probe.audioSampleRate} Hz`}
                        </p>
                      </div>

                      <div className="p-2.5 bg-[#171513]">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#9C9488] mb-0.5">
                          BPP Density
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#F4EFE6]">
                          {analysisResult.probe.bitsPerPixel.toFixed(3)} bpp
                        </p>
                      </div>

                      <div className="p-2.5 bg-[#171513]">
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#9C9488] mb-1">
                          Motion Complexity
                        </p>
                        <span
                          className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-[2px] border ${getMotionBadgeClasses(
                            analysisResult.probe.motionComplexity,
                          )}`}
                        >
                          {analysisResult.probe.motionComplexity}
                        </span>
                      </div>
                    </div>

                    {/* Horizontal Motion Ratio Meter */}
                    <div className="p-2.5 bg-[#171513] border border-[#2B2724] rounded-[2px] space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                        <span className="text-[#9C9488]">Motion Ratio Meter</span>
                        <span className="tabular-nums text-[#F4EFE6]">
                          {analysisResult.probe.motionRatio.toFixed(3)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#090807] border border-[#2B2724] rounded-[1px] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getMotionBarColor(
                            analysisResult.probe.motionComplexity,
                          )}`}
                          style={{ width: `${motionRatioPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Recommended Plan */}
                    <div className="p-3 bg-[#171513] border border-[#2B2724] rounded-[2px] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono uppercase text-[#FF4D1C]">
                        <span className="flex items-center gap-1.5 font-bold">
                          <Cpu size={11} />
                          Recommended Plan
                        </span>
                        <span className="tabular-nums text-[#F4EFE6]">
                          Effective Q: {analysisResult.recommendedPlan.effectiveQualityParam} •{' '}
                          {analysisResult.recommendedPlan.threadsAllocated} Threads
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded-[2px] bg-[#090807] border border-[#2B2724] text-[#F4EFE6]">
                          Video:{' '}
                          {analysisResult.recommendedPlan.videoStreamCopy ? 'STREAM_COPY' : 'TRANSCODE'}
                        </span>
                        <span className="px-2 py-0.5 rounded-[2px] bg-[#090807] border border-[#2B2724] text-[#F4EFE6]">
                          Audio:{' '}
                          {analysisResult.recommendedPlan.audioStreamCopy ? 'STREAM_COPY' : 'TRANSCODE'}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#9C9488] leading-relaxed">
                        {analysisResult.recommendedPlan.rationale}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-[2px] bg-[#171513] border border-[#2B2724] text-xs font-mono text-[#9C9488]">
                    {analysisError
                      ? `Probe unavailable: ${analysisError}`
                      : 'Waiting for packet telemetry probe...'}
                  </div>
                )}
              </div>
            )}

            {/* Web Mode Banner */}
            {executionMode === 'web' && (
              <div className="rounded-[2px] bg-[#D4FF3F]/[0.05] border border-[#D4FF3F]/35 p-3.5 flex items-start gap-3">
                <Globe size={16} className="text-[#D4FF3F] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4FF3F] flex items-center gap-1.5">
                    <Info size={12} />
                    Browser Web Mode Active
                  </p>
                  <p className="text-xs text-[#F4EFE6]/85 leading-relaxed">
                    Browser Web Mode Active: Media will be compressed locally inside your browser
                    without uploading to a server.
                  </p>
                </div>
              </div>
            )}

            {/* Compression Error Banner */}
            {compressionError && (
              <div className="rounded-[2px] bg-[#E11D48]/10 border border-[#E11D48]/50 p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-[#F4EFE6] text-xs font-mono">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5 text-[#E11D48]" />
                  <span>{compressionError}</span>
                </div>
                {!backendOnline && executionMode === 'api' && (
                  <button
                    type="button"
                    onClick={() => setExecutionMode('web')}
                    className="w-full py-2 px-3 rounded-[2px] bg-[#090807] hover:border-[#D4FF3F] border border-[#E3B341]/50 text-[#E3B341] hover:text-[#D4FF3F] text-xs font-mono uppercase tracking-wider transition-colors"
                  >
                    Switch to Browser Web Mode
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Engine Calibration & Launch */}
          <div className="lg:col-span-7 p-5 md:p-6 flex flex-col justify-between gap-6">
            <Settings />

            <button
              type="button"
              data-testid="compress-submit-btn"
              onClick={() => compressMedia()}
              className="w-full group flex items-center justify-center gap-3 bg-[#FF4D1C] hover:bg-[#FF6236] text-[#0E0D0C] font-mono text-xs font-bold uppercase tracking-[0.16em] py-4 px-6 rounded-[2px] transition-colors"
            >
              {isBulk ? (
                <Layers size={16} className="shrink-0" />
              ) : executionMode === 'web' ? (
                <Globe size={16} className="shrink-0" />
              ) : (
                <Zap size={16} className="fill-current shrink-0" />
              )}
              <span>{launchButtonLabel}</span>
              <Play
                size={13}
                className="fill-current group-hover:translate-x-0.5 transition-transform shrink-0"
              />
            </button>
          </div>
        </div>
      </Card>
    </motion.section>
  );
};

export default FileView;
