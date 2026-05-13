"use client";

import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useOllama } from "../hooks/useOllama";
import { useEffect, useRef } from "react";

export default function Home() {
  const { isListening, transcript, toggleListening } = useSpeechRecognition();
  const { generatedResponse, isGenerating, generateResponse } = useOllama();
  
  // Auto-scroll transcript
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  const handleGenerate = () => {
    // Get last 500 words
    const allText = transcript.map(t => t.text).join(' ');
    const words = allText.split(/\s+/);
    const last500 = words.slice(-500).join(' ');
    
    if (last500.trim() === '') return;

    generateResponse(last500);
  };

  return (
    <main className="flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full h-screen overflow-hidden">
      <header className="mb-6 border-b border-[var(--foreground)]/30 pb-4">
        <h1 className="text-2xl font-bold tracking-widest uppercase">
          {'>'}_ AI_MEETING_ASSISTANT
        </h1>
        <div className="text-sm mt-2 text-[var(--accent-green)] flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-gray-500'}`}></span>
          STATUS: {isListening ? 'LISTENING_ACTIVE' : 'IDLE'}
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex gap-6 overflow-hidden min-h-0 flex-col md:flex-row">
        
        {/* Transcript Area */}
        <section className="flex-1 flex flex-col border border-[var(--foreground)]/20 bg-black/60 p-4 rounded-sm relative overflow-hidden backdrop-blur-sm">
          <h2 className="text-xs uppercase opacity-50 mb-4 sticky top-0 tracking-widest">[TRANSCRIPT_LOG]</h2>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {transcript.map((entry) => (
              <div 
                key={entry.id} 
                className="animate-anti-gravity p-4 border-l-2 border-[var(--foreground)] bg-[var(--foreground)]/5 text-sm shadow-[0_4px_12px_rgba(0,255,204,0.05)]"
              >
                {entry.text}
              </div>
            ))}
            {transcript.length === 0 && (
              <div className="opacity-30 italic text-xs">Waiting for audio input...</div>
            )}
            <div ref={transcriptEndRef} />
          </div>
        </section>

        {/* Output Area */}
        <section className="md:w-1/3 flex flex-col border border-[var(--accent-green)]/20 bg-black/60 p-4 rounded-sm backdrop-blur-sm">
          <h2 className="text-xs uppercase opacity-50 mb-4 tracking-widest">[LLM_RESPONSE]</h2>
          <div className="flex-1 overflow-y-auto p-2 bg-black/40 border border-white/5 font-mono text-sm">
            {isGenerating && !generatedResponse && (
              <span className="animate-pulse text-[var(--accent-green)]/70">PROCESSING_INFERENCE...</span>
            )}
            {generatedResponse && (
              <div className="text-[var(--accent-green)] leading-relaxed whitespace-pre-wrap">
                {generatedResponse}
                <span className="animate-pulse inline-block ml-1">_</span>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Controls */}
      <footer className="mt-8 flex flex-col sm:flex-row justify-center gap-6">
        <button
          onClick={toggleListening}
          className={`px-8 py-4 uppercase font-bold tracking-wider rounded-sm transition-all duration-100 active:translate-y-1 active:shadow-none shadow-[0_4px_0_0_rgba(0,255,204,0.4)] border border-[var(--foreground)]/50
            ${isListening ? 'bg-red-900/40 text-red-400 border-red-500/50 shadow-[0_4px_0_0_rgba(239,68,68,0.5)] hover:bg-red-900/60' : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20 text-[var(--foreground)]'}
          `}
        >
          {isListening ? 'HALT_AUDIO' : 'INITIALIZE_AUDIO'}
        </button>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || transcript.length === 0}
          className="px-8 py-4 uppercase font-bold tracking-wider rounded-sm bg-[var(--accent-green)]/10 hover:bg-[var(--accent-green)]/20 border border-[var(--accent-green)]/50 transition-all duration-100 active:translate-y-1 active:shadow-none shadow-[0_4px_0_0_rgba(0,255,0,0.4)] text-[var(--accent-green)] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[var(--accent-green)]/10 disabled:active:translate-y-0 disabled:active:shadow-[0_4px_0_0_rgba(0,255,0,0.4)]"
        >
          EXECUTE_RESPONSE_PROTOCOL
        </button>
      </footer>
    </main>
  );
}
