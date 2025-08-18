class PopupManager {
  constructor() {
    this.settings = {
      highlightColor: '#FFD700',
      transitionSpeed: 300,
      voiceSpeed: 1.0,
      useElevenLabs: false
    };
    
    this.init();
  }

  init() {
    this.loadSettings();
    this.bindEvents();
    this.updateUI();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(Object.keys(this.settings));
      this.settings = { ...this.settings, ...result };
    } catch (error) {
      console.log('Using default settings');
    }
  }

  bindEvents() {
    // Color picker
    document.getElementById('highlight-color').addEventListener('change', (e) => {
      this.settings.highlightColor = e.target.value;
    });

    // Transition speed slider
    const speedSlider = document.getElementById('transition-speed');
    const speedValue = document.getElementById('speed-value');
    
    speedSlider.addEventListener('input', (e) => {
      const value = parseInt(e.target.value);
      this.settings.transitionSpeed = value;
      speedValue.textContent = `${value}ms`;
    });

    // Voice speed slider
    const voiceSlider = document.getElementById('voice-speed');
    const voiceValue = document.getElementById('voice-value');
    
    voiceSlider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      this.settings.voiceSpeed = value;
      voiceValue.textContent = `${value.toFixed(1)}x`;
    });

    // ElevenLabs checkbox
    document.getElementById('use-elevenlabs').addEventListener('change', (e) => {
      this.settings.useElevenLabs = e.target.checked;
    });

    // Save button
    document.getElementById('save-settings').addEventListener('click', () => {
      this.saveSettings();
    });

    // Reset button
    document.getElementById('reset-settings').addEventListener('click', () => {
      this.resetSettings();
    });
  }

  updateUI() {
    document.getElementById('highlight-color').value = this.settings.highlightColor;
    document.getElementById('transition-speed').value = this.settings.transitionSpeed;
    document.getElementById('speed-value').textContent = `${this.settings.transitionSpeed}ms`;
    document.getElementById('voice-speed').value = this.settings.voiceSpeed;
    document.getElementById('voice-value').textContent = `${this.settings.voiceSpeed.toFixed(1)}x`;
    document.getElementById('use-elevenlabs').checked = this.settings.useElevenLabs;
  }

  async saveSettings() {
    try {
      await chrome.storage.sync.set(this.settings);
      
      // Send message to content script to update settings
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) {
        await chrome.tabs.sendMessage(tab.id, {
          action: 'updateSettings',
          settings: this.settings
        });
      }
      
      this.showStatus('Settings saved successfully!', 'success');
    } catch (error) {
      this.showStatus('Failed to save settings', 'error');
    }
  }

  async resetSettings() {
    this.settings = {
      highlightColor: '#FFD700',
      transitionSpeed: 300,
      voiceSpeed: 1.0,
      useElevenLabs: false
    };
    
    this.updateUI();
    await this.saveSettings();
    this.showStatus('Settings reset to defaults', 'success');
  }

  showStatus(message, type) {
    const statusElement = document.getElementById('status');
    statusElement.textContent = message;
    statusElement.className = `status ${type} show`;
    
    setTimeout(() => {
      statusElement.classList.remove('show');
    }, 3000);
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});
