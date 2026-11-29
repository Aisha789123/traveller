// Hash based navigation, e.g. "#/category?id=immigration".
// Works on GitHub Pages without any server setup.
const Router = {
  routes: {},
  // Which bottom navigation item is active for each page.
  navigationSections: {
    home: 'home',
    day: 'home',
    topics: 'topics',
    category: 'topics',
    practice: 'practice',
    'practice-modes': 'topics',
    quiz: 'practice',
    learn: 'practice',
    interview: 'practice',
    me: 'me',
    'my-story': 'me',
    settings: 'me',
    difficult: 'me'
  },
  // The main pages in the bottom navigation do not get a back button.
  mainPages: ['home', 'topics', 'practice', 'me', 'welcome'],
  appElement: null,
  // Called before leaving a page, e.g. to stop audio.
  leaveHandler: null,
  // Position of the current page in this visit, so "Back" knows if there is a page to go back to.
  pageIndex: null,
  isReplacing: false,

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

    this.rememberPageIndex();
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

  // Every page in the browser history gets a number. Pages opened with replace()
  // take the place of the current page instead of adding a new one.
  rememberPageIndex() {
    const state = window.history.state;
    if (state && typeof state.pageIndex === 'number') {
      this.pageIndex = state.pageIndex;
    } else {
      const isFirstPage = this.pageIndex === null;
      this.pageIndex = isFirstPage ? 0 : this.pageIndex + (this.isReplacing ? 0 : 1);
      window.history.replaceState({ pageIndex: this.pageIndex }, '');
    }
    this.isReplacing = false;
  },

  // Opens a page without adding a step to the browser history.
  replace(hash) {
    if (window.location.hash === hash) {
      this.showCurrentPage();
      return;
    }
    this.isReplacing = true;
    window.location.replace(hash);
  },

  render(markup) {
    this.appElement.innerHTML = markup;
  },

  setTitle(titleText) {
    document.getElementById('page-title').textContent = titleText;
    document.title = titleText === 'Traveller' ? 'Traveller' : `${titleText} · Traveller`;
  },

  updateNavigation(routeName) {
    document.getElementById('back-button').hidden = this.mainPages.includes(routeName);
    // The welcome steps have their own buttons, so the bottom navigation is hidden there.
    document.body.classList.toggle('is-welcome', routeName === 'welcome');
    const activeSection = this.navigationSections[routeName];
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const isActive = link.dataset.nav === activeSection;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  },

  goBack() {
    if (this.pageIndex > 0) {
      window.history.back();
    } else {
      this.replace(this.getParentPage(this.getCurrentRoute()));
    }
  },

  // Where "Back" goes when the page was opened directly, without a page before it.
  getParentPage(route) {
    const params = route.params;
    if (params.get('day')) return routeLink('day', { number: params.get('day') });
    if (params.get('category') && route.name !== 'category') {
      return routeLink('category', { id: params.get('category'), section: params.get('section') || 'words' });
    }
    const parents = {
      category: '#/topics',
      'practice-modes': '#/practice',
      quiz: '#/practice',
      learn: '#/practice',
      interview: '#/practice',
      'my-story': '#/me',
      settings: '#/me',
      difficult: '#/me'
    };
    return parents[route.name] || '#/home';
  }
};
