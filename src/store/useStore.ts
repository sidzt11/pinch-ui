import { create } from 'zustand';
import axios from 'axios';
import type {
  CompressionTelemetry,
  ExecutionMode,
  MediaAnalysisResponse,
  PinchSettings,
  PinchStoreState,
  PinchUser,
  SystemCapabilities,
} from '../types/pinch';
import { compressInBrowser, isVideoFile } from '../utils/webCompressor';

// Phase 1: Animate smoothly to 90% in 4500ms.
const FAST_PHASE_DURATION = 4500;
const FAST_PHASE_TARGET = 0.9;

// Phase 2: Trickle slowly toward 99% while waiting on backend/transcode.
const TRICKLE_RATE_PER_TICK = 0.0004;

// Phase 3: Snap to 100% and hold briefly before transitioning to Download view.
const TRANSITION_DELAY_MS = 400;
const SIMULATION_INTERVAL = 50;

const DEFAULT_SETTINGS: PinchSettings = {
  crf: 28,
  bitrate: 128,
  audioFormat: 'mp3',
  profile: 'BALANCED',
  accelerator: 'AUTO',
  smartOptimize: true,
  maxWidth: 1920,
};

let simulationInterval: number | null = null;
let transitionTimeout: number | null = null;
let compressionAbortController: AbortController | null = null;
let analyzeAbortController: AbortController | null = null;

function clearTimers(): void {
  if (simulationInterval !== null) {
    window.clearInterval(simulationInterval);
    simulationInterval = null;
  }
  if (transitionTimeout !== null) {
    window.clearTimeout(transitionTimeout);
    transitionTimeout = null;
  }
}

function getInitialUser(): PinchUser | null {
  try {
    const stored = localStorage.getItem('pinch_user');
    if (!stored) return null;
    return JSON.parse(stored) as PinchUser;
  } catch {
    return null;
  }
}

function getInitialApiUrl(): string {
  const envUrl = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env?.VITE_API_URL;
  try {
    const stored = localStorage.getItem('pinch_api_url');
    return (stored || envUrl || 'http://localhost:8080').replace(/\/+$/, '');
  } catch {
    return (envUrl || 'http://localhost:8080').replace(/\/+$/, '');
  }
}

function getInitialExecutionMode(): ExecutionMode {
  try {
    const stored = localStorage.getItem('pinch_exec_mode');
    return stored === 'web' ? 'web' : 'api';
  } catch {
    return 'api';
  }
}

function stripExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx > 0 ? filename.slice(0, idx) : filename;
}

function parseOptionalNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const num = Number(value);
    return Number.isFinite(num) ? num : undefined;
  }
  return undefined;
}

function extractFilenameFromHeader(
  contentDisposition: string | undefined,
  fallback: string
): string {
  if (!contentDisposition) return fallback;
  const quotedMatch = contentDisposition.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) return quotedMatch[1];
  const unquotedMatch = contentDisposition.match(/filename=([^;\s]+)/i);
  if (unquotedMatch?.[1]) return unquotedMatch[1].replace(/^"|"$/g, '');
  return fallback;
}

async function extractErrorMessage(err: unknown): Promise<string> {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        if (text) {
          try {
            const parsed = JSON.parse(text) as { message?: string; error?: string };
            if (parsed.message) return parsed.message;
            if (parsed.error) return parsed.error;
          } catch {
            return text;
          }
        }
      } catch {
        // ignore blob read errors
      }
    } else if (data && typeof data === 'object' && 'message' in data) {
      const msg = (data as { message?: unknown }).message;
      if (typeof msg === 'string' && msg.trim()) return msg;
    }
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Compression failed. Check backend connectivity or switch to Browser Web Mode.';
}

const initialUser = getInitialUser();

const useStore = create<PinchStoreState>((set, get) => ({
  // --- Auth ---
  user: initialUser,
  isAuthenticated: !!initialUser,

  loginUser: (decodedToken: PinchUser) => {
    try {
      localStorage.setItem('pinch_user', JSON.stringify(decodedToken));
    } catch (err) {
      console.error('Failed to save user to localStorage:', err);
    }
    set({ user: decodedToken, isAuthenticated: true });
  },

  loginAsGuest: () => {
    const guestUser: PinchUser = {
      name: 'Showcase Guest',
      email: 'guest@pinch.studio',
      isGuest: true,
    };
    try {
      localStorage.setItem('pinch_user', JSON.stringify(guestUser));
    } catch (err) {
      console.error('Failed to save guest session to localStorage:', err);
    }
    set({ user: guestUser, isAuthenticated: true });
  },

  logoutUser: () => {
    try {
      localStorage.removeItem('pinch_user');
    } catch (err) {
      console.error('Failed to remove user from localStorage:', err);
    }
    set({ user: null, isAuthenticated: false });
  },

  // --- Connectivity & Execution Mode ---
  executionMode: getInitialExecutionMode(),

  setExecutionMode: (mode: ExecutionMode) => {
    try {
      localStorage.setItem('pinch_exec_mode', mode);
    } catch (err) {
      console.error('Failed to save execution mode:', err);
    }
    set({ executionMode: mode });
  },

  apiUrl: getInitialApiUrl(),

  setApiUrl: (url: string) => {
    const normalized = url.trim().replace(/\/+$/, '') || 'http://localhost:8080';
    try {
      localStorage.setItem('pinch_api_url', normalized);
    } catch (err) {
      console.error('Failed to save API URL:', err);
    }
    set({ apiUrl: normalized });
    void get().fetchSystemCapabilities();
  },

  backendOnline: false,
  checkingBackend: false,
  systemCapabilities: null,

  fetchSystemCapabilities: async () => {
    const { apiUrl } = get();
    set({ checkingBackend: true });
    try {
      const res = await axios.get<SystemCapabilities>(
        `${apiUrl}/api/v1/system/resources`,
        { timeout: 4000 }
      );
      if (res.status === 200) {
        set({
          backendOnline: true,
          checkingBackend: false,
          systemCapabilities: res.data,
        });
      } else {
        set({ backendOnline: false, checkingBackend: false });
      }
    } catch {
      set({ backendOnline: false, checkingBackend: false });
    }
  },

  // --- Media Queue & Settings ---
  files: [],
  file: null,

  setFiles: (newFiles: File[]) => {
    clearTimers();
    if (compressionAbortController) {
      compressionAbortController.abort();
      compressionAbortController = null;
    }
    if (analyzeAbortController) {
      analyzeAbortController.abort();
      analyzeAbortController = null;
    }

    const prevUrl = get().downloadUrl;
    if (prevUrl) {
      window.URL.revokeObjectURL(prevUrl);
    }

    const bounded = newFiles.slice(0, 20);
    set({
      files: bounded,
      file: bounded[0] ?? null,
      isCompressing: false,
      compressionProgress: 0,
      compressedSize: 0,
      compressionComplete: false,
      compressionError: null,
      downloadUrl: null,
      downloadFilename: '',
      telemetry: null,
      isAnalyzing: false,
      analysisResult: null,
      analysisError: null,
    });

    if (bounded.length === 1 && get().executionMode === 'api') {
      window.setTimeout(() => {
        void get().analyzeCurrentFile();
      }, 10);
    }
  },

  addFiles: (moreFiles: File[]) => {
    if (moreFiles.length === 0) return;
    const prevCount = get().files.length;
    const merged = [...get().files, ...moreFiles].slice(0, 20);

    const prevUrl = get().downloadUrl;
    if (prevUrl) {
      window.URL.revokeObjectURL(prevUrl);
    }

    set({
      files: merged,
      file: merged[0] ?? null,
      isCompressing: false,
      compressionProgress: 0,
      compressedSize: 0,
      compressionComplete: false,
      compressionError: null,
      downloadUrl: null,
      downloadFilename: '',
      telemetry: null,
      ...(merged.length > 1
        ? { isAnalyzing: false, analysisResult: null, analysisError: null }
        : {}),
    });

    if (prevCount === 0 && merged.length === 1 && get().executionMode === 'api') {
      window.setTimeout(() => {
        void get().analyzeCurrentFile();
      }, 10);
    }
  },

  removeFile: (index: number) => {
    const current = get().files;
    if (index < 0 || index >= current.length) return;

    const nextFiles = current.filter((_, i) => i !== index);
    const prevUrl = get().downloadUrl;
    if (prevUrl) {
      window.URL.revokeObjectURL(prevUrl);
    }

    if (analyzeAbortController) {
      analyzeAbortController.abort();
      analyzeAbortController = null;
    }

    set({
      files: nextFiles,
      file: nextFiles[0] ?? null,
      isCompressing: false,
      compressionProgress: 0,
      compressedSize: 0,
      compressionComplete: false,
      compressionError: null,
      downloadUrl: null,
      downloadFilename: '',
      telemetry: null,
      isAnalyzing: false,
      analysisResult: null,
      analysisError: null,
    });

    if (nextFiles.length === 1 && get().executionMode === 'api') {
      window.setTimeout(() => {
        void get().analyzeCurrentFile();
      }, 10);
    }
  },

  setFile: (file: File | null) => {
    get().setFiles(file ? [file] : []);
  },

  settings: { ...DEFAULT_SETTINGS },

  updateSettings: (partial: Partial<PinchSettings>) => {
    set((state) => ({
      settings: { ...state.settings, ...partial },
    }));
  },

  resetSettings: () => {
    set({ settings: { ...DEFAULT_SETTINGS } });
  },

  // --- Dry-Run Smart Probe ---
  isAnalyzing: false,
  analysisResult: null,
  analysisError: null,

  analyzeCurrentFile: async () => {
    const { files, executionMode, settings, apiUrl } = get();
    if (files.length !== 1 || executionMode !== 'api') return;

    const targetFile = files[0];
    if (analyzeAbortController) {
      analyzeAbortController.abort();
    }
    const controller = new AbortController();
    analyzeAbortController = controller;

    set({ isAnalyzing: true, analysisError: null });

    const formData = new FormData();
    formData.append('file', targetFile);
    formData.append('crf', String(settings.crf));
    formData.append('bitrate', `${settings.bitrate}k`);
    formData.append('profile', settings.profile);
    formData.append('accelerator', settings.accelerator);

    try {
      const res = await axios.post<MediaAnalysisResponse>(
        `${apiUrl}/api/v1/analyze`,
        formData,
        { signal: controller.signal, timeout: 10000 }
      );
      if (get().files[0] === targetFile) {
        set({
          analysisResult: res.data,
          isAnalyzing: false,
          analysisError: null,
        });
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        axios.isCancel(err) ||
        (err instanceof Error && err.name === 'AbortError')
      ) {
        return;
      }
      if (get().files[0] === targetFile) {
        const message = await extractErrorMessage(err);
        set({
          isAnalyzing: false,
          analysisResult: null,
          analysisError: message,
        });
      }
    } finally {
      if (analyzeAbortController === controller) {
        analyzeAbortController = null;
      }
    }
  },

  // --- Compression Execution & Output ---
  isCompressing: false,
  compressionProgress: 0,
  compressedSize: 0,
  compressionComplete: false,
  compressionError: null,
  downloadUrl: null,
  downloadFilename: '',
  telemetry: null,

  compressMedia: async (overrideSettings?: Partial<PinchSettings>) => {
    const {
      files,
      settings: currentSettings,
      executionMode,
      apiUrl,
      downloadUrl: prevDownloadUrl,
    } = get();

    if (files.length === 0) return;

    clearTimers();
    if (compressionAbortController) {
      compressionAbortController.abort();
    }
    if (prevDownloadUrl) {
      window.URL.revokeObjectURL(prevDownloadUrl);
    }

    const effectiveSettings: PinchSettings = overrideSettings
      ? { ...currentSettings, ...overrideSettings }
      : currentSettings;

    const totalOriginalBytes = files.reduce((sum, f) => sum + f.size, 0);
    const abortController = new AbortController();
    compressionAbortController = abortController;

    set({
      settings: effectiveSettings,
      isCompressing: true,
      compressionComplete: false,
      compressionProgress: 0,
      compressedSize: totalOriginalBytes,
      compressionError: null,
      downloadUrl: null,
      downloadFilename: '',
      telemetry: null,
    });

    let requestComplete = false;
    let requestAbortedOrFailed = false;
    let finalBlob: Blob | null = null;
    let finalFilename = '';
    let finalTelemetry: CompressionTelemetry | null = null;

    const runExecution = async () => {
      const reqStart = performance.now();

      if (executionMode === 'web') {
        const result = await compressInBrowser(
          files,
          effectiveSettings,
          abortController.signal
        );
        finalBlob = result.blob;
        finalFilename = result.filename;
        finalTelemetry = result.telemetry;
        requestComplete = true;
        return;
      }

      // Java Engine API mode
      const formData = new FormData();
      let endpoint: string;
      let fallbackFilename: string;

      if (files.length > 1) {
        for (const f of files) {
          formData.append('files', f);
        }
        formData.append('crf', String(effectiveSettings.crf));
        formData.append('bitrate', `${effectiveSettings.bitrate}k`);
        formData.append('audioFormat', effectiveSettings.audioFormat);
        formData.append('profile', effectiveSettings.profile);
        formData.append('accelerator', effectiveSettings.accelerator);
        formData.append('smartOptimize', String(effectiveSettings.smartOptimize));
        formData.append('maxWidth', String(effectiveSettings.maxWidth));
        endpoint = `${apiUrl}/api/v1/compress/bulk`;
        fallbackFilename = 'pinch_bulk_compressed.zip';
      } else {
        const singleFile = files[0];
        formData.append('file', singleFile);

        if (isVideoFile(singleFile)) {
          formData.append('crf', String(effectiveSettings.crf));
          formData.append('profile', effectiveSettings.profile);
          formData.append('accelerator', effectiveSettings.accelerator);
          formData.append('smartOptimize', String(effectiveSettings.smartOptimize));
          formData.append('maxWidth', String(effectiveSettings.maxWidth));
          endpoint = `${apiUrl}/api/v1/compress/video`;
          fallbackFilename = `${stripExtension(singleFile.name)}_compressed.mp4`;
        } else {
          formData.append('bitrate', `${effectiveSettings.bitrate}k`);
          formData.append('format', effectiveSettings.audioFormat);
          formData.append('profile', effectiveSettings.profile);
          formData.append('smartOptimize', String(effectiveSettings.smartOptimize));
          endpoint = `${apiUrl}/api/v1/compress/audio`;
          const audioExt =
            effectiveSettings.audioFormat === 'aac'
              ? 'm4a'
              : effectiveSettings.audioFormat;
          fallbackFilename = `${stripExtension(singleFile.name)}_compressed.${audioExt}`;
        }
      }

      const res = await axios.post<Blob>(endpoint, formData, {
        responseType: 'blob',
        signal: abortController.signal,
      });

      const headers = res.headers as Record<string, string | undefined>;
      const blob = res.data;
      const originalSizeBytes =
        parseOptionalNumber(headers['x-original-size-bytes']) ?? totalOriginalBytes;
      const compressedSizeBytes =
        parseOptionalNumber(headers['x-compressed-size-bytes']) ?? blob.size;
      const savedPercent =
        parseOptionalNumber(headers['x-saved-percent']) ??
        (originalSizeBytes > 0
          ? Number(
              (
                ((originalSizeBytes - compressedSizeBytes) / originalSizeBytes) *
                100
              ).toFixed(2)
            )
          : 0);
      const processingTimeMs =
        parseOptionalNumber(headers['x-processing-time-ms']) ??
        Math.max(1, Math.round(performance.now() - reqStart));

      finalBlob = blob;
      finalFilename = extractFilenameFromHeader(
        headers['content-disposition'],
        fallbackFilename
      );
      finalTelemetry = {
        originalSizeBytes,
        compressedSizeBytes,
        savedPercent,
        processingTimeMs,
        computeProfile: headers['x-compute-profile'] || effectiveSettings.profile,
        accelerator: headers['x-accelerator'] || effectiveSettings.accelerator,
        motionComplexity: headers['x-motion-complexity'],
        effectiveQuality: headers['x-effective-quality'],
        videoStrategy: headers['x-video-strategy'],
        audioStrategy: headers['x-audio-strategy'],
        bulkWallTimeMs: parseOptionalNumber(headers['x-bulk-wall-time-ms']),
        bulkParallelSpeedupPercent: parseOptionalNumber(
          headers['x-bulk-parallel-speedup-percent']
        ),
        isBulk: files.length > 1,
        fileCount: files.length,
        executedInWebMode: false,
      };
      requestComplete = true;
    };

    const estimatedFinalSize = totalOriginalBytes * 0.3;
    let elapsedTime = 0;
    let currentProgress = 0;
    let transitionTriggered = false;

    await new Promise<void>((resolve) => {
      const finishQuietly = () => {
        clearTimers();
        if (compressionAbortController === abortController) {
          compressionAbortController = null;
        }
        resolve();
      };

      const triggerCompletion = () => {
        if (transitionTriggered || requestAbortedOrFailed) return;
        transitionTriggered = true;
        if (simulationInterval !== null) {
          window.clearInterval(simulationInterval);
          simulationInterval = null;
        }

        const resolvedSize = finalBlob?.size ?? estimatedFinalSize;
        set({
          compressionProgress: 100,
          compressedSize: resolvedSize,
        });

        transitionTimeout = window.setTimeout(() => {
          transitionTimeout = null;
          if (abortController.signal.aborted || !finalBlob) {
            set({ isCompressing: false });
            finishQuietly();
            return;
          }

          const downloadUrl = window.URL.createObjectURL(finalBlob);
          set({
            isCompressing: false,
            compressionComplete: true,
            downloadUrl,
            downloadFilename: finalFilename,
            compressedSize: finalBlob.size,
            telemetry: finalTelemetry,
          });
          finishQuietly();
        }, TRANSITION_DELAY_MS);
      };

      simulationInterval = window.setInterval(() => {
        if (
          transitionTriggered ||
          requestAbortedOrFailed ||
          abortController.signal.aborted
        ) {
          return;
        }

        elapsedTime += SIMULATION_INTERVAL;

        if (currentProgress < FAST_PHASE_TARGET) {
          const fastPhaseProgress = Math.min(elapsedTime / FAST_PHASE_DURATION, 1);
          currentProgress = fastPhaseProgress * FAST_PHASE_TARGET;
        } else if (!requestComplete) {
          currentProgress = Math.min(currentProgress + TRICKLE_RATE_PER_TICK, 0.99);
        } else {
          triggerCompletion();
          return;
        }

        const currentSize =
          totalOriginalBytes - (totalOriginalBytes - estimatedFinalSize) * currentProgress;
        const jitter =
          (Math.random() - 0.5) * (totalOriginalBytes * 0.01) * (1 - currentProgress);

        set({
          compressionProgress: currentProgress * 100,
          compressedSize: Math.max(currentSize + jitter, estimatedFinalSize),
        });
      }, SIMULATION_INTERVAL);

      runExecution().catch(async (err) => {
        requestAbortedOrFailed = true;
        clearTimers();

        const isCancelled =
          abortController.signal.aborted ||
          axios.isCancel(err) ||
          (err instanceof Error && err.name === 'AbortError');

        if (isCancelled) {
          set({ isCompressing: false });
          finishQuietly();
          return;
        }

        const message = await extractErrorMessage(err);
        set({
          isCompressing: false,
          compressionError: message,
        });
        finishQuietly();
      });
    });
  },

  compressFile: (overrideSettings?: Partial<PinchSettings>) =>
    get().compressMedia(overrideSettings),

  cancelCompression: () => {
    clearTimers();
    if (compressionAbortController) {
      compressionAbortController.abort();
      compressionAbortController = null;
    }
    set({
      isCompressing: false,
      compressionProgress: 0,
    });
  },
}));

export default useStore;
