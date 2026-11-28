// Practice overview and the list of difficult cards.
const PracticePage = {
  render() {
    Router.setTitle(LABELS.practice.en);
    Router.render(`
      <section class="feature-card">
        <p class="feature-emoji">🛂</p>
        <div>
          <h2 class="feature-title">${label('interviewSimulation')}</h2>
          <p class="feature-text">${label('interviewIntroShort')}</p>
        </div>
      </section>
      <div class="button-stack">
        ${linkButton('#/interview', `👮 ${label('start')}`, 'button-accent')}
      </div>

      <section class="page-section">
        <h2 class="section-title">${label('mixedPractice')}</h2>
        <div class="practice-buttons">
          ${linkButton(routeLink('quiz', { mode: 'answer', category: 'immigration', section: 'questions' }), `💬 ${label('answerTheQuestion')}`, 'button-primary')}
          ${linkButton(routeLink('quiz', { mode: 'listen' }), `👂 ${label('listenAndChoose')}`)}
          ${linkButton(routeLink('quiz', { mode: 'read' }), `👀 ${label('readAndChoose')}`)}
          ${linkButton(routeLink('quiz', { mode: 'reverse' }), `🔁 ${label('urduToEnglish')}`)}
          ${linkButton('#/difficult', `⭐ ${label('practiseDifficult')}`)}
        </div>
      </section>

      <section class="page-section">
        <h2 class="section-title">${label('byTopic')}</h2>
        <div class="topic-list">
          ${Data.categories.map((category) => `
            <a class="topic-row" href="${routeLink('category', { id: category.id })}">
              ${itemPicture(category, 'topic-emoji')}
              <span class="topic-title">${escapeHtml(category.title.en)}</span>
              <span class="topic-title-urdu" lang="ur" dir="rtl">${escapeHtml(category.title.ur)}</span>
            </a>`).join('')}
        </div>
      </section>
    `);
  }
};

const DifficultPage = {
  render() {
    Router.setTitle(LABELS.difficult.en);
    const items = Progress.getDifficultItems();
    if (!items.length) {
      Router.render(`<p class="feature-emoji">⭐</p>${emptyMessage('noDifficult')}`);
      return;
    }
    const source = { difficult: 1 };
    Router.render(`
      <section class="category-header">
        <span class="category-header-emoji" aria-hidden="true">⭐</span>
        <div>
          <h2 class="category-header-english">${label('practiseDifficult')}</h2>
          <p class="section-count">${items.length} ${label('cards')}</p>
        </div>
      </section>
      <div class="practice-buttons">
        ${linkButton(routeLink('learn', source), `📖 ${label('learn')}`, 'button-primary')}
        ${linkButton(routeLink('quiz', { ...source, mode: 'listen' }), `👂 ${label('listenAndChoose')}`)}
        ${linkButton(routeLink('quiz', { ...source, mode: 'read' }), `👀 ${label('readAndChoose')}`)}
        ${linkButton(routeLink('quiz', { ...source, mode: 'reverse' }), `🔁 ${label('urduToEnglish')}`)}
      </div>
      <div class="item-list">
        ${items.map((item) => CategoryPage.itemCard(item)).join('')}
      </div>
    `);
  }
};

Router.register('practice', () => PracticePage.render());
Router.register('difficult', () => DifficultPage.render());
