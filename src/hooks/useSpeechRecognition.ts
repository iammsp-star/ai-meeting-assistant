import { useState, useEffect, useCallback, useRef } from 'react';

export interface TranscriptEntry {
  id: string;
  text: string;
  timestamp: number;
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(isListening);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          let latestText = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              latestText += event.results[i][0].transcript;
            }
          }
          if (latestText.trim()) {
            setTranscript((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                text: latestText.trim(),
                timestamp: Date.now(),
              },
            ]);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          // These errors cannot recover by themselves, so stop the auto-restart loop
          if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) {
            isListeningRef.current = false;
            setIsListening(false);
          }
        };

        // Auto restart if it stops, unless manually stopped
        recognitionRef.current.onend = () => {
          if (isListeningRef.current) {
            try {
              recognitionRef.current?.start();
            } catch (err) {
              console.error('Failed to restart recognition', err);
            }
          }
        };
      } else {
        console.warn('Speech Recognition API not supported in this browser.');
      }
    }

    return () => {
      // Prevent onend from restarting recognition after unmount
      isListeningRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []); // Run only once to setup the instance

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) {
      console.warn('Speech Recognition API not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error('Failed to start recognition', err);
      }
    }
  }, [isListening]);

  return { isListening, transcript, toggleListening };
}
