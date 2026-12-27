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

      if (!response.ok) {
        const details = await response.json().catch(() => null);
        setGeneratedResponse(`ERROR: Ollama returned ${response.status}. ${details?.error ?? ''}`.trim());
        return;
      }

      if (!response.body) throw new Error('ReadableStream not yet supported in this browser.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

        // The API returns NDJSON (newline-delimited JSON). A network chunk can end
        // mid-line, so keep the incomplete tail until the rest of it arrives.
        const lines = buffer.split('\n');
        buffer = done ? '' : lines.pop() ?? '';

        for (const line of lines) {
          if (line.trim() === '') continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              setGeneratedResponse((prev) => prev + parsed.response);
            }
          } catch (e) {
            console.error('Error parsing JSON chunk', e);
          }
        }

        if (done) break;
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
