// Small wrapper around localStorage. Storage can be blocked (private mode,
// full disk), so every call is wrapped and falls back to a default value.
const Store = {
  prefix: 'traveller.',

  get(key, fallbackValue) {
    try {
      const savedValue = localStorage.getItem(this.prefix + key);
      return savedValue === null ? fallbackValue : JSON.parse(savedValue);
    } catch (error) {
      return fallbackValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      // Nothing to do: the value simply stays.
    }
  }
};
