// "Me": the traveller's own story and the settings.
const MePage = {
  render() {
    const name = (Profile.get().name || '').trim();
    const storyCount = Profile.getStoryItems().length;
    Router.setTitle(LABELS.me.en);
    Router.render(`
      <section class="me-header">
        <span class="me-avatar" aria-hidden="true">👤</span>
        <h2 class="me-name">${name ? escapeHtml(name) : label('me')}</h2>
      </section>
      <div class="menu-list page-section">
        ${menuRow('#/my-story', '📝', 'myStory', storyCount ? `${storyCount} ${LABELS.sentences.en}` : '')}
        ${menuRow('#/difficult', '⭐', 'difficult', `${Progress.getDifficultKeys().length} ${LABELS.cards.en}`)}
        ${menuRow('#/settings', '⚙️', 'settings', '')}
      </div>
    `);
  }
};

// A large row link with an icon, an English + Urdu label and an optional detail line.
// The detail is plain text or an { en, ur } pair.
function menuRow(href, icon, labelKey, detail) {
  const detailText = typeof detail === 'object' && detail ? detail.en : detail;
  const detailUrdu = typeof detail === 'object' && detail ? detail.ur : '';
  return `
    <a class="menu-row" href="${escapeHtml(href)}">
      <span class="menu-icon" aria-hidden="true">${icon}</span>
      <span class="menu-text">
        ${label(labelKey)}
        ${detailText ? `<span class="menu-detail">${escapeHtml(detailText)}</span>` : ''}
        ${detailUrdu ? `<span class="menu-detail-urdu" lang="ur" dir="rtl">${escapeHtml(detailUrdu)}</span>` : ''}
      </span>
      <span class="menu-arrow" aria-hidden="true">›</span>
    </a>`;
}

Router.register('me', () => MePage.render());
