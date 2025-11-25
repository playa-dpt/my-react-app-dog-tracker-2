import React, { useState } from 'react';
import { SessionCreator } from './components/SessionCreator';
import { SessionPlayer } from './components/SessionPlayer';
import { ApiKeyModal } from './components/ApiKeyModal';
import { SessionData, ImageSize } from './types';
import { checkApiKey, promptApiKeySelection, generateMeditationAudio, generateMeditationImage, generateMeditationScript } from './services/gemini';

function App() {
  const [session, setSession] = useState<SessionData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  const handleGenerate = async (topic: string, size: ImageSize) => {
    // 1. Check for API Key first (Crucial for Pro Image Model)
    const hasKey = await checkApiKey();
    if (!hasKey) {
      setIsKeyModalOpen(true);
      return;
    }

    setIsGenerating(true);
    try {
      // 2. Generate content in parallel where possible
      // Script and Image can be independent-ish, but image is better with topic
      const scriptPromise = generateMeditationScript(topic);
      const imagePromise = generateMeditationImage(topic, size);

      const [script, imageUrl] = await Promise.all([scriptPromise, imagePromise]);
      
      // 3. Audio depends on Script
      const audioBuffer = await generateMeditationAudio(script);

      const newSession: SessionData = {
        id: Date.now().toString(),
        topic,
        script,
        imageUrl,
        audioBuffer,
        createdAt: Date.now()
      };

      setSession(newSession);
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Failed to create session. Please try again. Ensure your API key is selected if prompted.");
      // If error suggests API key issue, re-prompt
      if ((error as any)?.message?.includes('key') || (error as any)?.toString().includes('key')) {
          setIsKeyModalOpen(true);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyConnection = async () => {
    try {
      await promptApiKeySelection();
      setIsKeyModalOpen(false);
      // We don't auto-retry generation to avoid loops, user clicks generate again.
    } catch (e) {
      console.error("Key selection failed", e);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <header className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">Z</div>
            <span className="font-bold text-stone-700 tracking-tight">ZenGen AI</span>
         </div>
         <nav className="text-sm font-medium text-stone-500">
            {session ? 'Session Active' : 'New Session'}
         </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {!session ? (
          <SessionCreator 
            onGenerate={handleGenerate} 
            isGenerating={isGenerating} 
          />
        ) : (
          <SessionPlayer 
            session={session} 
            onReset={() => setSession(null)} 
          />
        )}
      </main>

      <ApiKeyModal 
        isOpen={isKeyModalOpen} 
        onConnect={handleKeyConnection} 
      />
      
      <footer className="py-6 text-center text-stone-400 text-xs">
         Powered by Gemini 3 Pro Preview, Image 3 Pro & Flash TTS
      </footer>
    </div>
  );
}

export default App;