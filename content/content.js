class ReadAssist {
  constructor() {
    this.isListening = false;
    this.recognition = null;
    this.selectedText = '';
    this.words = [];
    this.currentWordIndex = 0;
    this.highlightedWords = new Set();
    this.tts = null;
    this.selectedRange = null;
    this.karaoke = {
      active: false,
      container: null,
      wordSpans: [],
      wordOffsets: [],
      originalFragment: null,
      currentIndex: -1
    };
    this.settings = {
      highlightColor: '#FFD700',
      transitionSpeed: 300,
      voiceSpeed: 1.0,
      useElevenLabs: false
    };
    
    this.init();
  }

  init() {
    this.setupSpeechRecognition();
    this.setupTTS();
    this.loadSettings();
    this.createUI();
    this.bindEvents();
  }

  setupSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this.updateStatus('Speech recognition not supported');
      return;
    }
    this.recognition = new SR();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onresult = (event) => {
      this.handleSpeechResult(event);
    };

    this.recognition.onstart = () => {
      this.updateStatus('Listening... Speak the selected text');
    };

    this.recognition.onend = () => {
      if (this.isListening) {
        try { this.recognition.start(); } catch (_) {}
      } else {
        this.updateStatus('Stopped listening');
      }
    };

    this.recognition.onerror = (event) => {
      const err = event?.error || 'unknown';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        this.updateStatus('Microphone permission denied');
        this.isListening = false;
      } else if (err === 'no-speech') {
        this.updateStatus('No speech detected');
      } else if (err === 'aborted') {
        // ignore; manual stop/restart
      } else {
        this.updateStatus(`Speech error: ${err}`);
      }
    };
  }

  setupTTS() {
    if ('speechSynthesis' in window) {
      this.tts = window.speechSynthesis;
    }
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['highlightColor', 'transitionSpeed', 'voiceSpeed', 'useElevenLabs']);
      this.settings = { ...this.settings, ...result };
    } catch (error) {
      console.log('Using default settings');
    }
  }

  createUI() {
    // Create floating control panel
    const panel = document.createElement('div');
    panel.id = 'readassist-panel';
    panel.innerHTML = `
      <div class="readassist-header">
        <span class="readassist-title">ReadAssist</span>
        <button class="readassist-close" id="readassist-close">×</button>
      </div>
      <div class="readassist-controls">
        <button class="readassist-btn" id="readassist-listen">
          <span class="icon">🎤</span> Start Listening
        </button>
        <button class="readassist-btn" id="readassist-read">
          <span class="icon">🔊</span> Read to Me
        </button>
        <button class="readassist-btn" id="readassist-clear">
          <span class="icon">🗑️</span> Clear
        </button>
      </div>
      <div class="readassist-status" id="readassist-status">
        Select text to begin
      </div>
    `;
    
    document.body.appendChild(panel);
    
    // Create word highlighting container
    const highlightContainer = document.createElement('div');
    highlightContainer.id = 'readassist-highlights';
    document.body.appendChild(highlightContainer);
  }

  bindEvents() {
    document.addEventListener('mouseup', this.handleTextSelection.bind(this));
    document.addEventListener('keyup', this.handleTextSelection.bind(this));
    
    document.getElementById('readassist-listen').addEventListener('click', () => {
      this.toggleListening();
    });
    
    document.getElementById('readassist-read').addEventListener('click', () => {
      this.readSelectedText();
    });
    
    document.getElementById('readassist-clear').addEventListener('click', () => {
      this.clearHighlights();
    });
    
    document.getElementById('readassist-close').addEventListener('click', () => {
      this.hidePanel();
    });
  }

  handleTextSelection() {
    const selection = window.getSelection();
    if (selection.toString().trim()) {
      this.selectedText = selection.toString().trim();
      if (selection.rangeCount > 0) {
        this.selectedRange = selection.getRangeAt(0).cloneRange();
      }
      this.words = this.selectedText.split(/\s+/);
      this.currentWordIndex = 0;
      this.updateStatus(`Selected ${this.words.length} words`);
      this.showPanel();
    }
  }

  toggleListening() {
    if (this.isListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  }

  startListening() {
    if (!this.recognition) { this.updateStatus('Speech recognition unavailable'); return; }
    if (!this.selectedText) { this.updateStatus('Select text first'); return; }

    // Prepare selection spans so we can highlight accurately
    this.prepareKaraokeSpans();
    this.karaoke.currentIndex = -1;

    this.isListening = true;
    try { this.recognition.start(); } catch (_) {}
    this.updateButton('readassist-listen', 'Stop Listening', '⏹️');
  }

  stopListening() {
    this.isListening = false;
    if (this.recognition) {
      try { this.recognition.stop(); } catch (_) {}
    }
    this.updateStatus('Stopped listening');
    this.updateButton('readassist-listen', 'Start Listening', '🎤');
    this.cleanupKaraokeSpans();
  }

  startWordHighlighting() {
    // Create a timer to simulate word-by-word highlighting
    // In a real implementation, this would be synchronized with speech recognition
    this.highlightTimer = setInterval(() => {
      if (this.currentWordIndex < this.words.length) {
        this.highlightWord(this.currentWordIndex);
        this.currentWordIndex++;
      } else {
        this.stopListening();
      }
    }, 1000); // Adjust timing based on user's reading speed
  }

  stopWordHighlighting() {
    if (this.highlightTimer) {
      clearInterval(this.highlightTimer);
      this.highlightTimer = null;
    }
  }

  highlightWord(index) {
    if (index >= this.words.length) return;
    
    const word = this.words[index];
    const wordElement = this.findWordElement(word, index);
    
    if (wordElement) {
      // Remove previous highlight
      if (this.currentHighlightedElement) {
        this.currentHighlightedElement.classList.remove('readassist-current');
      }
      
      // Add new highlight with smooth transition
      wordElement.classList.add('readassist-highlighted', 'readassist-current');
      this.highlightedWords.add(wordElement);
      
      // Scroll to highlighted word
      wordElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      this.currentHighlightedElement = wordElement;
    }
  }

  findWordElement(word, index) {
    // Find the nth occurrence of the word in the document
    const textNodes = this.getTextNodes(document.body);
    let wordCount = 0;
    
    for (const node of textNodes) {
      const text = node.textContent;
      const words = text.split(/\s+/);
      
      for (let i = 0; i < words.length; i++) {
        if (words[i] === word) {
          if (wordCount === index) {
            // Create a span around this word
            return this.wrapWordInSpan(node, i, words);
          }
          wordCount++;
        }
      }
    }
    
    return null;
  }

  getTextNodes(element) {
    const textNodes = [];
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let node;
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }
    
    return textNodes;
  }

  wrapWordInSpan(textNode, wordIndex, words) {
    const text = textNode.textContent;
    const beforeWords = words.slice(0, wordIndex).join(' ');
    const targetWord = words[wordIndex];
    const afterWords = words.slice(wordIndex + 1).join(' ');
    
    const fragment = document.createDocumentFragment();
    
    if (beforeWords) {
      fragment.appendChild(document.createTextNode(beforeWords + ' '));
    }
    
    const span = document.createElement('span');
    span.className = 'readassist-word';
    span.textContent = targetWord;
    fragment.appendChild(span);
    
    if (afterWords) {
      fragment.appendChild(document.createTextNode(' ' + afterWords));
    }
    
    textNode.parentNode.replaceChild(fragment, textNode);
    return span;
  }

  handleSpeechResult(event) {
    let finalTranscript = '';
    let interimTranscript = '';
    
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }
    
    // Process final transcript for word matching (sequential)
    if (finalTranscript) this.processSpokenWords(finalTranscript);
  }

  processSpokenWords(transcript) {
    if (!transcript) return;
    const tokens = transcript.trim().split(/\s+/).map(w => this.normalizeWord(w));
    for (const tok of tokens) {
      if (!tok) continue;
      while (this.currentWordIndex < this.words.length && !this.normalizeWord(this.words[this.currentWordIndex])) {
        this.currentWordIndex += 1;
      }
      const expected = this.normalizeWord(this.words[this.currentWordIndex] || '');
      if (expected && expected === tok) {
        // Highlight from the prepared karaoke container if available
        if (this.karaoke?.active) {
          this.karaokeHighlightIndex(Math.max(0, this.currentWordIndex));
        } else {
          this.highlightWord(this.currentWordIndex);
        }
        this.currentWordIndex += 1;
      }
    }
  }

  normalizeWord(word) {
    if (!word) return '';
    return String(word)
      .toLowerCase()
      .replace(/[\u00A0\f\v\r\n\t]+/g, ' ')
      .replace(/^([^\p{L}\p{N}'’]+)|([^\p{L}\p{N}'’]+)$/gu, '')
      .trim();
  }

  async readSelectedText() {
    if (!this.selectedText || !this.tts) return;
    
    // Stop any current speech
    this.tts.cancel();

    // Prepare selection for karaoke-style highlighting
    this.prepareKaraokeSpans();

    const textForTTS = (this.karaoke && this.karaoke.text) ? this.karaoke.text : this.selectedText;
    const utterance = new SpeechSynthesisUtterance(textForTTS);
    utterance.rate = this.settings.voiceSpeed;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Get available voices and select a good one
    try {
      const preferredVoice = await this.getPreferredVoice();
      if (preferredVoice) utterance.voice = preferredVoice;
    } catch (_) {}
    
    utterance.onstart = () => {
      this.updateStatus('Reading text...');
      // If boundary events do not fire, use a timed fallback
      this.startKaraokeFallbackSchedule();
    };
    
    utterance.addEventListener('boundary', (event) => {
      // Advance highlight based on character index if available
      // Prefer word boundaries; fallback to any boundary
      if (event.name && event.name !== 'word') return;
      if (typeof event.charIndex === 'number') {
        // Cancel fallback once we confirm boundaries are coming
        this.stopKaraokeFallbackSchedule();
        this.karaokeHighlightByCharIndex(event.charIndex);
      }
    });

    utterance.onend = () => {
      this.updateStatus('Finished reading');
      this.cleanupKaraokeSpans();
      this.stopKaraokeFallbackSchedule();
    };
    utterance.onerror = () => {
      this.cleanupKaraokeSpans();
      this.stopKaraokeFallbackSchedule();
    };
    
    this.tts.speak(utterance);
  }

  getPreferredVoice() {
    return new Promise((resolve) => {
      const choose = () => {
        const voices = this.tts.getVoices();
        if (voices && voices.length) {
          const google = voices.find(v => v.lang?.startsWith('en') && /Google|Enhanced/i.test(v.name));
          resolve(google || voices.find(v => v.lang?.startsWith('en')) || voices[0]);
          return true;
        }
        return false;
      };
      if (choose()) return;
      const onVoices = () => {
        if (choose()) {
          this.tts.removeEventListener('voiceschanged', onVoices);
        }
      };
      this.tts.addEventListener('voiceschanged', onVoices);
      // Safety timeout
      setTimeout(() => {
        this.tts.removeEventListener('voiceschanged', onVoices);
        choose();
      }, 1500);
    });
  }

  prepareKaraokeSpans() {
    // If we already prepared, clean first
    this.cleanupKaraokeSpans();
    if (!this.selectedRange) return;

    try {
      const range = this.selectedRange.cloneRange();
      this.karaoke.originalFragment = range.cloneContents();

      // Build normalized text that will be used for TTS and offsets
      const normalized = (this.selectedText || '')
        .replace(/[\u00A0\f\v\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      this.karaoke.text = normalized;

      // Remove existing selection contents
      range.deleteContents();

      // Build container and spans for each token
      const container = document.createElement('span');
      container.className = 'readassist-karaoke-container';

      const tokens = this.tokenizeForKaraoke(normalized);
      const wordSpans = [];
      const wordOffsets = [];
      let charCursor = 0;

      tokens.forEach(token => {
        if (token.type === 'space' || token.type === 'punct') {
          container.appendChild(document.createTextNode(token.value));
          charCursor += token.value.length;
        } else if (token.type === 'word') {
          const span = document.createElement('span');
          span.className = 'readassist-word';
          span.textContent = token.value;
          container.appendChild(span);
          wordSpans.push(span);
          wordOffsets.push({ start: charCursor, end: charCursor + token.value.length });
          charCursor += token.value.length;
        }
      });

      // Insert container at range
      range.insertNode(container);

      this.karaoke.active = true;
      this.karaoke.container = container;
      this.karaoke.wordSpans = wordSpans;
      this.karaoke.wordOffsets = wordOffsets;
      this.karaoke.currentIndex = -1;
    } catch (e) {
      // Fallback: do nothing if DOM operations fail
      console.warn('Karaoke preparation failed', e);
    }
  }

  cleanupKaraokeSpans() {
    if (!this.karaoke.active) return;
    const { container, originalFragment } = this.karaoke;
    try {
      if (container && originalFragment) {
        const restoreRange = document.createRange();
        restoreRange.selectNode(container);
        restoreRange.deleteContents();
        restoreRange.insertNode(originalFragment);
      } else if (container && container.parentNode) {
        // As a fallback, just unwrap the container
        const parent = container.parentNode;
        while (container.firstChild) parent.insertBefore(container.firstChild, container);
        parent.removeChild(container);
      }
    } catch (e) {
      console.warn('Karaoke cleanup failed', e);
    }
    this.karaoke.active = false;
    this.karaoke.container = null;
    this.karaoke.wordSpans = [];
    this.karaoke.wordOffsets = [];
    this.karaoke.originalFragment = null;
    this.karaoke.currentIndex = -1;
  }

  tokenizeForKaraoke(text) {
    // Split into spaces, words, and punctuation. Keep everything to maintain indices.
    // Treat words as sequences of letters/numbers and inner apostrophes.
    const regex = /(\s+|[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|.)/gu;
    const tokens = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const value = match[0];
      if (/^\s+$/u.test(value)) {
        tokens.push({ type: 'space', value });
      } else if (/^[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*$/u.test(value)) {
        tokens.push({ type: 'word', value });
      } else {
        tokens.push({ type: 'punct', value });
      }
    }
    return tokens;
  }

  karaokeHighlightByCharIndex(charIndex) {
    if (!this.karaoke.active) return;
    const { wordOffsets } = this.karaoke;
    if (!wordOffsets || !wordOffsets.length) return;
    // Find current or next word for this char index
    let idx = -1;
    for (let i = 0; i < wordOffsets.length; i++) {
      const o = wordOffsets[i];
      if (charIndex < o.start) { idx = i; break; }
      if (charIndex >= o.start && charIndex < o.end) { idx = i; break; }
    }
    if (idx === -1) return;
    this.karaokeHighlightIndex(idx);
  }

  karaokeHighlightIndex(idx) {
    if (!this.karaoke.active) return;
    const { wordSpans } = this.karaoke;
    if (this.karaoke.currentIndex >= 0 && wordSpans[this.karaoke.currentIndex]) {
      const prev = wordSpans[this.karaoke.currentIndex];
      // Only remove current indicator; do NOT persist any background on past words
      prev.classList.remove('readassist-current');
      prev.style.background = '';
    }
    const current = wordSpans[idx];
    if (current) {
      current.classList.add('readassist-current');
      // Inline style to avoid affecting other words
      try {
        current.style.background = this.settings.highlightColor || '#FFD700';
      } catch (_) {}
      current.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      this.karaoke.currentIndex = idx;
    }
  }

  startKaraokeFallbackSchedule() {
    // Start after a brief delay to give boundary events a chance
    this.stopKaraokeFallbackSchedule();
    this.karaoke._fallbackTimer = setTimeout(() => {
      const cps = 12; // characters per second at rate 1.0
      const rate = Math.max(0.5, Math.min(2.0, Number(this.settings.voiceSpeed) || 1));
      const { wordSpans, wordOffsets } = this.karaoke;
      if (!wordSpans || !wordSpans.length) return;
      let i = 0;
      const tick = () => {
        if (!this.karaoke.active) return;
        if (i >= wordSpans.length) return;
        this.karaokeHighlightIndex(i);
        const len = (wordOffsets[i].end - wordOffsets[i].start) || 1;
        const ms = Math.max(80, (len / (cps * rate)) * 1000);
        i += 1;
        this.karaoke._fallbackInterval = setTimeout(tick, ms);
      };
      tick();
    }, 400);
  }

  stopKaraokeFallbackSchedule() {
    if (this.karaoke._fallbackTimer) {
      clearTimeout(this.karaoke._fallbackTimer);
      this.karaoke._fallbackTimer = null;
    }
    if (this.karaoke._fallbackInterval) {
      clearTimeout(this.karaoke._fallbackInterval);
      this.karaoke._fallbackInterval = null;
    }
  }

  clearHighlights() {
    this.highlightedWords.forEach(element => {
      element.classList.remove('readassist-highlighted', 'readassist-current');
    });
    
    this.highlightedWords.clear();
    this.currentWordIndex = 0;
    this.selectedText = '';
    this.updateStatus('Highlights cleared');
    this.hidePanel();
  }

  updateStatus(message) {
    const statusElement = document.getElementById('readassist-status');
    if (statusElement) {
      statusElement.textContent = message;
    }
  }

  updateButton(buttonId, text, icon) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.innerHTML = `<span class="icon">${icon}</span> ${text}`;
    }
  }

  showPanel() {
    const panel = document.getElementById('readassist-panel');
    if (panel) {
      panel.classList.add('readassist-visible');
    }
  }

  hidePanel() {
    const panel = document.getElementById('readassist-panel');
    if (panel) {
      panel.classList.remove('readassist-visible');
    }
  }
}

// Initialize ReadAssist when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new ReadAssist());
} else {
  new ReadAssist();
}
