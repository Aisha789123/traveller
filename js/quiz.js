// Multiple choice practice.
// Modes: listen (hear English, choose Urdu), read (see English, choose Urdu),
// reverse (see Urdu, choose English) and answer (hear a question, choose a good answer).
const QuizPage = {
  maxQuestions: 10,
  optionCount: 4,
  modes: {
    listen: { titleKey: 'listenAndChoose', icon: '👂' },
    read: { titleKey: 'readAndChoose', icon: '👀' },
    reverse: { titleKey: 'urduToEnglish', icon: '🔁' },
    answer: { titleKey: 'answerTheQuestion', icon: '💬' }
  },

  params: null,
  mode: 'read',
  questions: [],
  currentIndex: 0,
  mistakes: [],
  hasAnswered: false,

  render(params) {
    this.params = params;
    this.mode = this.modes[params.get('mode')] ? params.get('mode') : 'read';
    Router.setTitle(LABELS[this.modes[this.mode].titleKey].en);

    const items = Data.getItemsFromParams(params);
    this.questions = this.mode === 'answer' ? this.buildAnswerQuestions(items) : this.buildMeaningQuestions(items);
    this.currentIndex = 0;
    this.mistakes = [];

    if (!this.questions.length) {
      Router.render(emptyMessage(params.get('difficult') ? 'noDifficult' : 'noItems'));
      return;
    }
    Progress.rememberActivity(params, this.modes[this.mode].titleKey, this.modes[this.mode].icon);
    this.showQuestion();
  },

  // Questions about the meaning of words and sentences.
  buildMeaningQuestions(items) {
    const textKey = this.mode === 'reverse' ? 'en' : 'ur';
    return pickRandom(items, this.maxQuestions).map((item) => {
      const distractors = this.findDistractors(item, items, textKey);
      const options = shuffle([item, ...distractors]).map((option) => ({
        text: option[textKey],
        isCorrect: option === item
      }));
      return { item, options };
    });
  },

  // Items with a different meaning, first from the same list, then from the same topic, then from everything.
  findDistractors(item, items, textKey) {
    const usedTexts = new Set([item[textKey]]);
    const distractors = [];
    const candidateLists = [
      items.filter((candidate) => candidate.section === item.section),
      items,
      Data.getCategoryItems(item.category, item.section),
      Object.values(Data.itemsByKey).filter((candidate) => candidate.section === item.section)
    ];
    for (const candidates of candidateLists) {
      for (const candidate of shuffle(candidates)) {
        if (distractors.length === this.optionCount - 1) return distractors;
        if (usedTexts.has(candidate[textKey])) continue;
        usedTexts.add(candidate[textKey]);
        distractors.push(candidate);
      }
    }
    return distractors;
  },

  // Questions people ask, with one good answer and answers to other questions.
  // Questions marked "notInAnswerQuiz" (like "Sorry?") stay in Learn mode only.
  buildAnswerQuestions(items) {
    let questionItems = items.filter((item) => item.section === 'questions' && !item.notInAnswerQuiz);
    if (!questionItems.length) questionItems = Data.getCategoryItems('immigration', 'questions');

    return pickRandom(questionItems, this.maxQuestions).map((item) => {
      const correctAnswer = getBestAnswer(item);
      return { item, correctAnswer, options: buildAnswerOptions(item, correctAnswer) };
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
      <section class="quiz-question">${this.questionMarkup(question.item)}</section>
      <p class="quiz-instruction">${label(this.mode === 'reverse' ? 'chooseEnglish' : this.mode === 'answer' ? 'chooseBestAnswer' : 'whatDoesItMean')}</p>
      <div class="option-list">
        ${question.options.map((option, index) => this.optionMarkup(option, index)).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div>
    `);

    document.querySelectorAll('.option-button').forEach((button) => {
      button.addEventListener('click', () => this.chooseOption(Number(button.dataset.index)));
    });
    const showTextButton = document.getElementById('show-text');
    if (showTextButton) {
      showTextButton.addEventListener('click', () => {
        document.getElementById('hidden-text').hidden = false;
        showTextButton.hidden = true;
      });
    }
    if (this.mode === 'listen' || this.mode === 'answer') {
      Speech.speak(question.item.en, false);
    } else if (this.mode === 'read') {
      Speech.autoSpeak(question.item.en);
    }
  },

  questionMarkup(item) {
    if (this.mode === 'listen' || this.mode === 'answer') {
      return `
        <span class="quiz-emoji" aria-hidden="true">${this.mode === 'answer' ? '👮' : '👂'}</span>
        <div class="learn-audio">
          <button type="button" class="button button-primary" data-action="speak" data-text="${escapeHtml(item.en)}">🔊 ${label('listen')}</button>
          <button type="button" class="button button-slow" data-action="speak-slow" data-text="${escapeHtml(item.en)}">🐢 ${label('slow')}</button>
        </div>
        <button type="button" class="text-button" id="show-text">👁️ ${label('showText')}</button>
        <div id="hidden-text" hidden>
          <p class="quiz-english" lang="en">${escapeHtml(item.en)}</p>
          ${this.mode === 'answer' ? urduText(item.ur, 'quiz-urdu') : ''}
        </div>`;
    }
    if (this.mode === 'reverse') {
      return `
        ${itemPicture(item, 'quiz-emoji')}
        ${urduText(item.ur, 'quiz-urdu')}
        ${dutchText(item.nl)}`;
    }
    return `
      ${itemPicture(item, 'quiz-emoji')}
      <p class="quiz-english" lang="en">${escapeHtml(item.en)}</p>
      ${audioButtons(item.en)}`;
  },

  optionMarkup(option, index) {
    const isUrdu = this.mode === 'listen' || this.mode === 'read';
    const text = isUrdu ? resolveUrdu(option.text) : option.text;
    const languageAttributes = isUrdu ? 'lang="ur" dir="rtl"' : 'lang="en"';
    return `<button type="button" class="option-button ${isUrdu ? 'option-urdu' : ''}" data-index="${index}" ${languageAttributes}>${escapeHtml(text)}</button>`;
  },

  chooseOption(optionIndex) {
    if (this.hasAnswered) return;
    this.hasAnswered = true;

    const question = this.questions[this.currentIndex];
    const chosenOption = question.options[optionIndex];
    document.querySelectorAll('.option-button').forEach((button) => {
      const option = question.options[Number(button.dataset.index)];
      button.disabled = true;
      if (option.isCorrect) button.classList.add('is-correct');
      if (option === chosenOption && !option.isCorrect) button.classList.add('is-wrong');
    });

    if (!chosenOption.isCorrect) {
      this.mistakes.push(question);
      Progress.setDifficult(question.item.key, true);
    }

    const solution = this.mode === 'answer' ? question.correctAnswer : question.item;
    const hiddenText = document.getElementById('hidden-text');
    if (hiddenText) {
      hiddenText.hidden = false;
      document.getElementById('show-text').hidden = true;
    }
    const isLast = this.currentIndex === this.questions.length - 1;
    document.getElementById('quiz-feedback').innerHTML = `
      ${feedbackBox(chosenOption.isCorrect, phraseBlock(solution))}
      <button type="button" class="button button-primary quiz-next" id="next-question">${isLast ? label('finish') : label('next')} →</button>
    `;
    document.getElementById('next-question').addEventListener('click', () => this.nextQuestion());
    document.getElementById('quiz-feedback').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    Speech.speak(solution.en, false);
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
    const total = this.questions.length;
    const score = total - this.mistakes.length;
    const source = Data.getSourceParams(this.params);
    Router.render(`
      ${scoreCard(score, total)}
      ${this.mistakes.length ? `
        <section class="page-section">
          <h2 class="section-title">${label('review')}</h2>
          <div class="item-list">
            ${this.mistakes.map((question) => this.mistakeCard(question)).join('')}
          </div>
        </section>` : ''}
      <div class="button-stack page-section">
        ${Plan.backToDayButton(this.params)}
        <button type="button" class="button button-primary" id="quiz-again">🔁 ${label('tryAgain')}</button>
        ${linkButton(routeLink('learn', source), `📖 ${label('learn')}`)}
      </div>
    `);
    document.getElementById('quiz-again').addEventListener('click', () => this.render(this.params));
  },

  mistakeCard(question) {
    return phraseCard(question.item, '', this.mode === 'answer' ? singleAnswerBox(question.correctAnswer) : '');
  }
};

// The answer to show as "correct": the traveller's own answer when there is one.
function getBestAnswer(questionItem) {
  return Profile.getPersonalAnswer(questionItem.key) || questionItem.answers[0];
}

// Replies that fit almost any question are never used as wrong options: short replies
// like "Yes." or "Okay.", polite replies, "I don't know", and questions back like "How long?".
const GENERIC_REPLY_PATTERN = /^(yes|no|okay|here|of course|one moment|sure|fine|good|great|very|just|not|nothing|a little|only a little|i don't know|i am not sure|i am fine)\b|thank|sorry|\?$/i;

// One good answer plus wrong answers. The wrong answers come from the question's own
// "wrongOptions" list first, then from questions about other subjects, so a wrong
// option is never also a good answer (no family answers for "Who are you visiting?").
function buildAnswerOptions(questionItem, correctAnswer, optionCount = 3) {
  const options = [{ text: correctAnswer.en, isCorrect: true }];
  const usedTexts = new Set(questionItem.answers.map((answer) => answer.en));
  usedTexts.add(correctAnswer.en);

  const addWrongOption = (answer) => {
    if (options.length === optionCount || usedTexts.has(answer.en)) return;
    usedTexts.add(answer.en);
    options.push({ text: answer.en, isCorrect: false });
  };

  shuffle(questionItem.wrongOptions || []).forEach(addWrongOption);

  for (const other of getUnrelatedQuestions(questionItem)) {
    if (options.length === optionCount) break;
    const answer = shuffle(other.answers).find((candidate) =>
      !usedTexts.has(candidate.en) && !GENERIC_REPLY_PATTERN.test(candidate.en));
    if (answer) addWrongOption(answer);
  }
  return shuffle(options);
}

// Questions that share no subject with this question: other topics first, then the same topic.
function getUnrelatedQuestions(questionItem) {
  const subjects = questionItem.subjects || [];
  const unrelated = Object.values(Data.itemsByKey).filter((item) => item.section === 'questions' &&
    item !== questionItem && !(item.subjects || []).some((subject) => subjects.includes(subject)));
  const otherTopics = unrelated.filter((item) => item.category !== questionItem.category);
  const sameTopic = unrelated.filter((item) => item.category === questionItem.category);
  return [...shuffle(otherTopics), ...shuffle(sameTopic)];
}

// A big ✓ or ✗, followed by the right answer with its audio.
function feedbackBox(isCorrect, answerMarkup) {
  return `
    <div class="feedback-box ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}">
      <div class="feedback-header">
        <span class="feedback-icon" aria-hidden="true">${isCorrect ? '✓' : '✗'}</span>
        <p class="feedback-title">${label(isCorrect ? 'correct' : 'wrong')}</p>
      </div>
      <p class="feedback-answer-label">${label('rightAnswer')}</p>
      ${answerMarkup}
    </div>`;
}

function scoreCard(score, total) {
  const ratio = total ? score / total : 0;
  const emoji = ratio === 1 ? '🏆' : ratio >= 0.7 ? '🎉' : ratio >= 0.4 ? '👍' : '💪';
  return `
    <section class="result-card">
      <p class="result-emoji">${emoji}</p>
      <h2 class="result-title">${label('score')}</h2>
      <p class="result-score">${score} / ${total}</p>
    </section>`;
}

Router.register('quiz', (params) => QuizPage.render(params));
