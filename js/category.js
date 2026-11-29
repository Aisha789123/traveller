// Topic page with three tabs: words, things I can say, what they ask me.
const CategoryPage = {
  render(params) {
    const category = Data.getCategory(params.get('id'));
    if (!category) {
      Router.render(emptyMessage('pageNotFound'));
      return;
    }
    const section = Data.sections.includes(params.get('section')) ? params.get('section') : 'words';
    const group = category.groups && category.groups[params.get('group')] ? params.get('group') : '';
    const items = category[section].filter((item) => !group || item.group === group);

    Router.setTitle(category.title.en);
    Router.render(`
      <section class="category-header">
        ${itemPicture(category, 'category-header-emoji')}
        <div>
          <h2 class="category-header-english">${escapeHtml(category.title.en)}</h2>
          <p class="category-header-urdu" lang="ur" dir="rtl">${escapeHtml(category.title.ur)}</p>
          ${dutchText(category.title.nl)}
        </div>
      </section>
      <div class="section-tabs" role="tablist">
        ${Data.sections.map((sectionName) => this.sectionTab(category, sectionName, section)).join('')}
      </div>
      ${this.groupFilter(category, section, group)}
      ${this.mainButtons(category, section, group, items)}
      ${this.personalSection(category, section)}
      <div class="item-list">
        ${items.length ? this.itemList(category, items) : emptyMessage()}
      </div>
    `);
  },

  sectionTab(category, sectionName, activeSection) {
    const isActive = sectionName === activeSection;
    return `
      <a class="section-tab ${isActive ? 'is-active' : ''}" role="tab" aria-selected="${isActive}"
        href="${routeLink('category', { id: category.id, section: sectionName })}">
        ${label(sectionName)}
        <span class="section-count">${category[sectionName].length}</span>
      </a>`;
  },

  // Long word lists (like numbers and months) can be filtered by group.
  groupFilter(category, section, activeGroup) {
    if (!category.groups || section !== 'words') return '';
    const groupLinks = [['', LABELS.all], ...Object.entries(category.groups)].map(([groupId, groupLabel]) => {
      const href = routeLink('category', groupId ? { id: category.id, section, group: groupId } : { id: category.id, section });
      return `<a class="group-chip ${groupId === activeGroup ? 'is-active' : ''}" href="${href}">` +
        `${escapeHtml(groupLabel.en)} <span lang="ur" dir="rtl">${escapeHtml(groupLabel.ur)}</span></a>`;
    });
    return `<div class="group-chips">${groupLinks.join('')}</div>`;
  },

  // One main action (learn) and one button that opens the practice modes.
  mainButtons(category, section, group, items) {
    if (!items.length) return '';
    const source = { category: category.id, section };
    if (group) source.group = group;
    return `
      <div class="topic-actions">
        ${linkButton(routeLink('learn', source), `📖 ${label('startLearning')}`, 'button-primary button-large')}
        ${linkButton(routeLink('practice-modes', source), `🎯 ${label('practise')}`, 'button-large')}
      </div>`;
  },

  // Personal sentences from "My story" on the topics where they are most useful.
  personalSection(category, section) {
    if (section !== 'phrases' || !['about-me', 'immigration'].includes(category.id)) return '';
    const storyItems = Profile.getStoryItems();
    if (!storyItems.length) {
      return `<div class="page-section">${linkButton('#/my-story', `👤 ${label('fillMyStory')}`, 'button-accent')}</div>`;
    }
    return `
      <section class="page-section personal-section">
        <h3 class="personal-section-title">✨ ${label('myStory')}</h3>
        ${storyItems.map((item) => phraseCard(item)).join('')}
        ${linkButton(routeLink('learn', { story: 1 }), `📖 ${label('learnMyStory')}`)}
      </section>`;
  },

  itemList(category, items) {
    let currentGroup = null;
    return items.map((item) => {
      let groupHeading = '';
      if (item.group && item.group !== currentGroup && category.groups) {
        currentGroup = item.group;
        const group = category.groups[item.group];
        groupHeading = `<h3 class="group-title">${escapeHtml(group.en)} <span lang="ur" dir="rtl">${escapeHtml(group.ur)}</span></h3>`;
      }
      return groupHeading + this.itemCard(item);
    }).join('');
  },

  itemCard(item) {
    return phraseCard(item, difficultButton(item.key), item.section === 'questions' ? answerList(item) : '');
  }
};

// A card with the picture and English on top, then Urdu, Dutch and the audio buttons.
// Extra markup can be added next to the English (like ⭐) and at the bottom (like answers).
function phraseCard(item, topMarkup, bottomMarkup) {
  return `
    <article class="item-card">
      <div class="item-card-top">
        ${itemPicture(item, 'item-emoji')}
        <p class="english-text item-card-english" lang="en">${escapeHtml(item.en)}</p>
        ${topMarkup || ''}
      </div>
      ${urduText(item.ur)}
      ${dutchText(item.nl)}
      ${audioButtons(item.en)}
      ${bottomMarkup || ''}
    </article>`;
}

// One answer in a highlighted box, used under a question.
function singleAnswerBox(answer) {
  return `<div class="answer-list">${phraseBlock(answer, 'answer-block')}</div>`;
}

function difficultButton(itemKey) {
  const isDifficult = Progress.isDifficult(itemKey);
  return `<button type="button" class="difficult-button ${isDifficult ? 'is-difficult' : ''}"
    data-action="toggle-difficult" data-key="${escapeHtml(itemKey)}"
    aria-pressed="${isDifficult}" aria-label="Mark as difficult">${isDifficult ? '⭐' : '☆'}</button>`;
}

function answerList(questionItem) {
  const answers = questionItem.answers || [];
  const personalAnswer = Profile.getPersonalAnswer(questionItem.key);
  return `
    <div class="answer-list">
      ${personalAnswer ? `
        <div class="personal-answer">
          <p class="personal-answer-title">✨ ${label('myAnswer')}</p>
          ${phraseBlock(personalAnswer, 'answer-block')}
        </div>` : ''}
      <p class="answer-list-title">${label('exampleAnswers')}</p>
      ${answers.map((answer) => phraseBlock(answer, 'answer-block')).join('')}
    </div>`;
}

Router.register('category', (params) => CategoryPage.render(params));
