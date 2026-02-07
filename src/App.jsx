import React, { useState, useRef } from 'react'; // Pulls React + two React hooks: useState, useRef
// useState: lets the component store values that change over time (and re-render the UI)
// useRef: lets you store a value that persists across renders without triggering a re-render 
// ...     - good for "handles" to external objects like recognizers.
import {
  isConfigured,                  // checks if Azure keys/region exist in .env
  startSpeechToText,             // starts microphone + recognition, returns something you can stop 
  textToSpeech,                  // speaks text using a voce
  sttLanguages,                  // list of language options for STT dropdown
  ttsVoices,                     // list of voice options for TTS dropdown
} from './speechService';

function App() {                 // React functional component. Everything inside runs on each render.
 // STT State
  const [isRecording, setIsRecording] = useState(false);           // Tracks whether recording is currently active.
  const [transcript, setTranscript] = useState('');                // Stores finalized recognized speech that you want to keep.
  const [interimTranscript, setInterimTranscript] = useState('');  // Stores "partial" speech results while the user is still talking.
  const [sttLanguage, setSttLanguage] = useState(
    import.meta.env.VITE_DEFAULT_LANGUAGE || 'en-US'
  );                                                               // Chosen language for STT (reads .env VITE_DEFAULT_LANGUAGE, else 'en-US')
  const recognizerRef = useRef(null);                              // Ref to store the STT recognizer "controller" returned by startSpeechToText.
                                                                   // .... Use this to stop recognition later w/out losing the reference on re-render

  // TTS State
  const [ttsText, setTtsText] = useState('Hello! Welcome to Azure Speech Playground. This is a test of the text-to-speech functionality.'); 
  const [selectedVoice, setSelectedVoice] = useState('en-US-JennyNeural');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthesizerRef = useRef(null);

  // Status messages
  const [sttStatus, setSttStatus] = useState(null);                // These hold objects {type: 'error' | 'info' | 'success', message: '...'} 
  const [ttsStatus, setTtsStatus] = useState(null);

  const configured = isConfigured();                // Runs every render - boolean used to show/hide warning banner, disable buttons if keys are missing.

  // Speech to Text handlers
  const handleStartRecording = () => {
    if (!configured) {
      setSttStatus({ type: 'error', message: 'Please configure your Azure Speech Service credentials in the .env file.' });
      return;
    }

    setTranscript('');
    setInterimTranscript('');
    setSttStatus(null);

    try {
      recognizerRef.current = startSpeechToText(
        sttLanguage,
        (interim) => setInterimTranscript(interim),
        (final) => {
          setTranscript((prev) => (prev ? prev + ' ' + final : final));
          setInterimTranscript('');
        },
        (error) => {
          setSttStatus({ type: 'error', message: error });
          setIsRecording(false);
        }
      );
      setIsRecording(true);
      setSttStatus({ type: 'info', message: 'Listening... Speak into your microphone.' });
    } catch (err) {
      setSttStatus({ type: 'error', message: err.message });
    }
  };

  const handleStopRecording = async () => {
    if (recognizerRef.current) {
      try {
        await recognizerRef.current.stop();
        recognizerRef.current = null;
        setIsRecording(false);
        setSttStatus({ type: 'success', message: 'Recording stopped.' });
      } catch (err) {
        setSttStatus({ type: 'error', message: `Error stopping: ${err}` });
      }
    }
  };

  const handleClearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    setSttStatus(null);
  };

  // Text to Speech handlers
  const handleSpeak = () => {
    if (!configured) {
      setTtsStatus({ type: 'error', message: 'Please configure your Azure Speech Service credentials in the .env file.' });
      return;
    }

    if (!ttsText.trim()) {
      setTtsStatus({ type: 'error', message: 'Please enter some text to speak.' });
      return;
    }

    setTtsStatus(null);

    try {
      synthesizerRef.current = textToSpeech(
        ttsText,
        selectedVoice,
        () => {
          setIsSpeaking(true);
          setTtsStatus({ type: 'info', message: 'Speaking...' });
        },
        () => {
          setIsSpeaking(false);
          setTtsStatus({ type: 'success', message: 'Finished speaking.' });
        },
        (error) => {
          setIsSpeaking(false);
          setTtsStatus({ type: 'error', message: error });
        }
      );
    } catch (err) {
      setTtsStatus({ type: 'error', message: err.message });
    }
  };

  const handleStopSpeaking = () => {
    if (synthesizerRef.current) {
      synthesizerRef.current.stop();
      synthesizerRef.current = null;
      setIsSpeaking(false);
      setTtsStatus({ type: 'info', message: 'Stopped speaking.' });
    }
  };

  return (
    <div className="container">
      <h1>🎤 Azure Speech Playground</h1>

      {!configured && (
        <div className="config-warning">
          <strong>⚠️ Configuration Required:</strong> Please update your <code>.env</code> file with your Azure Speech Service credentials.
          <br />
          Set <code>VITE_AZURE_SPEECH_KEY</code> and <code>VITE_AZURE_SPEECH_REGION</code> to get started.
        </div>
      )}

      {/* Speech to Text Section */}
      <div className="card">
        <h2>
          <span className="icon">🎙️</span>
          Speech to Text (STT)
        </h2>

        <div className="stt-controls">
          <select
            className="language-select"
            value={sttLanguage}
            onChange={(e) => setSttLanguage(e.target.value)}
            disabled={isRecording}
          >
            {sttLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>

          {!isRecording ? (
            <button
              className="btn btn-primary"
              onClick={handleStartRecording}
              disabled={!configured}
            >
              🎤 Start Recording
            </button>
          ) : (
            <button className="btn btn-danger" onClick={handleStopRecording}>
              ⏹️ Stop Recording
            </button>
          )}

          <button
            className="btn btn-secondary"
            onClick={handleClearTranscript}
            disabled={isRecording || (!transcript && !interimTranscript)}
          >
            🗑️ Clear
          </button>

          {isRecording && (
            <div className="recording-indicator">
              <span className="recording-dot"></span>
              Recording...
            </div>
          )}
        </div>

        <div className={`transcript-box ${!transcript && !interimTranscript ? 'empty' : ''}`}>
          {transcript || interimTranscript ? (
            <>
              {transcript}
              {interimTranscript && (
                <span style={{ color: '#999' }}> {interimTranscript}</span>
              )}
            </>
          ) : (
            'Your transcribed text will appear here...'
          )}
        </div>

        {sttStatus && (
          <div className={`status ${sttStatus.type}`}>{sttStatus.message}</div>
        )}
      </div>

      {/* Text to Speech Section */}
      <div className="card">
        <h2>
          <span className="icon">🔊</span>
          Text to Speech (TTS)
        </h2>

        <textarea
          className="tts-input"
          value={ttsText}
          onChange={(e) => setTtsText(e.target.value)}
          placeholder="Enter text to convert to speech..."
          disabled={isSpeaking}
        />

        <div className="tts-controls">
          <select
            className="voice-select"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            disabled={isSpeaking}
          >
            {ttsVoices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.label}
              </option>
            ))}
          </select>

          {!isSpeaking ? (
            <button
              className="btn btn-primary"
              onClick={handleSpeak}
              disabled={!configured || !ttsText.trim()}
            >
              🔊 Speak
            </button>
          ) : (
            <button className="btn btn-danger" onClick={handleStopSpeaking}>
              ⏹️ Stop
            </button>
          )}
        </div>

        {ttsStatus && (
          <div className={`status ${ttsStatus.type}`}>{ttsStatus.message}</div>
        )}
      </div>

      <div className="footer">
        <p>
          Powered by{' '}
          <a
            href="https://azure.microsoft.com/services/cognitive-services/speech-services/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Azure Cognitive Services - Speech Service
          </a>
        </p>
      </div>
    </div>
  );
}

export default App;
