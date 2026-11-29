// Starts the app: loads the data, sets up shared button actions and shows the first page.

function handleSharedActions(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  switch (button.dataset.action) {
    case 'speak':
      Speech.speak(button.dataset.text, false);
      break;
    case 'speak-slow':
      Speech.speak(button.dataset.text, true);
      break;
    case 'toggle-difficult': {
      const isDifficult = Progress.toggleDifficult(button.dataset.key);
      button.classList.toggle('is-difficult', isDifficult);
      button.setAttribute('aria-pressed', isDifficult);
      button.textContent = isDifficult ? '⭐' : '☆';
      break;
    }
  }
}

async function startApp() {
  Speech.init();
  document.addEventListener('click', handleSharedActions);
  document.getElementById('back-button').addEventListener('click', () => Router.goBack());

  try {
    await Data.loadAll();
  } catch (error) {
    document.getElementById('app').innerHTML = `<p class="notice notice-error">${label('loadError')}</p>`;
    return;
  }
  Plan.upgradeSavedData();
  if (!WelcomePage.isSetupDone() && !window.location.hash.startsWith('#/welcome')) {
    window.history.replaceState(null, '', '#/welcome');
  }
  Router.start();
}

// Offline support. The app works without it, so errors are ignored.
function registerOfflineSupport() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

startApp();
registerOfflineSupport();
