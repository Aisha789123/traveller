// Difficult cards and learning activity, saved in localStorage.
const Progress = {
  getDifficultKeys() {
    return Store.get('difficult', []);
  },

  isDifficult(itemKey) {
    return this.getDifficultKeys().includes(itemKey);
  },

  setDifficult(itemKey, isDifficult) {
    const keys = this.getDifficultKeys().filter((key) => key !== itemKey);
    if (isDifficult) keys.push(itemKey);
    Store.set('difficult', keys);
  },

  toggleDifficult(itemKey) {
    const isDifficult = !this.isDifficult(itemKey);
    this.setDifficult(itemKey, isDifficult);
    return isDifficult;
  },

  getDifficultItems() {
    return this.getDifficultKeys()
      .map((key) => Data.getItem(key))
      .filter(Boolean);
  },

  // Remembers that the user practised today, for the streak.
  recordActivity() {
    const today = dateString(new Date());
    const activeDays = Store.get('activeDays', []);
    if (!activeDays.includes(today)) {
      activeDays.push(today);
      Store.set('activeDays', activeDays.slice(-60));
    }
  },

  // Number of days in a row with practice, ending today or yesterday.
  getStreak() {
    const activeDays = new Set(Store.get('activeDays', []));
    const date = new Date();
    if (!activeDays.has(dateString(date))) date.setDate(date.getDate() - 1);
    let streak = 0;
    while (activeDays.has(dateString(date))) {
      streak++;
      date.setDate(date.getDate() - 1);
    }
    return streak;
  },

  // Cards that were shown in Learn mode count as learned.
  markLearned(itemKey) {
    const learnedKeys = Store.get('learned', []);
    if (!learnedKeys.includes(itemKey)) {
      learnedKeys.push(itemKey);
      Store.set('learned', learnedKeys);
    }
  },

  // Part of a topic that was learned, from 0 to 1.
  getLearnedShare(categoryId) {
    const total = Data.getCategoryItems(categoryId).length;
    if (!total) return 0;
    const learnedCount = Store.get('learned', []).filter((key) => key.startsWith(`${categoryId}/`)).length;
    return Math.min(learnedCount / total, 1);
  },

  // Remembers the last learn or practice page, for "Continue where you left off".
  rememberActivity(params, modeLabelKey, icon) {
    Store.set('lastActivity', {
      hash: window.location.hash,
      icon,
      mode: LABELS[modeLabelKey],
      title: this.describeSource(params)
    });
  },

  getLastActivity() {
    return Store.get('lastActivity', null);
  },

  describeSource(params) {
    if (params.get('day')) {
      return { en: `${LABELS.day.en} ${params.get('day')}`, ur: `${LABELS.day.ur} ${params.get('day')}` };
    }
    if (params.get('review')) return LABELS.reviewAllDays;
    if (params.get('difficult')) return LABELS.difficult;
    if (params.get('story')) return LABELS.myStory;
    const category = Data.getCategory(params.get('category'));
    return category ? category.title : LABELS.mixedPractice;
  },

  resetAll() {
    ['difficult', 'activeDays', 'dayProgress', 'learned', 'lastActivity'].forEach((key) => Store.remove(key));
  }
};
