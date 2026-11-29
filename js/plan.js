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

  // The plan overview shown on the home page.
  homeSection() {
    if (!this.getLength()) {
      return `
        <section class="plan-card">
          <h2 class="plan-title">${label('choosePlan')}</h2>
          ${linkButton('#/settings', `⚙️ ${label('settings')}`, 'button-primary')}
        </section>`;
    }

    const days = this.getDays();
    const completedCount = this.getCompletedDayCount();
    const currentDayNumber = this.getCurrentDayNumber();
    const currentDay = days[currentDayNumber - 1];
    const progressPercent = Math.round((completedCount / days.length) * 100);

    return `
      <section class="plan-card">
        <div class="plan-stats">
          <div class="plan-stat">
            <span class="plan-stat-number">${completedCount} / ${days.length}</span>
            <span class="plan-stat-label">${label('daysCompleted')}</span>
          </div>
          <div class="plan-stat">
            <span class="plan-stat-number">🔥 ${Progress.getStreak()}</span>
            <span class="plan-stat-label">${label('streak')}</span>
          </div>
        </div>
        <div class="progress-bar"><span class="progress-bar-fill" style="width: ${progressPercent}%"></span></div>
        <a class="today-button" href="${routeLink('day', { number: currentDayNumber })}">
          <span class="today-emoji" aria-hidden="true">${currentDay.emoji}</span>
          <span class="today-text">
            <span class="today-day">${escapeHtml(LABELS.day.en)} ${currentDayNumber} · ${label('continueLesson')}</span>
            <span class="today-title">${escapeHtml(currentDay.title.en)}</span>
            <span class="today-title-urdu" lang="ur" dir="rtl">${escapeHtml(currentDay.title.ur)}</span>
          </span>
          <span class="today-arrow" aria-hidden="true">→</span>
        </a>
        <div class="day-grid">
          ${days.map((day, index) => this.dayTile(index + 1, currentDayNumber)).join('')}
        </div>
      </section>`;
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
