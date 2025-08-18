# ReadAssist - Voice Reading Assistant

A Chrome extension that provides real-time voice-to-text highlighting with premium text-to-speech capabilities.

## ✨ Features

- **Real-time Voice Recognition**: Listen to users read selected text and highlight words as they speak
- **Smooth Word Highlighting**: Beautiful animations with customizable colors and transition speeds
- **Premium TTS**: High-quality text-to-speech using Web Speech API (with optional ElevenLabs integration)
- **Smart Word Matching**: Accurate speech-to-text synchronization
- **Customizable Settings**: Adjust highlighting colors, transition speeds, and voice preferences
- **Responsive Design**: Works on all screen sizes with dark mode support
- **Accessibility**: High contrast mode and keyboard navigation support

## 🚀 Installation

### Method 1: Load Unpacked Extension
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the `new_ReadAssist` folder
5. The ReadAssist icon will appear in your Chrome toolbar

### Method 2: From Source
1. Ensure all files are in the correct directory structure
2. Follow Method 1 steps above

## 📖 Usage

### Basic Workflow
1. **Select Text**: Highlight any text on a webpage
2. **Start Listening**: Click the "Start Listening" button and read the text aloud
3. **Watch Highlights**: Words will be highlighted in real-time as you speak them
4. **Listen Back**: Use "Read to Me" to hear the selected text with TTS
5. **Customize**: Access settings through the extension popup

### Controls
- **🎤 Start Listening**: Begin voice recognition and word highlighting
- **🔊 Read to Me**: Use TTS to read the selected text
- **🗑️ Clear**: Remove all highlights and reset the selection
- **⚙️ Settings**: Click the extension icon to access configuration options

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript, CSS3 with smooth animations
- **Speech Recognition**: Web Speech API (webkitSpeechRecognition)
- **Text-to-Speech**: Web Speech API + ElevenLabs (optional)
- **Storage**: Chrome Storage API for settings persistence
- **Architecture**: Chrome Extension Manifest V3
- **Styling**: Modern CSS with gradients, animations, and responsive design

## ⚙️ Configuration

### Highlighting Settings
- **Highlight Color**: Customize the color of highlighted words (default: #FFD700)
- **Transition Speed**: Adjust the smoothness of word transitions (100ms - 1000ms)

### Text-to-Speech Settings
- **Voice Speed**: Control TTS reading speed (0.5x - 2.0x)
- **Premium TTS**: Enable ElevenLabs for enhanced voice quality (requires API key)

## 🏗️ Project Structure

```
new_ReadAssist/
├── manifest.json              # Extension configuration
├── popup/                     # Settings popup interface
│   ├── popup.html            # Popup HTML structure
│   ├── popup.css             # Popup styling
│   └── popup.js              # Popup functionality
├── content/                   # Content scripts
│   ├── content.js            # Main extension logic
│   └── content.css           # Highlighting styles
├── background/                # Background service worker
│   └── background.js         # Background script
└── icons/                     # Extension icons (placeholder)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 🔧 Development

### Prerequisites
- Google Chrome 88+ (Manifest V3 support)
- Basic knowledge of Chrome Extensions

### Making Changes
1. Edit the source files in their respective directories
2. Go to `chrome://extensions/`
3. Click the refresh icon on the ReadAssist extension
4. Test changes on any webpage

### Key Files to Modify
- **`content/content.js`**: Main functionality and speech recognition
- **`content/content.css`**: Highlighting animations and panel styling
- **`popup/popup.js`**: Settings management and Chrome storage
- **`manifest.json`**: Permissions and extension configuration

## 🌟 Advanced Features

### Speech Recognition
- Continuous listening with interim results
- Word-by-word matching for accurate highlighting
- Error handling and graceful fallbacks

### Word Highlighting
- Smooth CSS transitions with cubic-bezier easing
- Current word emphasis with pulsing animation
- Responsive design for all screen sizes

### Accessibility
- Dark mode support
- High contrast mode
- Keyboard navigation
- Screen reader compatibility

## 🐛 Troubleshooting

### Common Issues
1. **Speech Recognition Not Working**
   - Ensure microphone permissions are granted
   - Check that the page is using HTTPS (required for Web Speech API)
   - Verify Chrome version supports webkitSpeechRecognition

2. **Highlights Not Appearing**
   - Check browser console for JavaScript errors
   - Ensure the extension is enabled and loaded
   - Verify text selection is working properly

3. **TTS Not Working**
   - Check if speech synthesis is available in your browser
   - Ensure no other applications are using audio output
   - Try refreshing the page and extension

### Debug Mode
- Open Chrome DevTools (F12)
- Check the Console tab for error messages
- Look for "ReadAssist" related logs

## 🔮 Future Enhancements

- **ElevenLabs Integration**: Premium TTS voices
- **Export Functionality**: Save highlighted text and audio
- **Keyboard Shortcuts**: Quick access to common functions
- **Reading Analytics**: Track reading speed and accuracy
- **Multi-language Support**: Additional language recognition
- **Cloud Sync**: Settings synchronization across devices

## 📱 Browser Support

- **Chrome**: 88+ (Manifest V3)
- **Edge**: 88+ (Chromium-based)
- **Other Chromium-based browsers**: Should work with Manifest V3 support

## 🤝 Contributing

Contributions are welcome! Please feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

### Development Guidelines
- Follow existing code style and structure
- Add comments for complex logic
- Test thoroughly before submitting
- Update documentation as needed

## 📄 License

MIT License - feel free to use and modify as needed!

## 🙏 Acknowledgments

- Web Speech API for speech recognition and synthesis
- Chrome Extensions team for the excellent API
- Open source community for inspiration and tools

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Create an issue in the repository
4. Ensure you're using a supported browser version

---

**Happy Reading with ReadAssist! 📚✨**
