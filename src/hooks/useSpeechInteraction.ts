import { useState, useEffect, useRef, useCallback } from 'react';

// Browser Web Speech API type declaration shim
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export interface VoiceCommandMatch {
  action: 'next' | 'previous' | 'repeat' | 'answer' | 'pause' | 'resume' | 'unknown';
  payload?: any;
  rawText: string;
}

export function useSpeechInteraction(onCommand?: (match: VoiceCommandMatch) => void) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  useEffect(() => {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      setIsSupported(true);
      try {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          isListeningRef.current = true;
          setErrorMessage(null);
        };

        recognition.onerror = (event: any) => {
          console.warn('SpeechRecognition error:', event.error);
          if (event.error !== 'no-speech') {
            setErrorMessage(`Microphone error: ${event.error}`);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          isListeningRef.current = false;
        };

        recognition.onresult = (event: any) => {
          let currentInterim = '';
          let finalSpoken = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const piece = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalSpoken += piece;
            } else {
              currentInterim += piece;
            }
          }

          if (currentInterim) {
            setInterimTranscript(currentInterim);
          }

          if (finalSpoken) {
            const cleanText = finalSpoken.trim().toLowerCase();
            setTranscript(cleanText);
            setInterimTranscript('');

            // Parse commands:
            if (onCommand) {
              if (
                cleanText.includes('next') ||
                cleanText.includes('forward') ||
                cleanText.includes('continue')
              ) {
                onCommand({ action: 'next', rawText: cleanText });
              } else if (
                cleanText.includes('back') ||
                cleanText.includes('previous') ||
                cleanText.includes('prior')
              ) {
                onCommand({ action: 'previous', rawText: cleanText });
              } else if (
                cleanText.includes('repeat') ||
                cleanText.includes('again') ||
                cleanText.includes('replay')
              ) {
                onCommand({ action: 'repeat', rawText: cleanText });
              } else if (
                cleanText.includes('pause') ||
                cleanText.includes('stop') ||
                cleanText.includes('hold')
              ) {
                onCommand({ action: 'pause', rawText: cleanText });
              } else if (
                cleanText.includes('resume') ||
                cleanText.includes('start') ||
                cleanText.includes('play')
              ) {
                onCommand({ action: 'resume', rawText: cleanText });
              } else {
                // Check if user answered option (e.g. "option a", "first", "one", "ten", "b", etc.)
                onCommand({ action: 'answer', rawText: cleanText, payload: cleanText });
              }
            }
          }
        };

        recognitionRef.current = recognition;
      } catch (err: any) {
        console.warn('SpeechRecognition init failed:', err);
        setIsSupported(false);
      }
    } else {
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [onCommand]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListeningRef.current) return;
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('Could not start speech recognition:', err);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListeningRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.warn('Could not stop speech recognition:', err);
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    toggleListening,
  };
}
