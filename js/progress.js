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

  resetAll() {
    ['difficult', 'activeDays', 'planProgress', 'plan'].forEach((key) => Store.remove(key));
  }
};
