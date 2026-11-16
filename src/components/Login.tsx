import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Play, ShieldAlert } from 'lucide-react';
import useStore from '../store/useStore';
import { PinchStoreState, PinchUser } from '../types/pinch';
import Card from './ui/card';

const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

const Login: React.FC = () => {
  const loginUser = useStore((state: PinchStoreState) => state.loginUser);
  const loginAsGuest = useStore((state: PinchStoreState) => state.loginAsGuest);
  const [error, setError] = useState<string | null>(null);

  const handleSuccess = (credentialResponse: { credential?: string }) => {
    try {
      if (!credentialResponse.credential) {
        throw new Error('No credentials received from Google.');
      }
      const decoded = jwtDecode<PinchUser>(credentialResponse.credential);
      loginUser(decoded);
      setError(null);
    } catch (err) {
      console.error('Login decoding error:', err);
      setError('Failed to authenticate session.');
    }
  };

  const handleError = () => {
    setError('Google Sign-In failed. Please try again.');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#0E0D0C] text-[#F4EFE6] font-sans px-4 py-10 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <div className="max-w-5xl mx-auto h-full border-x border-[#2B2724]/60 relative">
          <div className="absolute inset-y-0 left-1/2 w-px bg-[#2B2724]/35" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-[#2B2724]/35" />
        </div>
      </div>

      <div className="w-full max-w-md z-10">
        <Card className="p-8 md:p-10 w-full max-w-md">
          <h1 className="font-display text-5xl tracking-tight text-[#F4EFE6] leading-none mb-2">
            PINCH<span className="text-[#FF4D1C]">.</span>
          </h1>
          <p className="text-[#9C9488] text-sm leading-relaxed mb-8">
            Media compression engine.
          </p>

          <button
            type="button"
            data-testid="guest-login-btn"
            onClick={loginAsGuest}
            className="w-full flex items-center justify-center gap-2.5 bg-[#FF4D1C] hover:bg-[#FF6236] text-[#0E0D0C] font-mono text-xs font-bold uppercase tracking-[0.16em] py-4 px-5 rounded-[2px] transition-colors"
          >
            <Play size={14} className="fill-current shrink-0" />
            <span>Enter Pinch</span>
          </button>

          {hasGoogleClientId && (
            <>
              <div className="w-full flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-[#2B2724]" />
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#5E5850]">
                  OR
                </span>
                <div className="flex-1 h-px bg-[#2B2724]" />
              </div>

              <div className="w-full py-1 flex justify-center">
                <GoogleLogin
                  onSuccess={handleSuccess}
                  onError={handleError}
                  theme="filled_black"
                  shape="rectangular"
                  size="large"
                  width="300"
                />
              </div>
            </>
          )}

          {error && (
            <div className="mt-5 flex items-center gap-2.5 p-3 rounded-[2px] bg-[#090807] border border-[#E11D48] text-[#E11D48] text-xs font-mono text-left w-full">
              <ShieldAlert size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-[#2B2724] flex items-center justify-between text-[10px] font-mono text-[#5E5850] tracking-[0.14em] uppercase">
            <span>JAVA 21 FFMPEG</span>
            <span>WEB MODE</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;
