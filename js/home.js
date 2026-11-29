// Home page: today's lesson, the last practice and the list of topics.
const HomePage = {
  render() {
    const name = (Profile.get().name || '').trim().split(' ')[0];
    Router.setTitle('Traveller');
    Router.render(`
      <p class="greeting">
        ${name ? `${escapeHtml(LABELS.hello.en)}, ${escapeHtml(name)}!` : escapeHtml(LABELS.hello.en) + '!'}
        <span class="label-ur" lang="ur" dir="rtl">${escapeHtml(LABELS.welcome.ur)}</span>
      </p>
      <p class="greeting-text">${escapeHtml(LABELS.welcome.en)}</p>
      ${Plan.todayCard()}
      ${this.continueCard()}
      <section class="page-section">
        <h2 class="section-title">${label('categories')}</h2>
        <div class="category-grid">
          ${Data.categories.map((category) => this.categoryCard(category)).join('')}
        </div>
      </section>
    `);
  },

  continueCard() {
    const activity = Progress.getLastActivity();
    if (!activity) return '';
    return `
      <section class="page-section">
        <h2 class="section-title">${label('continueWhereLeft')}</h2>
        <a class="continue-card" href="${escapeHtml(activity.hash)}">
          <span class="continue-icon" aria-hidden="true">${activity.icon}</span>
          <span class="continue-text">
            <span class="continue-title">${escapeHtml(activity.title.en)}</span>
            <span class="continue-mode">${escapeHtml(activity.mode.en)}</span>
            <span class="continue-title-urdu" lang="ur" dir="rtl">${escapeHtml(activity.title.ur)} · ${escapeHtml(activity.mode.ur)}</span>
          </span>
          <span class="menu-arrow" aria-hidden="true">›</span>
        </a>
      </section>`;
  },

  categoryCard(category) {
    const learnedPercent = Math.round(Progress.getLearnedShare(category.id) * 100);
    return `
      <a class="category-card" href="${routeLink('category', { id: category.id })}">
        ${itemPicture(category, 'category-emoji')}
        <span class="category-title-english">${escapeHtml(category.title.en)}</span>
        <span class="category-title-urdu" lang="ur" dir="rtl">${escapeHtml(category.title.ur)}</span>
        <span class="category-progress" aria-label="${learnedPercent}%">
          <span class="progress-bar"><span class="progress-bar-fill" style="width: ${learnedPercent}%"></span></span>
          <span class="category-progress-text">${learnedPercent}%</span>
        </span>
      </a>`;
  }
};

const TopicsPage = {
  render() {
    Router.setTitle(LABELS.categories.en);
    Router.render(`
      <h2 class="section-title">${label('categories')}</h2>
      <div class="category-grid">
        ${Data.categories.map((category) => HomePage.categoryCard(category)).join('')}
      </div>
    `);
  }
};

Router.register('home', () => HomePage.render());
Router.register('topics', () => TopicsPage.render());
