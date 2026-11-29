// First visit: a short welcome, the trip date and an optional "My story".
const WelcomePage = {
  stepCount: 3,

  isSetupDone() {
    // People who already chose a plan before this flow existed do not need it.
    return Store.get('setupDone', false) || Plan.getLength() !== null;
  },

  finishSetup(nextHash) {
    Store.set('setupDone', true);
    Router.replace(nextHash);
  },

  render(params) {
    if (Store.get('setupDone', false)) {
      Router.replace('#/home');
      return;
    }
    const step = Math.min(Math.max(Number(params.get('step')) || 1, 1), this.stepCount);
    Router.setTitle('Traveller');
    Router.render(`
      <div class="welcome-steps" aria-label="${step} / ${this.stepCount}">
        ${[1, 2, 3].map((number) => `<span class="welcome-dot ${number <= step ? 'is-done' : ''}"></span>`).join('')}
      </div>
      <section class="welcome-card">${this[`step${step}`]()}</section>
    `);
    this.bindEvents(step);
  },

  step1() {
    return `
      <p class="welcome-emoji" aria-hidden="true">✈️🌍</p>
      <h2 class="welcome-title">${label('welcomeTitle')}</h2>
      <p class="welcome-text">${escapeHtml(LABELS.welcomeIntro.en)}</p>
      <p class="welcome-text-urdu" lang="ur" dir="rtl">${escapeHtml(LABELS.welcomeIntro.ur)}</p>
      ${linkButton(routeLink('welcome', { step: 2 }), `${label('start')}`, 'button-primary button-large')}`;
  },

  step2() {
    return `
      <p class="welcome-emoji" aria-hidden="true">📅</p>
      <h2 class="welcome-title">${label('whenIsTrip')}</h2>
      <div class="form-field">
        <label class="form-label" for="trip-date">${label('tripDate')}</label>
        <input class="text-input text-input-large" id="trip-date" type="date" min="${dateString(new Date())}">
      </div>
      <button type="button" class="button button-primary button-large" id="save-trip-date" disabled>${label('next')} →</button>
      <p class="welcome-or">${label('or')}</p>
      <div class="button-stack">
        <button type="button" class="button button-large" data-days="15">📅 ${label('aboutDays15')}</button>
        <button type="button" class="button button-large" data-days="20">📅 ${label('aboutDays20')}</button>
      </div>`;
  },

  step3() {
    const length = Plan.getLength();
    return `
      <p class="welcome-emoji" aria-hidden="true">👤</p>
      <h2 class="welcome-title">${escapeHtml(LABELS.yourPlan.en)}: ${length} ${escapeHtml(LABELS.daysWord.en)}
        <span class="label-ur" lang="ur" dir="rtl">${escapeHtml(LABELS.yourPlan.ur)}: ${length} ${escapeHtml(LABELS.daysWord.ur)}</span>
      </h2>
      <p class="welcome-text">${escapeHtml(LABELS.storyQuestion.en)}</p>
      <p class="welcome-text-urdu" lang="ur" dir="rtl">${escapeHtml(LABELS.storyQuestion.ur)}</p>
      <div class="button-stack">
        <button type="button" class="button button-primary button-large" id="story-now">📝 ${label('fillInNow')}</button>
        <button type="button" class="button button-large" id="story-later">${label('later')}</button>
      </div>`;
  },

  bindEvents(step) {
    if (step === 2) {
      const dateInput = document.getElementById('trip-date');
      const saveButton = document.getElementById('save-trip-date');
      dateInput.addEventListener('input', () => {
        saveButton.disabled = !dateInput.value;
      });
      saveButton.addEventListener('click', () => this.chooseTripDate(dateInput.value));
      document.querySelectorAll('[data-days]').forEach((button) => {
        button.addEventListener('click', () => {
          const tripDate = new Date();
          tripDate.setDate(tripDate.getDate() + Number(button.dataset.days));
          this.chooseTripDate(dateString(tripDate));
        });
      });
    }
    if (step === 3) {
      document.getElementById('story-now').addEventListener('click', () => this.finishSetup('#/my-story'));
      document.getElementById('story-later').addEventListener('click', () => this.finishSetup('#/home'));
    }
  },

  chooseTripDate(tripDate) {
    Plan.setTripDate(tripDate);
    Plan.setLength(Plan.lengthForDays(Plan.getDaysUntilTrip()));
    window.location.hash = routeLink('welcome', { step: 3 });
  }
};

Router.register('welcome', (params) => WelcomePage.render(params));
