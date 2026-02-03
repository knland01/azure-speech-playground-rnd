# Azure Speech Playground 🎤

A simple, lightweight React application to test Azure Speech Service functionality including:
- **Speech-to-Text (STT)**: Convert spoken words into text in real-time
- **Text-to-Speech (TTS)**: Convert text into natural-sounding speech

![React](https://img.shields.io/badge/React-18.2-blue)
![Vite](https://img.shields.io/badge/Vite-5.0-purple)
![Azure Speech](https://img.shields.io/badge/Azure-Speech%20Service-0078D4)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Download |
|-------------|---------|----------|
| Node.js | 18.x or higher | [nodejs.org](https://nodejs.org/) |
| npm | 9.x or higher | Included with Node.js |
| Git | Latest | [git-scm.com](https://git-scm.com/) |

You'll also need:
- An **Azure account** with an active subscription ([Create one free](https://azure.microsoft.com/free/))
- An **Azure Speech Service** resource with API keys enabled

## 🚀 Quick Start

### Step 1: Clone the Repository

```bash
git clone https://github.com/AzureAiDevs/azure-speech-playground.git
cd azure-speech-playground
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Create Azure Speech Service Resource

1. Go to the [Azure Portal](https://portal.azure.com)
2. Click **Create a resource** → Search for **Speech**
3. Select **Speech** and click **Create**
4. Fill in the details:
   - **Subscription**: Select your Azure subscription
   - **Resource group**: Create new or select existing
   - **Region**: Choose a region (e.g., `East US`)
   - **Name**: Give your resource a unique name
   - **Pricing tier**: Select `Free F0` (for testing) or `Standard S0`
5. Click **Review + create** → **Create**
6. Once deployed, go to **Keys and Endpoint**
7. Copy **Key 1** and note the **Region**

### Step 4: Configure Environment Variables

Create a `.env` file by copying the example:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit the `.env` file with your Azure credentials:

```env
# Azure Speech Service Configuration
VITE_AZURE_SPEECH_KEY=your_actual_speech_key_here
VITE_AZURE_SPEECH_REGION=eastus

# Optional: Custom endpoint (leave empty for default)
VITE_AZURE_SPEECH_ENDPOINT=

# Default language for Speech Recognition
VITE_DEFAULT_LANGUAGE=en-US
```

> ⚠️ **Important**: Never commit your `.env` file! It's already in `.gitignore` for your protection.

### Step 5: Run the Application

```bash
npm run dev
```

Open your browser and navigate to: **http://localhost:3000**

## ✨ Features

### Speech-to-Text (STT)
- 🎙️ Real-time speech recognition
- 🌍 Support for 16+ languages
- 📝 Interim results display while speaking
- 🗑️ Clear transcript functionality

### Text-to-Speech (TTS)
- 🗣️ 18+ neural voices available
- 🌐 Multiple languages and accents
- 🔊 Natural-sounding speech synthesis
- ⏹️ Stop playback control

## 🌍 Supported Languages

### Speech-to-Text Languages
| Language | Code | Language | Code |
|----------|------|----------|------|
| English (US) | en-US | Chinese (Mandarin) | zh-CN |
| English (UK) | en-GB | Japanese | ja-JP |
| Spanish (Spain) | es-ES | Korean | ko-KR |
| Spanish (Mexico) | es-MX | Hindi | hi-IN |
| French | fr-FR | Arabic | ar-SA |
| German | de-DE | Russian | ru-RU |
| Italian | it-IT | Portuguese (Brazil) | pt-BR |

### Text-to-Speech Voices
- Multiple neural voices per language
- Male and female voice options
- Various regional accents and styles

## 📁 Project Structure

```
azure-speech-playground/
├── src/
│   ├── App.jsx           # Main React component with UI
│   ├── main.jsx          # Application entry point
│   ├── speechService.js  # Azure Speech SDK wrapper functions
│   └── styles.css        # Application styles
├── .env                  # Your environment variables (not committed)
├── .env.example          # Template for environment variables
├── .gitignore            # Git ignore rules
├── index.html            # HTML template
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
└── README.md             # This file
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm install` | Install all dependencies |
| `npm run dev` | Start development server at http://localhost:3000 |
| `npm run build` | Build for production (output in `dist/`) |
| `npm run preview` | Preview the production build locally |

## 🔧 Troubleshooting

### ❌ "Please configure your Azure Speech Service credentials"

**Cause**: Missing or invalid `.env` configuration.

**Solution**:
1. Ensure `.env` file exists in project root
2. Verify `VITE_AZURE_SPEECH_KEY` has your actual key (not the placeholder)
3. Verify `VITE_AZURE_SPEECH_REGION` matches your Azure resource region
4. Restart the dev server after changing `.env`

### ❌ "Keys and Endpoint" not visible in Azure Portal

**Cause**: Your Azure Speech resource has local authentication disabled (common with Azure AI Foundry resources).

**Solution**:
1. Create a standalone Speech Service resource (not through AI Foundry)
2. Or contact your Azure administrator to enable local authentication
3. Use Azure CLI: `az cognitiveservices account keys list --name <resource-name> --resource-group <rg-name>`

### ❌ Microphone not working

**Cause**: Browser permissions or hardware issues.

**Solution**:
1. Click the lock icon in your browser's address bar
2. Ensure **Microphone** is set to **Allow**
3. Check that no other application is using the microphone
4. Try using **Chrome** or **Edge** for best compatibility

### ❌ Speech recognition returns errors

**Cause**: Invalid credentials or quota exceeded.

**Solution**:
1. Double-check your Speech key is correct
2. Verify the region matches your Azure resource exactly
3. Check your Azure subscription has available quota
4. Try regenerating the key in Azure Portal

### ❌ "vite is not recognized" error

**Cause**: Dependencies not installed.

**Solution**:
```bash
npm install
npm run dev
```

## 🔐 Security Best Practices

- ✅ **Never commit** your `.env` file (it's in `.gitignore`)
- ✅ **Use `.env.example`** as a template for team members
- ✅ **Rotate keys** periodically in Azure Portal
- ✅ **Use environment variables** in production deployments
- ❌ **Never hardcode** API keys in source code

## 📚 Resources

- [Azure Speech Service Documentation](https://docs.microsoft.com/azure/cognitive-services/speech-service/)
- [Speech SDK for JavaScript](https://docs.microsoft.com/javascript/api/microsoft-cognitiveservices-speech-sdk/)
- [Supported Languages & Voices](https://docs.microsoft.com/azure/cognitive-services/speech-service/language-support)
- [Azure Speech Pricing](https://azure.microsoft.com/pricing/details/cognitive-services/speech-services/)
- [Vite Documentation](https://vitejs.dev/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Made with ❤️ using Azure AI Services
