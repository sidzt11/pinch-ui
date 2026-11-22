import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import Card from './ui/card';
import useStore from '../store/useStore';
import { PinchStoreState } from '../types/pinch';

const SUPPORTED_FORMATS = ['MP4', 'MOV', 'MKV', 'WEBM', 'WAV', 'MP3', 'FLAC', 'OPUS'];

const Uploader: React.FC = () => {
  const setFiles = useStore((state: PinchStoreState) => state.setFiles);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        setFiles(acceptedFiles.slice(0, 20));
      }
    },
    [setFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    maxFiles: 20,
  });

  return (
    <motion.div className="w-full max-w-2xl mx-auto select-none">
      <motion.section
        layoutId="pinch-chassis"
        transition={{ type: 'spring', stiffness: 280, damping: 30, mass: 0.9 }}
        className="w-full"
      >
        <div {...getRootProps()} className="w-full cursor-pointer outline-none">
          <input {...getInputProps()} data-testid="file-upload-input" />
          <Card className="w-full p-5 md:p-7">
            <div
              className={`bg-[#090807] border border-dashed rounded-[2px] px-6 py-12 md:px-10 md:py-14 transition-colors ${
                isDragActive
                  ? 'border-[#FF4D1C]'
                  : 'border-[#2B2724] hover:border-[#5E5850]'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <h1 className="font-display text-5xl md:text-6xl text-[#F4EFE6] tracking-tight leading-none mb-6">
                  PINCH<span className="text-[#FF4D1C]">.</span>
                </h1>

                <div
                  className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-[2px] border font-mono text-xs uppercase tracking-[0.14em] mb-7 transition-colors ${
                    isDragActive
                      ? 'bg-[#FF4D1C] border-[#FF4D1C] text-[#0E0D0C] font-bold'
                      : 'bg-[#171513] border-[#2B2724] text-[#F4EFE6]'
                  }`}
                >
                  <Upload size={13} className={isDragActive ? 'text-[#0E0D0C]' : 'text-[#FF4D1C]'} />
                  <span>{isDragActive ? 'Release Files' : 'Select or Drop Media (1–20)'}</span>
                </div>

                <div className="w-full max-w-md font-mono text-[11px] text-[#9C9488] border-t border-[#2B2724] pt-4 tracking-[0.16em]">
                  {SUPPORTED_FORMATS.join(' · ')}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5E5850]">
              <span>Video &amp; Audio</span>
              <span>Single or Bulk ZIP</span>
              <span>Max 500MB / File</span>
            </div>
          </Card>
        </div>
      </motion.section>
    </motion.div>
  );
};

export default Uploader;
