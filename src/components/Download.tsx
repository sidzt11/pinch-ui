import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckSquare,
  Cpu,
  Download as DownloadIcon,
  FileArchive,
  Film,
  Music,
  RefreshCw,
} from 'lucide-react';
import useStore from '../store/useStore';
import { PinchStoreState } from '../types/pinch';
import Card from './ui/card';

const formatSize = (bytes: number) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const getAudioCodecLabel = (filename: string) => {
  const match = filename.match(/\.([a-z0-9]+)$/i);
  return match ? match[1].toUpperCase() : 'AUDIO';
};

const Download: React.FC = () => {
  const downloadUrl = useStore((state: PinchStoreState) => state.downloadUrl);
  const downloadFilename = useStore((state: PinchStoreState) => state.downloadFilename);
  const compressedSize = useStore((state: PinchStoreState) => state.compressedSize);
  const telemetry = useStore((state: PinchStoreState) => state.telemetry);
  const file = useStore((state: PinchStoreState) => state.file);
  const setFiles = useStore((state: PinchStoreState) => state.setFiles);

  const outputName = downloadFilename || `pinched-${file?.name || 'output'}`;

  const handleDownload = () => {
    if (!downloadUrl) return;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', outputName);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleCompressAnother = () => {
    setFiles([]);
  };

  const originalBytes = telemetry?.originalSizeBytes ?? file?.size ?? 0;
  const savedPercent =
    telemetry?.savedPercent ??
    (originalBytes > 0 ? ((originalBytes - compressedSize) / originalBytes) * 100 : 0);
  const processingMs = telemetry?.bulkWallTimeMs ?? telemetry?.processingTimeMs ?? 0;
  const enginePath = telemetry
    ? telemetry.executedInWebMode
      ? 'Browser Web Mode'
      : `${telemetry.computeProfile} • ${telemetry.accelerator}`
    : 'Java Engine API';

  const ratioWidthPercent = Math.max(
    4,
    Math.min(100, (compressedSize / Math.max(1, originalBytes)) * 100),
  );
  const pinchedPercentDisplay = Math.max(0, 100 - savedPercent);

  const isVideoOutput =
    /\.(mp4|webm|mov)$/i.test(outputName) ||
    (!/\.(mp3|m4a|opus|wav|aac|ogg|flac)$/i.test(outputName) &&
      Boolean(file?.type.startsWith('video/')));

  const isAudioOutput =
    /\.(mp3|m4a|opus|wav|aac|ogg|flac)$/i.test(outputName) ||
    (!isVideoOutput && Boolean(file?.type.startsWith('audio/')));

  return (
    <motion.section
      layoutId="pinch-chassis"
      transition={{ type: 'spring', stiffness: 280, damping: 30, mass: 0.9 }}
      className="w-full max-w-2xl mx-auto px-4 py-8"
    >
      <Card className="p-0 overflow-hidden max-w-2xl w-full mx-auto">
        {/* Top Release Header */}
        <div className="p-6 md:p-7 border-b border-[#2B2724] flex flex-col items-start gap-2">
          <div className="flex items-center gap-2">
            <CheckSquare size={12} className="text-[#D4FF3F]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4FF3F]">
              STAGE 04 // RELEASE SPECIFICATION TICKET
            </span>
          </div>
          <h2 className="font-display text-4xl leading-none text-[#F4EFE6]">Pinch Complete</h2>
          <p className="text-[#9C9488] font-mono text-[11px] uppercase tracking-[0.16em]">
            {telemetry?.isBulk
              ? `Parallel Bulk Batch Complete (${telemetry.fileCount} files)`
              : 'Precision Media Optimization Successful'}
          </p>
        </div>

        {/* Built-In Compressed Media Player or Bulk Archive Manifest */}
        {telemetry?.isBulk ? (
          <div className="bg-[#090807] border-b border-[#2B2724] p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[#D4FF3F]">
                <FileArchive size={18} />
              </div>
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#F4EFE6]">
                  ARCHIVE MANIFEST READY
                </p>
                <p className="font-mono tabular-nums text-[11px] text-[#9C9488] mt-0.5">
                  {telemetry.fileCount} compressed artifacts + manifest.json
                </p>
              </div>
            </div>
            <span className="px-2 py-1 rounded-[2px] bg-[#D4FF3F]/10 border border-[#D4FF3F]/40 font-mono text-[10px] uppercase text-[#D4FF3F] shrink-0">
              ZIP READY
            </span>
          </div>
        ) : (
          downloadUrl &&
          (isVideoOutput ? (
            <div className="bg-[#090807] border-b border-[#2B2724]">
              <div className="px-4 py-2 border-b border-[#2B2724] flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#9C9488]">
                <span className="flex items-center gap-1.5 text-[#F4EFE6]">
                  <Film size={11} className="text-[#FF4D1C]" />
                  OUTPUT MONITOR
                </span>
                <span className="truncate max-w-[240px]">{outputName}</span>
              </div>
              <video
                controls
                playsInline
                preload="metadata"
                src={downloadUrl}
                className="w-full max-h-64 bg-[#090807] border-y border-[#2B2724]"
              />
            </div>
          ) : isAudioOutput ? (
            <div className="bg-[#090807] border-b border-[#2B2724] p-5 space-y-3">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="flex items-center gap-1.5 text-[#F4EFE6]">
                  <Music size={12} className="text-[#FF4D1C]" />
                  RECESSED AUDIO DECK
                </span>
                <span className="px-2 py-0.5 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[#D4FF3F]">
                  {getAudioCodecLabel(outputName)}
                </span>
              </div>
              <audio controls src={downloadUrl} className="w-full" />
            </div>
          ) : null)
        )}

        {/* Proportional Space-Saved Ratio Bar */}
        <div className="p-5 md:px-7 bg-[#171513] space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums uppercase tracking-wider">
            <span className="text-[#9C9488]">Original 100%</span>
            <span className="text-[#D4FF3F] font-semibold">
              Pinched {pinchedPercentDisplay.toFixed(1)}%
            </span>
          </div>
          <div className="relative h-2.5 w-full bg-[#2B2724] rounded-[1px] overflow-hidden">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: `${ratioWidthPercent}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full bg-[#D4FF3F]"
            />
          </div>
        </div>

        {/* 4-Cell Hairline Specification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 border-y border-[#2B2724] bg-[#2B2724] gap-px">
          <div className="p-4 md:px-7 bg-[#171513]">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#9C9488] mb-1">
              Original → Pinched
            </p>
            <p className="text-base md:text-lg font-mono tabular-nums text-[#F4EFE6]">
              {formatSize(originalBytes)} <span className="text-[#5E5850]">→</span>{' '}
              <span className="text-[#FF4D1C] font-bold">{formatSize(compressedSize)}</span>
            </p>
          </div>

          <div className="p-4 md:px-7 bg-[#171513]">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#9C9488] mb-1">
              Space Saved
            </p>
            <p className="text-base md:text-lg font-mono tabular-nums font-bold text-[#D4FF3F]">
              {savedPercent > 0
                ? `-${savedPercent.toFixed(1)}%`
                : '+0.0% Anti-Inflation Guard'}
            </p>
          </div>

          <div className="p-4 md:px-7 bg-[#171513]">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#9C9488] mb-1">
              Processing Time
            </p>
            <p className="text-base md:text-lg font-mono tabular-nums text-[#F4EFE6]">
              {processingMs} ms
            </p>
          </div>

          <div className="p-4 md:px-7 bg-[#171513]">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#9C9488] mb-1">
              Engine Path
            </p>
            <p className="text-base md:text-lg font-mono text-[#F4EFE6] truncate">{enginePath}</p>
          </div>
        </div>

        {/* Strategy Tags */}
        {telemetry &&
          (telemetry.motionComplexity ||
            telemetry.videoStrategy ||
            telemetry.audioStrategy ||
            telemetry.isBulk) && (
            <div className="px-6 md:px-7 py-4 border-b border-[#2B2724] bg-[#090807] flex flex-wrap items-center gap-2">
              {telemetry.motionComplexity && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[11px] font-mono text-[#F4EFE6]">
                  Motion: {telemetry.motionComplexity}
                </span>
              )}
              {telemetry.videoStrategy && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[11px] font-mono text-[#F4EFE6]">
                  <Cpu size={11} className="text-[#FF4D1C]" />
                  Video: {telemetry.videoStrategy}
                </span>
              )}
              {telemetry.audioStrategy && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[11px] font-mono text-[#F4EFE6]">
                  Audio: {telemetry.audioStrategy}
                </span>
              )}
              {telemetry.isBulk && telemetry.bulkParallelSpeedupPercent != null && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#D4FF3F]/10 border border-[#D4FF3F]/40 text-[11px] font-mono tabular-nums text-[#D4FF3F]">
                  Parallel Speedup: +{telemetry.bulkParallelSpeedupPercent}%
                </span>
              )}
              {telemetry.isBulk && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#171513] border border-[#2B2724] text-[11px] font-mono text-[#F4EFE6]">
                  <FileArchive size={11} className="text-[#D4FF3F]" />
                  Includes manifest.json
                </span>
              )}
            </div>
          )}

        {/* Action Footer */}
        <div className="p-6 md:p-7 flex flex-col gap-3">
          <button
            type="button"
            data-testid="download-result-btn"
            onClick={handleDownload}
            disabled={!downloadUrl}
            className="w-full group flex items-center justify-center gap-3 bg-[#FF4D1C] hover:bg-[#FF6236] disabled:opacity-50 text-[#0E0D0C] font-mono text-xs font-bold uppercase tracking-[0.16em] py-4 px-6 rounded-[2px] transition-colors"
          >
            <DownloadIcon
              size={17}
              className="group-hover:translate-y-0.5 transition-transform shrink-0"
            />
            <span className="truncate">Download {outputName}</span>
          </button>

          <button
            type="button"
            data-testid="compress-another-btn"
            onClick={handleCompressAnother}
            className="w-full flex items-center justify-center gap-2 border border-[#2B2724] hover:border-[#9C9488] bg-[#090807] text-[#9C9488] hover:text-[#F4EFE6] font-mono text-xs uppercase tracking-[0.14em] py-3 px-6 rounded-[2px] transition-colors"
          >
            <RefreshCw size={13} />
            <span>Pinch More Media</span>
          </button>
        </div>
      </Card>
    </motion.section>
  );
};

export default Download;
