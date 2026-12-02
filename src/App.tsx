import React from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import HeaderBar from './components/HeaderBar';
import Uploader from './components/Uploader';
import FileView from './components/FileView';
import Vise from './components/Vise';
import Download from './components/Download';
import Login from './components/Login';
import useStore from './store/useStore';
import { PinchStoreState } from './types/pinch';

const CHASSIS_SPRING = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 30,
  mass: 0.9,
};

function App() {
  const files = useStore((state: PinchStoreState) => state.files);
  const isCompressing = useStore((state: PinchStoreState) => state.isCompressing);
  const compressionComplete = useStore((state: PinchStoreState) => state.compressionComplete);
  const isAuthenticated = useStore((state: PinchStoreState) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <LayoutGroup>
      <div className="min-h-screen w-full flex flex-col bg-[#0E0D0C] text-[#F4EFE6] font-sans relative">
        {/* Architectural Hairline Frame Guides */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <div className="max-w-7xl mx-auto h-full border-x border-[#2B2724]/50" />
        </div>

        {!isCompressing && <HeaderBar />}

        <main className="flex-1 w-full flex items-center justify-center relative z-10 px-4 py-6">
          <AnimatePresence mode="popLayout">
            {isCompressing ? (
              <motion.div
                key="vise"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40"
              >
                {/* Hydraulic Clamping Jaws */}
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  className="pointer-events-none fixed inset-y-0 left-0 w-1.5 bg-[#FF4D1C] z-50"
                />
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  className="pointer-events-none fixed inset-y-0 right-0 w-1.5 bg-[#FF4D1C] z-50"
                />
                <Vise />
              </motion.div>
            ) : compressionComplete ? (
              <motion.div
                key="download"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={CHASSIS_SPRING}
                className="w-full flex items-center justify-center"
              >
                <Download />
              </motion.div>
            ) : files.length > 0 ? (
              <motion.div
                key="fileview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={CHASSIS_SPRING}
                className="w-full flex items-center justify-center"
              >
                <FileView />
              </motion.div>
            ) : (
              <motion.div
                key="uploader"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={CHASSIS_SPRING}
                className="w-full flex items-center justify-center"
              >
                <Uploader />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </LayoutGroup>
  );
}

export default App;
