// English audio with the browser's built-in speech synthesis.
const Speech = {
  normalRate: 0.9,
  slowRate: 0.7,
  voices: [],
  // Optional callback, e.g. for the settings page to refresh the voice list.
  onVoicesLoaded: null,

  isSupported() {
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  },

  init() {
    if (!this.isSupported()) return;
    this.loadVoices();
    // Many browsers (Chrome on Android too) load the voice list later.
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      this.loadVoices();
      if (this.onVoicesLoaded) this.onVoicesLoaded();
    });
  },

  loadVoices() {
    this.voices = window.speechSynthesis.getVoices()
      .filter((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith('en'));
  },

  // The chosen voice from settings, otherwise British English, otherwise any English voice.
  pickVoice() {
    const savedVoice = Settings.get('voiceName');
    const byLanguage = (code) => this.voices.find((voice) =>
      voice.lang.toLowerCase().replace('_', '-') === code);
    return this.voices.find((voice) => voice.name === savedVoice) ||
      byLanguage('en-gb') ||
      byLanguage('en-us') ||
      this.voices[0] ||
      null;
  },

  speak(text, isSlow) {
    if (!this.isSupported() || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = this.pickVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-GB';
    }
    utterance.rate = isSlow ? this.slowRate : this.normalRate;
    window.speechSynthesis.speak(utterance);
  },

  // Plays several sentences one after another.
  speakSequence(texts) {
    if (!this.isSupported()) return;
    window.speechSynthesis.cancel();
    const voice = this.pickVoice();
    texts.forEach((text) => {
      const utterance = new SpeechSynthesisUtterance(text);
      if (voice) utterance.voice = voice;
      utterance.lang = voice ? voice.lang : 'en-GB';
      utterance.rate = this.normalRate;
      window.speechSynthesis.speak(utterance);
    });
  },

  // Plays the text only when automatic audio is switched on.
  autoSpeak(text) {
    if (Settings.get('autoPlay')) this.speak(text, false);
  },

  stop() {
    if (this.isSupported()) window.speechSynthesis.cancel();
  }
};
