import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';

const speechKey = import.meta.env.VITE_AZURE_SPEECH_KEY;
const speechRegion = import.meta.env.VITE_AZURE_SPEECH_REGION;
const customEndpoint = import.meta.env.VITE_AZURE_SPEECH_ENDPOINT;

/**
 * Check if the Speech Service is configured
 */
export function isConfigured() {
  return speechKey && speechKey !== 'your_speech_key_here' && speechRegion;
}

/**
 * Create Speech Config for Azure Speech Service
 */
function createSpeechConfig() {
  if (!isConfigured()) {
    throw new Error('Azure Speech Service is not configured. Please update your .env file.');
  }

  let speechConfig;
  
  if (customEndpoint) {
    speechConfig = SpeechSDK.SpeechConfig.fromEndpoint(
      new URL(customEndpoint),
      speechKey
    );
  } else {
    speechConfig = SpeechSDK.SpeechConfig.fromSubscription(speechKey, speechRegion);
  }

  return speechConfig;
}

/**
 * Speech to Text - Start continuous recognition
 * @param {string} language - Language code (e.g., 'en-US')
 * @param {function} onRecognizing - Callback for interim results
 * @param {function} onRecognized - Callback for final results
 * @param {function} onError - Callback for errors
 * @returns {object} - Object with stop() method
 */
export function startSpeechToText(language, onRecognizing, onRecognized, onError) {
  const speechConfig = createSpeechConfig();
  speechConfig.speechRecognitionLanguage = language;

  const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
  const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);

  recognizer.recognizing = (s, e) => {
    if (e.result.reason === SpeechSDK.ResultReason.RecognizingSpeech) {
      onRecognizing(e.result.text);
    }
  };

  recognizer.recognized = (s, e) => {
    if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
      onRecognized(e.result.text);
    } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
      console.log('No speech could be recognized');
    }
  };

  recognizer.canceled = (s, e) => {
    if (e.reason === SpeechSDK.CancellationReason.Error) {
      onError(`Error: ${e.errorDetails}`);
    }
    recognizer.stopContinuousRecognitionAsync();
  };

  recognizer.sessionStopped = () => {
    recognizer.stopContinuousRecognitionAsync();
  };

  recognizer.startContinuousRecognitionAsync(
    () => console.log('Speech recognition started'),
    (err) => onError(`Could not start recognition: ${err}`)
  );

  return {
    stop: () => {
      return new Promise((resolve, reject) => {
        recognizer.stopContinuousRecognitionAsync(
          () => {
            recognizer.close();
            resolve();
          },
          (err) => reject(err)
        );
      });
    }
  };
}

/**
 * Text to Speech - Synthesize text to audio
 * @param {string} text - Text to synthesize
 * @param {string} voiceName - Voice name (e.g., 'en-US-JennyNeural')
 * @param {function} onStart - Callback when synthesis starts
 * @param {function} onComplete - Callback when synthesis completes
 * @param {function} onError - Callback for errors
 * @returns {object} - Object with stop() method
 */
export function textToSpeech(text, voiceName, onStart, onComplete, onError) {
  const speechConfig = createSpeechConfig();
  speechConfig.speechSynthesisVoiceName = voiceName;

  const audioConfig = SpeechSDK.AudioConfig.fromDefaultSpeakerOutput();
  const synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, audioConfig);

  onStart();

  synthesizer.speakTextAsync(
    text,
    (result) => {
      if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
        onComplete();
      } else {
        onError(`Synthesis failed: ${result.errorDetails}`);
      }
      synthesizer.close();
    },
    (err) => {
      onError(`Error: ${err}`);
      synthesizer.close();
    }
  );

  return {
    stop: () => {
      synthesizer.close();
    }
  };
}

/**
 * Available languages for Speech-to-Text
 */
export const sttLanguages = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'en-AU', name: 'English (Australia)' },
  { code: 'en-IN', name: 'English (India)' },
  { code: 'es-ES', name: 'Spanish (Spain)' },
  { code: 'es-MX', name: 'Spanish (Mexico)' },
  { code: 'fr-FR', name: 'French (France)' },
  { code: 'de-DE', name: 'German' },
  { code: 'it-IT', name: 'Italian' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'zh-CN', name: 'Chinese (Mandarin)' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'ko-KR', name: 'Korean' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'ar-SA', name: 'Arabic (Saudi)' },
  { code: 'ru-RU', name: 'Russian' },
];

/**
 * Available voices for Text-to-Speech (Neural voices)
 */
export const ttsVoices = [
  { name: 'en-US-JennyNeural', label: 'Jenny (US Female)' },
  { name: 'en-US-GuyNeural', label: 'Guy (US Male)' },
  { name: 'en-US-AriaNeural', label: 'Aria (US Female)' },
  { name: 'en-US-DavisNeural', label: 'Davis (US Male)' },
  { name: 'en-GB-SoniaNeural', label: 'Sonia (UK Female)' },
  { name: 'en-GB-RyanNeural', label: 'Ryan (UK Male)' },
  { name: 'en-AU-NatashaNeural', label: 'Natasha (AU Female)' },
  { name: 'en-IN-NeerjaNeural', label: 'Neerja (India Female)' },
  { name: 'es-ES-ElviraNeural', label: 'Elvira (Spanish Female)' },
  { name: 'es-MX-DaliaNeural', label: 'Dalia (Mexican Female)' },
  { name: 'fr-FR-DeniseNeural', label: 'Denise (French Female)' },
  { name: 'de-DE-KatjaNeural', label: 'Katja (German Female)' },
  { name: 'it-IT-ElsaNeural', label: 'Elsa (Italian Female)' },
  { name: 'pt-BR-FranciscaNeural', label: 'Francisca (Brazilian Female)' },
  { name: 'zh-CN-XiaoxiaoNeural', label: 'Xiaoxiao (Chinese Female)' },
  { name: 'ja-JP-NanamiNeural', label: 'Nanami (Japanese Female)' },
  { name: 'ko-KR-SunHiNeural', label: 'SunHi (Korean Female)' },
  { name: 'hi-IN-SwaraNeural', label: 'Swara (Hindi Female)' },
];
