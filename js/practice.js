// Practice overview, the practice modes for one topic, and the list of difficult cards.
const PracticePage = {
  render() {
    Router.setTitle(LABELS.practice.en);
    Router.render(`
      <section class="feature-card">
        <p class="feature-emoji" aria-hidden="true">🛂</p>
        <div>
          <h2 class="feature-title">${label('interviewSimulation')}</h2>
          <p class="feature-text">${label('interviewIntroShort')}</p>
        </div>
      </section>
      ${linkButton('#/interview', `👮 ${label('start')}`, 'button-accent button-large button-full')}

      <section class="page-section">
        <h2 class="section-title">${label('mixedPractice')}</h2>
        <div class="menu-list">
          ${modeRow({ category: 'immigration', section: 'questions' }, 'answer')}
          ${modeRow({}, 'listen')}
          ${modeRow({}, 'read')}
          ${modeRow({}, 'reverse')}
          ${menuRow('#/difficult', '⭐', 'practiseDifficult', `${Progress.getDifficultKeys().length} ${LABELS.cards.en}`)}
        </div>
      </section>
    `);
  }
};

// The practice modes for one topic (or one part of it).
const PracticeModesPage = {
  render(params) {
    const source = Data.getSourceParams(params);
    const category = Data.getCategory(params.get('category'));
    const section = params.get('section');
    Router.setTitle(LABELS.practise.en);
    const modes = ['listen', 'read', 'reverse'];
    if (!section || section === 'questions') modes.push('answer');

    Router.render(`
      ${category ? `
        <section class="category-header">
          ${itemPicture(category, 'category-header-emoji')}
          <div>
            <h2 class="category-header-english">${escapeHtml(category.title.en)}</h2>
            <p class="category-header-urdu" lang="ur" dir="rtl">${escapeHtml(category.title.ur)}</p>
            ${section ? `<p class="topic-detail">${escapeHtml(LABELS[section].en)}</p>` : ''}
          </div>
        </section>` : ''}
      <h2 class="section-title page-section">${label('chooseExercise')}</h2>
      <div class="menu-list">
        ${modes.map((mode) => modeRow(source, mode)).join('')}
      </div>
    `);
  }
};

const PRACTICE_MODES = {
  listen: { icon: '👂', labelKey: 'listenAndChoose', descriptionKey: 'listenDescription' },
  read: { icon: '👀', labelKey: 'readAndChoose', descriptionKey: 'readDescription' },
  reverse: { icon: '🔁', labelKey: 'urduToEnglish', descriptionKey: 'reverseDescription' },
  answer: { icon: '💬', labelKey: 'answerTheQuestion', descriptionKey: 'answerDescription' }
};

function modeRow(source, mode) {
  const practiceMode = PRACTICE_MODES[mode];
  return menuRow(routeLink('quiz', { ...source, mode }), practiceMode.icon, practiceMode.labelKey,
    LABELS[practiceMode.descriptionKey]);
}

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
          <p class="topic-detail">${items.length} ${escapeHtml(LABELS.cards.en)}</p>
        </div>
      </section>
      <div class="topic-actions">
        ${linkButton(routeLink('learn', source), `📖 ${label('startLearning')}`, 'button-primary button-large')}
        ${linkButton(routeLink('practice-modes', source), `🎯 ${label('practise')}`, 'button-large')}
      </div>
      <div class="item-list">
        ${items.map((item) => CategoryPage.itemCard(item)).join('')}
      </div>
    `);
  }
};

Router.register('practice', () => PracticePage.render());
Router.register('practice-modes', (params) => PracticeModesPage.render(params));
Router.register('difficult', () => DifficultPage.render());
