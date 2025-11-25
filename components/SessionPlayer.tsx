import React, { useEffect, useState, useRef } from 'react';
import { SessionData } from '../types';
import { getAudioContext } from '../utils/audio';
import { ChatBot } from './ChatBot';

interface SessionPlayerProps {
  session: SessionData;
  onReset: () => void;
}

export const SessionPlayer: React.FC<SessionPlayerProps> = ({ session, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showScript, setShowScript] = useState(false);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    // Initialize context on mount, but suspend it initially
    audioCtxRef.current = getAudioContext();
    durationRef.current = session.audioBuffer?.duration || 0;
    
    return () => {
      stopAudio();
      audioCtxRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.audioBuffer]);

  const playAudio = async () => {
    if (!audioCtxRef.current || !session.audioBuffer) return;

    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }

    const source = audioCtxRef.current.createBufferSource();
    source.buffer = session.audioBuffer;
    source.connect(audioCtxRef.current.destination);
    
    // Start at current pause time
    source.start(0, pauseTimeRef.current);
    startTimeRef.current = audioCtxRef.current.currentTime - pauseTimeRef.current;
    
    sourceNodeRef.current = source;
    source.onended = () => {
        setIsPlaying(false);
        pauseTimeRef.current = 0; // Reset
    };

    setIsPlaying(true);
    updateProgress();
  };

  const pauseAudio = () => {
    if (sourceNodeRef.current && audioCtxRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
      pauseTimeRef.current = audioCtxRef.current.currentTime - startTimeRef.current;
      sourceNodeRef.current = null;
      setIsPlaying(false);
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const stopAudio = () => {
     if (sourceNodeRef.current) {
         try {
             sourceNodeRef.current.stop();
         } catch(e) { /* ignore */ }
     }
     if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  const updateProgress = () => {
    if (!audioCtxRef.current || !isPlaying) return;
    const elapsed = audioCtxRef.current.currentTime - startTimeRef.current;
    const percent = Math.min((elapsed / durationRef.current) * 100, 100);
    setProgress(percent);
    
    if (elapsed < durationRef.current) {
      animationFrameRef.current = requestAnimationFrame(updateProgress);
    } else {
        setProgress(100);
        setIsPlaying(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 animate-fade-in">
        <button 
            onClick={onReset}
            className="mb-6 flex items-center text-stone-500 hover:text-emerald-600 transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Create New Session
        </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content (Image & Player) */}
        <div className="lg:col-span-2 space-y-6">
            <div className="relative aspect-square md:aspect-video w-full overflow-hidden rounded-3xl shadow-2xl group">
                <img 
                    src={session.imageUrl} 
                    alt={session.topic} 
                    className="w-full h-full object-cover transition-transform duration-[20s] ease-linear transform scale-100 group-hover:scale-110" 
                />
                
                {/* Audio Controls Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-8">
                    <h2 className="text-white text-3xl font-bold mb-4 drop-shadow-md">{session.topic}</h2>
                    
                    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 border border-white/10">
                        <button 
                            onClick={togglePlay}
                            className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-lg hover:scale-105 transition-transform"
                        >
                             {isPlaying ? (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-6 h-6">
                                    <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
                                </svg>
                             ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-6 h-6 ml-1">
                                    <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                                </svg>
                             )}
                        </button>
                        
                        <div className="flex-1">
                            <div className="h-1.5 bg-white/30 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-white transition-all duration-300 ease-linear"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>

                        <button 
                            onClick={() => setShowScript(!showScript)}
                            className={`p-2 rounded-lg transition-colors ${showScript ? 'bg-white text-emerald-600' : 'text-white hover:bg-white/10'}`}
                            title="Toggle Script"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Script Display */}
            {showScript && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 animate-fade-in-down">
                    <h3 className="font-bold text-stone-700 mb-3 text-lg">Meditation Script</h3>
                    <p className="text-stone-600 leading-relaxed whitespace-pre-line text-lg font-light">
                        {session.script}
                    </p>
                </div>
            )}
        </div>

        {/* Chat Sidebar */}
        <div className="h-[600px] lg:h-auto">
            <ChatBot topic={session.topic} />
        </div>
      </div>
    </div>
  );
};