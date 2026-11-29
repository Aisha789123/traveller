// Learn mode: one card at a time with picture, English, audio, Urdu and Dutch.
const LearnPage = {
  items: [],
  currentIndex: 0,
  params: null,
  touchStartX: null,

  render(params) {
    this.params = params;
    this.items = Data.getItemsFromParams(params);
    this.currentIndex = 0;
    Router.setTitle(LABELS.learn.en);

    if (!this.items.length) {
      Router.render(emptyMessage(params.get('difficult') ? 'noDifficult' : 'noItems'));
      return;
    }

    Progress.rememberActivity(params, 'learn', '📖');
    const onKeyDown = (event) => this.handleKey(event);
    document.addEventListener('keydown', onKeyDown);
    Router.leaveHandler = () => document.removeEventListener('keydown', onKeyDown);
    this.showCard();
  },

  showCard() {
    const item = this.items[this.currentIndex];
    const isLast = this.currentIndex === this.items.length - 1;
    const progressPercent = Math.round(((this.currentIndex + 1) / this.items.length) * 100);

    Router.render(`
      <div class="progress-row">
        <div class="progress-bar"><span class="progress-bar-fill" style="width: ${progressPercent}%"></span></div>
        <span class="progress-count">${this.currentIndex + 1} / ${this.items.length}</span>
      </div>
      <article class="learn-card" id="learn-card">
        <div class="learn-card-top">
          <span class="learn-section-label">${label(item.section || 'phrases')}</span>
          ${difficultButton(item.key)}
        </div>
        ${itemPicture(item, 'learn-emoji')}
        <p class="learn-english" lang="en">${escapeHtml(item.en)}</p>
        ${urduText(item.ur, 'learn-urdu')}
        ${dutchText(item.nl, 'learn-dutch')}
        <div class="learn-audio">
          <button type="button" class="button button-primary" data-action="speak" data-text="${escapeHtml(item.en)}">🔊 ${label('listen')}</button>
          <button type="button" class="button button-slow" data-action="speak-slow" data-text="${escapeHtml(item.en)}">🐢 ${label('slow')}</button>
        </div>
        ${item.section === 'questions' ? answerList(item) : ''}
      </article>
      <div class="button-row learn-controls">
        <button type="button" class="button" id="previous-card" ${this.currentIndex === 0 ? 'disabled' : ''}>← ${label('previous')}</button>
        <button type="button" class="button button-primary" id="next-card">${isLast ? label('finish') : label('next')} →</button>
      </div>
    `);

    document.getElementById('previous-card').addEventListener('click', () => this.goTo(this.currentIndex - 1));
    document.getElementById('next-card').addEventListener('click', () => this.goTo(this.currentIndex + 1));
    this.bindSwipe(document.getElementById('learn-card'));
    Progress.markLearned(item.key);
    Speech.autoSpeak(item.en);
  },

  goTo(index) {
    if (index < 0) return;
    if (index >= this.items.length) {
      this.showFinished();
      return;
    }
    this.currentIndex = index;
    this.showCard();
  },

  handleKey(event) {
    if (!document.getElementById('learn-card')) return;
    if (event.key === 'ArrowRight') this.goTo(this.currentIndex + 1);
    if (event.key === 'ArrowLeft') this.goTo(this.currentIndex - 1);
  },

  // Swipe left for the next card, right for the previous one.
  bindSwipe(cardElement) {
    cardElement.addEventListener('touchstart', (event) => {
      this.touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    cardElement.addEventListener('touchend', (event) => {
      if (this.touchStartX === null) return;
      const distance = event.changedTouches[0].clientX - this.touchStartX;
      this.touchStartX = null;
      if (Math.abs(distance) < 60) return;
      this.goTo(distance < 0 ? this.currentIndex + 1 : this.currentIndex - 1);
    });
  },

  showFinished() {
    Progress.recordActivity();
    Plan.completeStepFromParams(this.params);
    const source = Data.getSourceParams(this.params);
    Router.render(`
      <section class="result-card">
        <p class="result-emoji">🎉</p>
        <h2 class="result-title">${label('done')}</h2>
        <p class="result-text">${this.items.length} ${label('cards')}</p>
        <div class="button-stack">
          ${Plan.backToDayButton(this.params)}
          ${linkButton(routeLink('quiz', { ...source, mode: 'read' }), `👀 ${label('readAndChoose')}`, 'button-primary')}
          ${linkButton(routeLink('quiz', { ...source, mode: 'listen' }), `👂 ${label('listenAndChoose')}`)}
          <button type="button" class="button" id="learn-again">🔁 ${label('tryAgain')}</button>
        </div>
      </section>
    `);
    document.getElementById('learn-again').addEventListener('click', () => this.goTo(0));
  }
};

Router.register('learn', (params) => LearnPage.render(params));
