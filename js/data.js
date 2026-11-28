// Loads the lesson content from the JSON files in /data.
const Data = {
  sections: ['words', 'phrases', 'questions'],
  categories: [],
  categoriesById: {},
  itemsByKey: {},
  myStory: null,
  plans: null,

  async loadAll() {
    const index = await this.fetchJson('data/categories.json');
    const categoryFiles = index.categories.map((categoryId) => this.fetchJson(`data/${categoryId}.json`));
    const [categories, myStory, plans] = await Promise.all([
      Promise.all(categoryFiles),
      this.fetchJson('data/my-story.json'),
      this.fetchJson('data/plans.json')
    ]);
    categories.forEach((category) => this.addCategory(category));
    this.myStory = myStory;
    this.plans = plans;
  },

  async fetchJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return response.json();
  },

  // Every item gets a unique key like "immigration/purpose-of-visit",
  // which is used for difficult cards and progress.
  addCategory(category) {
    this.sections.forEach((section) => {
      category[section] = category[section] || [];
      category[section].forEach((item) => {
        item.category = category.id;
        item.section = section;
        item.key = `${category.id}/${item.id}`;
        this.itemsByKey[item.key] = item;
      });
    });
    this.categories.push(category);
    this.categoriesById[category.id] = category;
  },

  getCategory(categoryId) {
    return this.categoriesById[categoryId] || null;
  },

  getItem(key) {
    if (key.startsWith('my-story/')) return Profile.findStoryItem(key);
    return this.itemsByKey[key] || null;
  },

  getCategoryItems(categoryId, section, group) {
    const category = this.getCategory(categoryId);
    if (!category) return [];
    const sections = section ? [section] : this.sections;
    return sections
      .flatMap((sectionName) => category[sectionName] || [])
      .filter((item) => !group || item.group === group);
  },

  // The link parameters that describe which items a page uses.
  sourceKeys: ['category', 'section', 'group', 'difficult', 'story', 'day', 'review'],

  getSourceParams(params) {
    const source = {};
    this.sourceKeys.forEach((key) => {
      if (params.get(key)) source[key] = params.get(key);
    });
    return source;
  },

  // Items for a practice page, based on the link parameters:
  // ?category=…&section=…, ?day=…, ?review=…, ?difficult=1 or ?story=1.
  getItemsFromParams(params) {
    if (params.get('difficult')) return Progress.getDifficultItems();
    if (params.get('story')) return Profile.getStoryItems();
    if (params.get('review')) return Plan.getReviewItems(Number(params.get('review')));
    if (params.get('day')) return Plan.getDayItems(Number(params.get('day')));
    if (params.get('category')) {
      return this.getCategoryItems(params.get('category'), params.get('section'), params.get('group'));
    }
    return Object.values(this.itemsByKey);
  }
};
