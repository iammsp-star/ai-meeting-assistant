# AI Meeting Assistant

A privacy-first, local web application that listens to online meetings and generates professional, corporate-appropriate responses on command when you are called upon. Built with Next.js, Tailwind CSS, the native Web Speech API, and local LLM inference via Ollama.

## Features
- **Continuous Transcription**: Real-time speech-to-text capturing the meeting context directly in the browser.
- **On-Demand Generation**: A single-click trigger to generate a contextual, professional corporate response based on the last 500 words.
- **Privacy-First Execution**: All transcription and LLM inference happens locally. No data is sent to external cloud APIs like OpenAI or Anthropic.
- **CMD-Inspired Aesthetic**: A strict monochromatic dark mode with floating "anti-gravity" transcript blocks and 3D terminal buttons.

## Prerequisites
1. **Node.js** (v18+)
2. **Ollama**: You must have [Ollama](https://ollama.com/) installed to run the local LLM.
3. **Google Chrome or Microsoft Edge**: Required for full native support of the `window.SpeechRecognition` API.

## Setup Instructions

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Start the local LLM via Ollama:**
   You need to pull and run the `llama3.2` model. Open a terminal and run:
   ```bash
   ollama run llama3.2
   ```
   *Note: If the application fails to connect to Ollama from the browser due to CORS issues, you may need to start the Ollama daemon with wildcard origins:*
   ```bash
   OLLAMA_ORIGINS="*" ollama serve
   ```

3. **Start the Next.js development server:**
   ```bash
   npm run dev
   ```

4. **Open the Application:**
   Navigate to [http://localhost:3000](http://localhost:3000) in Chrome/Edge.

## Usage
1. Click **INITIALIZE AUDIO** and grant microphone permissions when prompted.
2. The app will begin transcribing your meeting audio in real-time.
3. When you are asked a question or need to respond, click **EXECUTE RESPONSE PROTOCOL**.
4. The application will securely process the recent transcript context through your local Ollama instance and stream a highly professional, 2-sentence corporate response designed to agree with the consensus and politely defer complex questions to offline channels.
