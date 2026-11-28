// Home page: learning plan and list of topics.
const HomePage = {
  render() {
    const name = (Profile.get().name || '').trim().split(' ')[0];
    Router.setTitle('Traveller');
    Router.render(`
      <section class="welcome">
        <p class="welcome-english">${name ? `Hello, ${escapeHtml(name)}! ` : ''}English for your trip to the Netherlands</p>
        <p class="welcome-urdu" lang="ur" dir="rtl">نیدرلینڈز کے سفر کے لیے انگریزی</p>
      </section>
      <div class="page-section">${Plan.homeSection()}</div>
      <section class="page-section">
        <h2 class="section-title">${label('categories')}</h2>
        <div class="category-grid">
          ${Data.categories.map((category, index) => this.categoryCard(category, index)).join('')}
        </div>
      </section>
    `);
    Plan.bindHomeEvents();
  },

  categoryCard(category, index) {
    return `
      <a class="category-card" href="${routeLink('category', { id: category.id })}">
        <span class="category-number">${index + 1}</span>
        ${itemPicture(category, 'category-emoji')}
        <span class="category-title-english">${escapeHtml(category.title.en)}</span>
        <span class="category-title-urdu" lang="ur" dir="rtl">${escapeHtml(category.title.ur)}</span>
      </a>`;
  }
};

Router.register('home', () => HomePage.render());
