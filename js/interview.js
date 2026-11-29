// Airport interview: a short role-play with questions from passport control.
const InterviewPage = {
  questionCount: 8,
  // Questions that are almost always asked at passport control.
  coreQuestionIds: ['purpose-of-visit', 'how-long', 'where-stay', 'return-ticket'],
  firstQuestionId: 'passport-please',
  lastQuestionId: 'welcome',

  questions: [],
  currentIndex: 0,
  results: [],
  hasAnswered: false,
  params: null,

  render(params) {
    this.params = params;
    Router.setTitle(LABELS.interviewSimulation.en);
    Router.render(`
      <section class="result-card interview-intro">
        <p class="result-emoji">🛂</p>
        <h2 class="result-title">${label('interviewSimulation')}</h2>
        <p class="interview-intro-english">${escapeHtml(LABELS.interviewIntro.en)}</p>
        <p class="interview-intro-urdu" lang="ur" dir="rtl">${escapeHtml(LABELS.interviewIntro.ur)}</p>
        <button type="button" class="button button-accent" id="start-interview">👮 ${label('start')}</button>
      </section>
    `);
    document.getElementById('start-interview').addEventListener('click', () => this.start());
  },

  start() {
    Progress.rememberActivity(this.params, 'interviewSimulation', '🛂');
    this.questions = this.pickQuestions();
    this.currentIndex = 0;
    this.results = [];
    this.showQuestion();
  },

  // First the passport, then the core questions and some random ones, in the order of the data file.
  pickQuestions() {
    const allQuestions = Data.getCategoryItems('immigration', 'questions');
    const byId = (id) => allQuestions.find((item) => item.id === id);
    const fixedIds = [this.firstQuestionId, ...this.coreQuestionIds];
    const otherQuestions = allQuestions.filter((item) =>
      !fixedIds.includes(item.id) && item.id !== this.lastQuestionId);
    const chosen = [
      ...this.coreQuestionIds.map(byId),
      ...pickRandom(otherQuestions, this.questionCount - fixedIds.length)
    ].filter(Boolean);
    chosen.sort((first, second) => allQuestions.indexOf(first) - allQuestions.indexOf(second));

    const allOtherQuestions = allQuestions.filter((item) => item.id !== this.lastQuestionId);
    return [byId(this.firstQuestionId), ...chosen].filter(Boolean).map((item) => {
      const correctAnswer = getBestAnswer(item);
      return { item, correctAnswer, options: buildAnswerOptions(item, correctAnswer, allOtherQuestions) };
    });
  },

  showQuestion() {
    const question = this.questions[this.currentIndex];
    const progressPercent = Math.round((this.currentIndex / this.questions.length) * 100);
    this.hasAnswered = false;

    Router.render(`
      <div class="progress-row">
        <div class="progress-bar"><span class="progress-bar-fill" style="width: ${progressPercent}%"></span></div>
        <span class="progress-count">${this.currentIndex + 1} / ${this.questions.length}</span>
      </div>
      <section class="officer-card">
        <span class="officer-emoji" aria-hidden="true">👮</span>
        <div class="officer-bubble">
          <div class="learn-audio">
            <button type="button" class="button button-primary" data-action="speak" data-text="${escapeHtml(question.item.en)}">🔊 ${label('listen')}</button>
            <button type="button" class="button button-slow" data-action="speak-slow" data-text="${escapeHtml(question.item.en)}">🐢 ${label('slow')}</button>
          </div>
          <button type="button" class="text-button" id="show-text">👁️ ${label('showText')}</button>
          <div id="hidden-text" hidden>
            <p class="quiz-english" lang="en">${escapeHtml(question.item.en)}</p>
            ${urduText(question.item.ur, 'quiz-urdu')}
          </div>
        </div>
      </section>
      <p class="quiz-instruction">${label('chooseBestAnswer')}</p>
      <div class="option-list">
        ${question.options.map((option, index) => `
          <button type="button" class="option-button" data-index="${index}" lang="en">${escapeHtml(option.text)}</button>`).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div>
    `);

    document.getElementById('show-text').addEventListener('click', (event) => {
      document.getElementById('hidden-text').hidden = false;
      event.currentTarget.hidden = true;
    });
    document.querySelectorAll('.option-button').forEach((button) => {
      button.addEventListener('click', () => this.chooseOption(Number(button.dataset.index)));
    });
    Speech.speak(question.item.en, false);
  },

  chooseOption(optionIndex) {
    if (this.hasAnswered) return;
    this.hasAnswered = true;

    const question = this.questions[this.currentIndex];
    const chosenOption = question.options[optionIndex];
    this.results.push({ question, isCorrect: chosenOption.isCorrect });
    if (!chosenOption.isCorrect) Progress.setDifficult(question.item.key, true);

    document.querySelectorAll('.option-button').forEach((button) => {
      const option = question.options[Number(button.dataset.index)];
      button.disabled = true;
      if (option.isCorrect) button.classList.add('is-correct');
      if (option === chosenOption && !option.isCorrect) button.classList.add('is-wrong');
    });

    const isLast = this.currentIndex === this.questions.length - 1;
    document.getElementById('hidden-text').hidden = false;
    document.getElementById('show-text').hidden = true;
    document.getElementById('quiz-feedback').innerHTML = `
      <div class="feedback-box ${chosenOption.isCorrect ? 'feedback-correct' : 'feedback-wrong'}">
        <p class="feedback-title">${chosenOption.isCorrect ? '✅ ' + label('correct') : '❌ ' + label('wrong')}</p>
        ${phraseBlock(question.correctAnswer, 'answer-block')}
      </div>
      <button type="button" class="button button-primary quiz-next" id="next-question">${isLast ? label('finish') : label('next')} →</button>
    `;
    document.getElementById('next-question').addEventListener('click', () => this.nextQuestion());
    document.getElementById('quiz-feedback').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    Speech.speak(question.correctAnswer.en, false);
  },

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex < this.questions.length) {
      this.showQuestion();
    } else {
      this.showResult();
    }
  },

  showResult() {
    Progress.recordActivity();
    Plan.completeStepFromParams(this.params);
    const score = this.results.filter((result) => result.isCorrect).length;
    const welcome = Data.getItem(`immigration/${this.lastQuestionId}`);

    Router.render(`
      ${welcome ? `<section class="officer-card officer-card-welcome">
        <span class="officer-emoji" aria-hidden="true">👮</span>
        <div class="officer-bubble">${phraseBlock(welcome)}</div>
      </section>` : ''}
      ${scoreCard(score, this.results.length)}
      <section class="page-section">
        <h2 class="section-title">${label('correctAnswers')}</h2>
        <div class="item-list">
          ${this.results.map((result) => this.resultCard(result)).join('')}
        </div>
      </section>
      <div class="button-stack page-section">
        ${Plan.backToDayButton(this.params)}
        <button type="button" class="button button-accent" id="interview-again">🔁 ${label('tryAgain')}</button>
        ${linkButton(routeLink('category', { id: 'immigration', section: 'questions' }), `🛂 ${escapeHtml(Data.getCategory('immigration').title.en)}`)}
      </div>
    `);
    document.getElementById('interview-again').addEventListener('click', () => this.start());
    if (welcome) Speech.speak(welcome.en, false);
  },

  resultCard(result) {
    return `
      <article class="item-card">
        <div class="item-card-top">
          <span class="item-emoji" aria-hidden="true">${result.isCorrect ? '✅' : '❌'}</span>
          <div class="item-card-text">
            ${phraseBlock(result.question.item)}
            <div class="answer-list">${phraseBlock(result.question.correctAnswer, 'answer-block')}</div>
          </div>
        </div>
      </article>`;
  }
};

Router.register('interview', (params) => InterviewPage.render(params));
