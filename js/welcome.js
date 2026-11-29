// First visit: one welcome screen. "Start" opens the home screen.
const WelcomePage = {
  isSetupDone() {
    // People who already chose a plan before this screen existed do not need it.
    return Store.get('setupDone', false) || Plan.getLength() !== null;
  },

  render() {
    if (Store.get('setupDone', false)) {
      Router.replace('#/home');
      return;
    }
    Router.setTitle('Traveller');
    Router.render(`
      <section class="welcome-card">
        <p class="welcome-emoji" aria-hidden="true">✈️🌍</p>
        <h2 class="welcome-title">${label('welcomeTitle')}</h2>
        <p class="welcome-text">${escapeHtml(LABELS.welcomeIntro.en)}</p>
        <p class="welcome-text-urdu" lang="ur" dir="rtl">${escapeHtml(LABELS.welcomeIntro.ur)}</p>
        <button type="button" class="button button-primary button-large" id="welcome-start">${label('start')}</button>
      </section>
    `);
    document.getElementById('welcome-start').addEventListener('click', () => {
      Store.set('setupDone', true);
      if (Plan.getLength() === null) Plan.setLength(15);
      Router.replace('#/home');
    });
  }
};

Router.register('welcome', () => WelcomePage.render());
