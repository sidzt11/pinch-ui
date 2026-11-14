export type ComputeProfile = 'ECO' | 'BALANCED' | 'TURBO';

export type HardwareAccelerator =
  | 'AUTO'
  | 'CPU'
  | 'NVENC'
  | 'QSV'
  | 'AMF'
  | 'VIDEOTOOLBOX'
  | 'VAAPI';

export type AudioFormat = 'mp3' | 'aac' | 'opus';

export type ExecutionMode = 'api' | 'web';

export type MotionComplexity = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN';

export interface PinchSettings {
  crf: number;
  bitrate: number; // in kbps, e.g. 64, 96, 128, 192, 256, 320
  audioFormat: AudioFormat;
  profile: ComputeProfile;
  accelerator: HardwareAccelerator;
  smartOptimize: boolean;
  maxWidth: number; // 1920, 1280, or 0 (preserve original)
}

export interface SystemCapabilities {
  service: string;
  version: string;
  availableCpuCores: number;
  maxJvmMemoryMb: number;
  ffmpegAvailable: boolean;
  ffprobeAvailable: boolean;
  detectedAccelerators: HardwareAccelerator[];
  defaultAccelerator: HardwareAccelerator;
  defaultProfile: ComputeProfile;
  maxConcurrentJobs: number;
  activeJobs: number;
  computeProfiles: Record<string, string>;
}

export interface MediaProbeInfo {
  probedSuccessfully: boolean;
  containerFormat: string;
  durationSeconds: number;
  fileSizeBytes: number;
  videoCodec: string | null;
  width: number;
  height: number;
  fps: number;
  videoBitrateBps: number;
  audioCodec: string | null;
  audioBitrateBps: number;
  audioSampleRate: number;
  bitsPerPixel: number;
  motionRatio: number;
  motionComplexity: MotionComplexity;
}

export interface OptimizationPlan {
  smartModeApplied: boolean;
  videoStreamCopy: boolean;
  audioStreamCopy: boolean;
  requestedQualityParam: number;
  effectiveQualityParam: number;
  videoEncoder: string;
  acceleratorUsed: HardwareAccelerator;
  computeProfile: ComputeProfile;
  encoderPreset: string;
  threadsAllocated: number;
  maxVideoBitrateKbps: number;
  targetMaxWidth: number;
  ffmpegOptions: string[];
  rationale: string;
}

export interface MediaAnalysisResponse {
  filename: string;
  detectedMediaCategory: 'VIDEO' | 'AUDIO';
  probe: MediaProbeInfo;
  recommendedPlan: OptimizationPlan;
}

export interface CompressionTelemetry {
  originalSizeBytes: number;
  compressedSizeBytes: number;
  savedPercent: number;
  processingTimeMs: number;
  computeProfile: string;
  accelerator: string;
  motionComplexity?: string;
  effectiveQuality?: string;
  videoStrategy?: string;
  audioStrategy?: string;
  bulkWallTimeMs?: number;
  bulkParallelSpeedupPercent?: number;
  isBulk: boolean;
  fileCount: number;
  executedInWebMode: boolean;
}

export interface PinchUser {
  name: string;
  email: string;
  picture?: string;
  isGuest?: boolean;
}

export interface PinchStoreState {
  // Auth
  user: PinchUser | null;
  isAuthenticated: boolean;
  loginUser: (decodedToken: PinchUser) => void;
  loginAsGuest: () => void;
  logoutUser: () => void;

  // Connectivity & Execution Mode
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  apiUrl: string;
  setApiUrl: (url: string) => void;
  backendOnline: boolean;
  checkingBackend: boolean;
  systemCapabilities: SystemCapabilities | null;
  fetchSystemCapabilities: () => Promise<void>;

  // Media Queue & Settings
  files: File[];
  file: File | null; // Convenience alias for files[0] || null
  setFiles: (files: File[]) => void;
  addFiles: (moreFiles: File[]) => void;
  removeFile: (index: number) => void;
  setFile: (file: File | null) => void;
  settings: PinchSettings;
  updateSettings: (partial: Partial<PinchSettings>) => void;
  resetSettings: () => void;

  // Dry-Run Smart Probe
  isAnalyzing: boolean;
  analysisResult: MediaAnalysisResponse | null;
  analysisError: string | null;
  analyzeCurrentFile: () => Promise<void>;

  // Compression Execution & Output
  isCompressing: boolean;
  compressionProgress: number;
  compressedSize: number;
  compressionComplete: boolean;
  compressionError: string | null;
  downloadUrl: string | null;
  downloadFilename: string;
  telemetry: CompressionTelemetry | null;
  compressMedia: (overrideSettings?: Partial<PinchSettings>) => Promise<void>;
  compressFile: (overrideSettings?: Partial<PinchSettings>) => Promise<void>;
  cancelCompression: () => void;
}
