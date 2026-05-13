import { useState } from 'react';

const SYSTEM_PROMPT = "You are an elite corporate liaison. Read the transcript. Generate a concise, highly professional 2-sentence response that allows the user to agree with the consensus and politely defer complex questions to an offline email. Use appropriate corporate terminology.";

export function useOllama() {
  const [generatedResponse, setGeneratedResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const generateResponse = async (transcriptText: string) => {
    setIsGenerating(true);
    setGeneratedResponse('');

    try {
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3.2',
          prompt: `${SYSTEM_PROMPT}\nTranscript: ${transcriptText}`,
          stream: true,
          options: {
            temperature: 0.3,
            top_p: 0.9,
          },
        }),
      });

      if (!response.body) throw new Error('ReadableStream not yet supported in this browser.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // The API returns NDJSON (newline-delimited JSON)
        const lines = chunk.split('\n').filter((line) => line.trim() !== '');
        
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              setGeneratedResponse((prev) => prev + parsed.response);
            }
          } catch (e) {
            console.error('Error parsing JSON chunk', e);
          }
        }
      }
    } catch (error) {
      console.error('Error generating response:', error);
      setGeneratedResponse('ERROR: Unable to connect to local Ollama instance on port 11434.');
    } finally {
      setIsGenerating(false);
    }
  };

  return { generatedResponse, isGenerating, generateResponse };
}
