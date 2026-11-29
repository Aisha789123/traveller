// The 15 or 20 day learning plan: daily lessons, steps and progress.
const Plan = {
  lengths: [15, 20],
  steps: {
    learn: { icon: '📖', labelKey: 'learn', route: 'learn' },
    read: { icon: '👀', labelKey: 'readAndChoose', route: 'quiz', mode: 'read' },
    listen: { icon: '👂', labelKey: 'listenAndChoose', route: 'quiz', mode: 'listen' },
    answer: { icon: '💬', labelKey: 'answerTheQuestion', route: 'quiz', mode: 'answer' },
    review: { icon: '🔄', labelKey: 'reviewEarlierDays', route: 'quiz', mode: 'read', isReview: true },
    reviewListen: { icon: '🎧', labelKey: 'reviewListening', route: 'quiz', mode: 'listen', isReview: true },
    interview: { icon: '🛂', labelKey: 'interviewSimulation', route: 'interview' }
  },

  getLength() {
    const length = Store.get('plan', {}).length;
    return this.lengths.includes(length) ? length : null;
  },

  setLength(length) {
    Store.set('plan', { length });
  },

  // Fewer than 18 days until the trip: the 15 day plan, otherwise the 20 day plan.
  lengthForDays(daysUntilTrip) {
    return daysUntilTrip < 18 ? 15 : 20;
  },

  getTripDate() {
    return Store.get('trip', {}).date || '';
  },

  setTripDate(tripDate) {
    Store.set('trip', { date: tripDate });
  },

  // Whole days from today until the trip, or null when there is no trip date.
  getDaysUntilTrip() {
    const tripDate = this.getTripDate();
    if (!tripDate) return null;
    const [year, month, day] = tripDate.split('-').map(Number);
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.round((new Date(year, month - 1, day) - startOfToday) / 86400000);
  },

  getDays() {
    const length = this.getLength();
    return length ? Data.plans[length] : [];
  },

  getDay(dayNumber) {
    return this.getDays()[dayNumber - 1] || null;
  },

  // Parts look like "basics", "basics/phrases" or "basics/words/numbers".
  getPartItems(part) {
    const [categoryId, section, group] = part.split('/');
    return Data.getCategoryItems(categoryId, section, group);
  },

  getDayItems(dayNumber) {
    const day = this.getDay(dayNumber);
    return day ? day.parts.flatMap((part) => this.getPartItems(part)) : [];
  },

  // Everything from the days before this one, for review.
  getReviewItems(dayNumber) {
    const items = [];
    for (let number = 1; number < dayNumber; number++) {
      items.push(...this.getDayItems(number));
    }
    return [...new Set(items)];
  },

  getDaySteps(dayNumber) {
    const day = this.getDay(dayNumber);
    if (!day) return [];
    if (day.steps) return day.steps;
    const steps = ['learn', 'read', 'listen'];
    if (this.getDayItems(dayNumber).some((item) => item.section === 'questions')) steps.push('answer');
    if (dayNumber > 1) steps.push('review');
    return steps;
  },

  getAllProgress() {
    return Store.get('planProgress', {});
  },

  getCompletedSteps(dayNumber) {
    const planProgress = this.getAllProgress()[this.getLength()] || {};
    return planProgress[dayNumber] || [];
  },

  completeStep(dayNumber, stepName) {
    const length = this.getLength();
    if (!length || !this.getDay(dayNumber)) return;
    const allProgress = this.getAllProgress();
    const planProgress = allProgress[length] || {};
    const completedSteps = planProgress[dayNumber] || [];
    if (!completedSteps.includes(stepName)) completedSteps.push(stepName);
    planProgress[dayNumber] = completedSteps;
    allProgress[length] = planProgress;
    Store.set('planProgress', allProgress);
  },

  // Called when a learn, quiz or interview page is finished.
  completeStepFromParams(params) {
    if (params.get('day') && params.get('step')) {
      this.completeStep(Number(params.get('day')), params.get('step'));
    }
  },

  isDayComplete(dayNumber) {
    const completedSteps = this.getCompletedSteps(dayNumber);
    return this.getDaySteps(dayNumber).every((step) => completedSteps.includes(step));
  },

  getCompletedDayCount() {
    return this.getDays().filter((day, index) => this.isDayComplete(index + 1)).length;
  },

  // The first day that is not finished yet.
  getCurrentDayNumber() {
    const days = this.getDays();
    const index = days.findIndex((day, dayIndex) => !this.isDayComplete(dayIndex + 1));
    return index === -1 ? days.length : index + 1;
  },

  stepLink(dayNumber, stepName) {
    const step = this.steps[stepName];
    const params = { day: dayNumber, step: stepName };
    if (step.mode) params.mode = step.mode;
    if (step.isReview) params.review = dayNumber;
    return routeLink(step.route, params);
  },

  backToDayButton(params) {
    if (!params.get('day') || !params.get('step')) return '';
    return linkButton(routeLink('day', { number: params.get('day') }), `📅 ${label('backToDay')}`, 'button-accent');
  },

  // The "Today's lesson" card on the home page.
  todayCard() {
    if (!this.getLength()) {
      return `
        <section class="today-card">
          <h2 class="today-heading">${label('choosePlan')}</h2>
          ${linkButton('#/settings', `⚙️ ${label('settings')}`, 'button-primary button-large')}
        </section>`;
    }

    const days = this.getDays();
    const completedCount = this.getCompletedDayCount();
    const isPlanDone = completedCount === days.length;
    const currentDayNumber = this.getCurrentDayNumber();
    const currentDay = days[currentDayNumber - 1];
    const progressPercent = Math.round((completedCount / days.length) * 100);
    const startLink = isPlanDone ? '#/interview' : routeLink('day', { number: currentDayNumber });

    return `
      <section class="today-card">
        <p class="today-day">${escapeHtml(LABELS.day.en)} ${currentDayNumber} ${escapeHtml(LABELS.of.en)} ${days.length}</p>
        <h2 class="today-heading">${label(isPlanDone ? 'planDone' : 'todaysLesson')}</h2>
        <div class="today-lesson">
          <span class="today-emoji" aria-hidden="true">${isPlanDone ? '🏆' : currentDay.emoji}</span>
          <div class="today-lesson-text">
            <p class="today-title">${escapeHtml(currentDay.title.en)}</p>
            <p class="today-title-urdu" lang="ur" dir="rtl">${escapeHtml(currentDay.title.ur)}</p>
          </div>
        </div>
        ${linkButton(startLink, `▶ ${label(isPlanDone ? 'interviewSimulation' : 'start')}`, 'button-accent button-large today-start')}
        ${this.tripCountdown()}
        <div class="today-progress">
          <div class="progress-bar"><span class="progress-bar-fill" style="width: ${progressPercent}%"></span></div>
          <p class="today-progress-text">${completedCount} / ${days.length} ${escapeHtml(LABELS.daysCompleted.en)}</p>
          <p class="today-progress-urdu" lang="ur" dir="rtl">${days.length} ${escapeHtml(LABELS.of.ur)} ${completedCount} ${escapeHtml(LABELS.daysCompleted.ur)}</p>
          ${this.streakText()}
        </div>
        <details class="all-days">
          <summary class="all-days-toggle">${label('allDays')}</summary>
          <div class="day-grid">
            ${days.map((day, index) => this.dayTile(index + 1, currentDayNumber)).join('')}
          </div>
        </details>
      </section>`;
  },

  streakText() {
    const streak = Progress.getStreak();
    if (streak < 2) return '';
    return `<p class="today-progress-text">🔥 ${escapeHtml(LABELS.streak.en.replace('{days}', streak))}
      <span class="label-ur" lang="ur" dir="rtl">${escapeHtml(LABELS.streak.ur.replace('{days}', streak))}</span></p>`;
  },

  tripCountdown() {
    const daysUntilTrip = this.getDaysUntilTrip();
    if (daysUntilTrip === null || daysUntilTrip < 0) return '';
    const key = daysUntilTrip === 0 ? 'tripToday' : daysUntilTrip === 1 ? 'tripTomorrow' : 'daysUntilTrip';
    const text = LABELS[key];
    return `
      <p class="trip-countdown">✈️
        <span>${escapeHtml(text.en.replace('{days}', daysUntilTrip))}</span>
        <span class="label-ur" lang="ur" dir="rtl">${escapeHtml(text.ur.replace('{days}', daysUntilTrip))}</span>
      </p>`;
  },

  dayTile(dayNumber, currentDayNumber) {
    const isComplete = this.isDayComplete(dayNumber);
    const stateClass = isComplete ? 'is-complete' : dayNumber === currentDayNumber ? 'is-current' : '';
    return `<a class="day-tile ${stateClass}" href="${routeLink('day', { number: dayNumber })}" aria-label="${escapeHtml(LABELS.day.en)} ${dayNumber}">
      ${isComplete ? '✓' : dayNumber}</a>`;
  },
};

const DayPage = {
  render(params) {
    const dayNumber = Number(params.get('number'));
    const day = Plan.getDay(dayNumber);
    if (!day) {
      Router.replace('#/home');
      return;
    }

    const completedSteps = Plan.getCompletedSteps(dayNumber);
    const steps = Plan.getDaySteps(dayNumber);
    const days = Plan.getDays();
    Router.setTitle(`${LABELS.day.en} ${dayNumber}`);

    Router.render(`
      <section class="category-header">
        <span class="category-header-emoji" aria-hidden="true">${day.emoji}</span>
        <div>
          <p class="day-number">${escapeHtml(LABELS.day.en)} ${dayNumber} / ${days.length}</p>
          <h2 class="category-header-english">${escapeHtml(day.title.en)}</h2>
          <p class="category-header-urdu" lang="ur" dir="rtl">${escapeHtml(day.title.ur)}</p>
        </div>
      </section>
      ${Plan.isDayComplete(dayNumber) ? `<p class="notice notice-success">🎉 ${label('dayComplete')}</p>` : ''}
      ${day.showStoryTip && !Profile.hasDetails() ? `<div class="page-section">${linkButton('#/my-story', `👤 ${label('fillMyStory')}`, 'button-accent')}</div>` : ''}
      <ol class="step-list">
        ${steps.map((stepName, index) => this.stepRow(dayNumber, stepName, index, completedSteps.includes(stepName))).join('')}
      </ol>
      <section class="page-section">
        <h2 class="section-title">${label('todayTopics')}</h2>
        <div class="topic-list">
          ${this.partLinks(day)}
        </div>
      </section>
      <div class="button-row">
        ${dayNumber > 1 ? linkButton(routeLink('day', { number: dayNumber - 1 }), `← ${escapeHtml(LABELS.day.en)} ${dayNumber - 1}`) : ''}
        ${dayNumber < days.length ? linkButton(routeLink('day', { number: dayNumber + 1 }), `${escapeHtml(LABELS.day.en)} ${dayNumber + 1} →`) : ''}
      </div>
    `);
  },

  stepRow(dayNumber, stepName, index, isDone) {
    const step = Plan.steps[stepName];
    return `
      <li>
        <a class="step-row ${isDone ? 'is-done' : ''}" href="${Plan.stepLink(dayNumber, stepName)}">
          <span class="step-number">${isDone ? '✓' : index + 1}</span>
          <span class="step-icon" aria-hidden="true">${step.icon}</span>
          <span class="step-label">${label(step.labelKey)}</span>
        </a>
      </li>`;
  },

  // Links to the topics in this lesson, with the number of cards.
  partLinks(day) {
    return day.parts.map((part) => {
      const [categoryId, section, group] = part.split('/');
      const category = Data.getCategory(categoryId);
      if (!category) return '';
      const params = { id: categoryId };
      if (section) params.section = section;
      if (group) params.group = group;
      const sectionLabel = section ? LABELS[section] : null;
      const groupLabel = group && category.groups ? category.groups[group] : null;
      const detail = [sectionLabel, groupLabel].filter(Boolean).map((text) => text.en).join(' · ');
      return `
        <a class="topic-row" href="${routeLink('category', params)}">
          ${itemPicture(category, 'topic-emoji')}
          <span class="topic-title">${escapeHtml(category.title.en)}${detail ? `<span class="topic-detail">${escapeHtml(detail)}</span>` : ''}</span>
          <span class="section-count">${Plan.getPartItems(part).length}</span>
        </a>`;
    }).join('');
  }
};

Router.register('day', (params) => DayPage.render(params));
