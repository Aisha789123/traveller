// App settings and the settings page.
const Settings = {
  defaults: {
    showDutch: true,
    autoPlay: true,
    voiceName: ''
  },

  get(name) {
    const saved = Store.get('settings', {});
    return name in saved ? saved[name] : this.defaults[name];
  },

  set(name, value) {
    const saved = Store.get('settings', {});
    saved[name] = value;
    Store.set('settings', saved);
  }
};

const SettingsPage = {
  render() {
    Router.setTitle(LABELS.settings.en);
    Router.render(`
      <section class="page-section settings-list">
        <label class="setting-row">
          <span class="setting-label">${label('showDutch')}</span>
          <input type="checkbox" class="setting-switch" id="setting-dutch" ${Settings.get('showDutch') ? 'checked' : ''}>
        </label>
        <label class="setting-row">
          <span class="setting-label">${label('autoPlay')}</span>
          <input type="checkbox" class="setting-switch" id="setting-autoplay" ${Settings.get('autoPlay') ? 'checked' : ''}>
        </label>
        <div class="setting-row setting-row-stacked">
          <label class="setting-label" for="setting-voice">${label('voice')}</label>
          ${this.voiceControl()}
        </div>
      </section>
      <section class="page-section settings-list">
        <div class="setting-row setting-row-stacked">
          <label class="setting-label" for="setting-trip-date">${label('tripDate')}</label>
          <input class="text-input" id="setting-trip-date" type="date" value="${escapeHtml(Plan.getTripDate())}">
        </div>
        <div class="setting-row setting-row-stacked">
          <span class="setting-label">${label('changePlan')}</span>
          <div class="button-row">
            ${Plan.lengths.map((length) => `
              <button type="button" class="button ${Plan.getLength() === length ? 'button-primary' : ''}" data-plan-length="${length}">
                📅 ${label(`days${length}`)}
              </button>`).join('')}
          </div>
        </div>
        ${linkButton('#/my-story', `👤 ${label('myStory')}`)}
        <button type="button" class="button button-danger" id="reset-button">🗑️ ${label('resetProgress')}</button>
      </section>
    `);
    this.bindEvents();
    Speech.onVoicesLoaded = () => this.render();
    Router.leaveHandler = () => {
      Speech.onVoicesLoaded = null;
    };
  },

  voiceControl() {
    if (!Speech.isSupported()) return `<p class="notice">${label('noSpeech')}</p>`;
    const currentVoice = Speech.pickVoice();
    const options = Speech.voices.map((voice) => {
      const isSelected = currentVoice && voice.name === currentVoice.name;
      return `<option value="${escapeHtml(voice.name)}" ${isSelected ? 'selected' : ''}>${escapeHtml(voice.name)} (${escapeHtml(voice.lang)})</option>`;
    });
    return `
      <select class="text-input" id="setting-voice">${options.join('')}</select>
      <button type="button" class="button" data-action="speak" data-text="Hello! Welcome to the Netherlands.">🔊 ${label('testVoice')}</button>`;
  },

  bindEvents() {
    document.getElementById('setting-dutch').addEventListener('change', (event) => {
      Settings.set('showDutch', event.target.checked);
    });
    document.getElementById('setting-autoplay').addEventListener('change', (event) => {
      Settings.set('autoPlay', event.target.checked);
    });
    const voiceSelect = document.getElementById('setting-voice');
    if (voiceSelect) {
      voiceSelect.addEventListener('change', (event) => Settings.set('voiceName', event.target.value));
    }
    document.getElementById('setting-trip-date').addEventListener('change', (event) => {
      Plan.setTripDate(event.target.value);
    });
    document.querySelectorAll('[data-plan-length]').forEach((button) => {
      button.addEventListener('click', () => {
        Plan.setLength(Number(button.dataset.planLength));
        this.render();
      });
    });
    document.getElementById('reset-button').addEventListener('click', () => {
      if (window.confirm(labelText('resetConfirm'))) {
        Progress.resetAll();
        window.location.hash = '#/home';
      }
    });
  }
};

Router.register('settings', () => SettingsPage.render());
