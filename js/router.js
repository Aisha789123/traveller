// Hash based navigation, e.g. "#/category?id=immigration".
// Works on GitHub Pages without any server setup.
const Router = {
  routes: {},
  appElement: null,
  // Called before leaving a page, e.g. to stop audio.
  leaveHandler: null,

  register(routeName, renderFunction) {
    this.routes[routeName] = renderFunction;
  },

  start() {
    this.appElement = document.getElementById('app');
    window.addEventListener('hashchange', () => this.showCurrentPage());
    this.showCurrentPage();
  },

  getCurrentRoute() {
    const hash = window.location.hash.replace(/^#\/?/, '');
    const [routeName, query] = hash.split('?');
    return {
      name: routeName || 'home',
      params: new URLSearchParams(query || '')
    };
  },

  showCurrentPage() {
    if (this.leaveHandler) this.leaveHandler();
    this.leaveHandler = null;
    Speech.stop();

    const route = this.getCurrentRoute();
    const renderFunction = this.routes[route.name];
    this.updateNavigation(route.name);
    window.scrollTo(0, 0);

    if (!renderFunction) {
      this.setTitle('Traveller');
      this.render(emptyMessage('pageNotFound'));
      return;
    }
    renderFunction(route.params);
  },

  render(markup) {
    this.appElement.innerHTML = markup;
  },

  setTitle(titleText) {
    document.getElementById('page-title').textContent = titleText;
    document.title = titleText === 'Traveller' ? 'Traveller' : `${titleText} · Traveller`;
  },

  updateNavigation(routeName) {
    document.getElementById('back-button').hidden = routeName === 'home';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === routeName);
    });
  },

  goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.hash = '#/home';
    }
  }
};
