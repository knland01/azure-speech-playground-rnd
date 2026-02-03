# Azure Speech Playground 🎤

A simple, lightweight React application to test Azure Speech Service functionality including:
- **Speech-to-Text (STT)**: Convert spoken words into text
- **Text-to-Speech (TTS)**: Convert text into natural-sounding speech

## Prerequisites

- Node.js 18+ installed
- An Azure account with an active subscription
- Azure Speech Service resource created

## Setup

### 1. Clone and Install Dependencies

```bash
cd azure-speech-playground
npm install
```

### 2. Configure Azure Speech Service

1. Go to the [Azure Portal](https://portal.azure.com)
2. Create a new **Speech Service** resource (or use an existing one)
3. Navigate to **Keys and Endpoint**
4. Copy **Key 1** (or Key 2) and the **Region**

### 3. Update Environment Variables

Edit the `.env` file in the project root:

```env
VITE_AZURE_SPEECH_KEY=your_actual_speech_key_here
VITE_AZURE_SPEECH_REGION=eastus
```

Replace `your_actual_speech_key_here` with your actual Azure Speech key.

### 4. Run the Application

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Features

### Speech-to-Text (STT)
- Real-time speech recognition
- Support for 16+ languages
- Interim results display while speaking
- Clear transcript functionality

### Text-to-Speech (TTS)
- 18+ neural voices available
- Multiple languages and accents
- Natural-sounding speech synthesis
- Stop playback control

## Supported Languages

### Speech-to-Text
- English (US, UK, Australia, India)
- Spanish (Spain, Mexico)
- French, German, Italian
- Portuguese (Brazil)
- Chinese (Mandarin), Japanese, Korean
- Hindi, Arabic, Russian

### Text-to-Speech Voices
- Multiple neural voices per language
- Male and female options
- Various regional accents

## Project Structure

```
azure-speech-playground/
├── src/
│   ├── App.jsx           # Main React component
│   ├── main.jsx          # Application entry point
│   ├── speechService.js  # Azure Speech SDK wrapper
│   └── styles.css        # Application styles
├── .env                  # Environment variables (create from .env.example)
├── .env.example          # Example environment file
├── index.html            # HTML template
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
└── README.md             # This file
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Troubleshooting

### "Please configure your Azure Speech Service credentials"
Make sure your `.env` file has valid values for `VITE_AZURE_SPEECH_KEY` and `VITE_AZURE_SPEECH_REGION`.

### Microphone not working
- Ensure your browser has microphone permissions
- Check that no other application is using the microphone
- Try using Chrome or Edge for best compatibility

### Speech recognition errors
- Verify your Azure Speech key is correct
- Check that the region matches your Speech resource
- Ensure you have available quota in your Azure subscription

## Resources

- [Azure Speech Service Documentation](https://docs.microsoft.com/azure/cognitive-services/speech-service/)
- [Speech SDK for JavaScript](https://docs.microsoft.com/javascript/api/microsoft-cognitiveservices-speech-sdk/)
- [Supported Languages](https://docs.microsoft.com/azure/cognitive-services/speech-service/language-support)

## License

MIT
