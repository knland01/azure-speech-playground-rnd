import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk'; 
// imports Azure Speech SDK module - puts everything under SpeechSDK namespace
// ... so you can call SpeechSDK.SpeechConfig, SpeechSDK.SpeechRecognizer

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
function createSpeechConfig() {  // Helper function = build Speech SDK config object
  if (!isConfigured()) {
    throw new Error('Azure Speech Service is not configured. Please update your .env file.'); 
  } // throws error if .env vars aren't set - avoids calling SDK with missing credentials

  let speechConfig; // declares variable that will hold the config object.
  
  if (customEndpoint) {  // if a custom endpoint was declared -- then use it
    speechConfig = SpeechSDK.SpeechConfig.fromEndpoint(
      new URL(customEndpoint),
      speechKey
    );
  } else {
    speechConfig = SpeechSDK.SpeechConfig.fromSubscription(speechKey, speechRegion);
  }

  return speechConfig; // returns the created config object
}

/**
 * Speech to Text - Start continuous recognition
 * @param {string} language - Language code (e.g., 'en-US')
 * @param {function} onRecognizing - Callback for interim results
 * @param {function} onRecognized - Callback for final results
 * @param {function} onError - Callback for errors
 * @returns {object} - Object with stop() method
 */

// [BELOW] exports a function that starts continuous speech recognition from the microphone.
export function startSpeechToText(language, onRecognizing, onRecognized, onError) { 
  const speechConfig = createSpeechConfig();  // builds the Speech SDK config 
  speechConfig.speechRecognitionLanguage = language; // whatever language is selected in the dropdown menu

  const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput(); // use the computer's default microphone
  const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig); 
  // ... Creates a speech recognizer that combines speechConfig & audioConfig

// -----------------------------------------------------------------------------------------------------------------  
// Registers a handler for the recognizing event: 
// ... this fires while the user is still speaking, producing partial results (interim text)
  recognizer.recognizing = (s, e) => {
    // console.log("recognizing reason:", e.result.reason, "text:", e.result.text);
    if (e.result.reason === SpeechSDK.ResultReason.RecognizingSpeech) {  // checks that SDK in "currently recognizing speech" state
      onRecognizing(e.result.text);  // calls your callback (onRecognizing) with the interim text, so the UI can display the "live" transcript
    }
  };

// -----------------------------------------------------------------------------------------------------------------
// Registers a handler for the recognized event: fires when the recognizer has a final result for a phrase/segment
  recognizer.recognized = (s, e) => {
    // console.log("recognized reason:", e.result.reason, "text:", e.result.text);

    if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) { // if the SDK successfully recognized speech and produced final text...
      onRecognized(e.result.text);          // ... send that final text to your onRecognized callback (your UI appends it to the transcript)
    } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) { 
      console.log('No speech could be recognized');
    }
  };

  recognizer.canceled = (s, e) => {
    // console.log("canceled reason:", e.reason, "error:", e.errorDetails, "code:", e.errorCode);

    if (e.reason === SpeechSDK.CancellationReason.Error) {
      onError(`Error: ${e.errorDetails}`);
    }
    recognizer.stopContinuousRecognitionAsync();
  };

  recognizer.sessionStopped = () => {
    recognizer.stopContinuousRecognitionAsync();
  };

  // Begins continuous mic listening. "Continuous" means it keeps listening until you stop it.
  recognizer.startContinuousRecognitionAsync(
    () => console.log('Speech recognition started'),
    (err) => onError(`Could not start recognition: ${err}`)
  );

  return {
    stop: () => {
      // Azure Speech SDK uses callback-based asynb APIs - but modern React code prefers async / await 
      // ... mismatched styles ---> wrap callbacks in a Promise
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
  speechConfig.speechSynthesisVoiceName = voiceName; // determined from voice dropdown menu in UI

  const audioConfig = SpeechSDK.AudioConfig.fromDefaultSpeakerOutput();    // use the default computer speakers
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
