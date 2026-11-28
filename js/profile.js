// "My story": the traveller's own details and the personal sentences made from them.
const Profile = {
  languages: ['en', 'ur', 'nl'],

  get() {
    return Store.get('profile', {});
  },

  save(profile) {
    Store.set('profile', profile);
  },

  hasDetails() {
    return Object.values(this.get()).some((value) => value);
  },

  findOption(listName, optionId) {
    return Data.myStory[listName].find((option) => option.id === optionId) || null;
  },

  // A select value from a list, or the text typed after choosing "Other".
  optionText(listName, optionId, otherText, language) {
    if (optionId === 'other') return otherText || '';
    const option = this.findOption(listName, optionId);
    return option ? option[language] : '';
  },

  // Values for the {placeholders} in the sentence templates, per language.
  buildValues(language) {
    const profile = this.get();
    const values = {
      name: (profile.name || '').trim(),
      age: profile.age ? String(profile.age) : '',
      address: (profile.address || '').trim().replace(/\s*\n\s*/g, ', '),
      city: this.optionText('cities', profile.city, profile.cityOther, language),
      visitCity: this.optionText('visitCities', profile.visitCity, profile.visitCityOther, language)
    };

    if (profile.job === 'other' && profile.jobOther) {
      values.job = { en: `My job: ${profile.jobOther}.`, ur: `میرا کام: ${profile.jobOther}`, nl: `Mijn werk: ${profile.jobOther}.` }[language];
    } else {
      values.job = this.optionText('jobs', profile.job, '', language);
    }

    const relation = this.findOption('relations', profile.relation);
    if (relation) {
      const hostName = (profile.hostName || '').trim();
      if (!hostName) {
        values.relation = relation[language];
      } else if (relation.withName) {
        values.relation = relation.withName[language].replace('{hostName}', hostName);
      } else {
        values.relation = `${relation[language]} ${hostName}`;
      }
      values.relationship = relation.relationship[language];
    }

    const stayUnit = this.findOption('stayUnits', profile.stayUnit);
    const stayLength = Number(profile.stayLength);
    if (stayUnit && stayLength > 0) {
      values.stayLength = `${stayLength} ${stayUnit[language][stayLength === 1 ? 0 : 1]}`;
    }

    if (profile.returnDate) {
      const [, month, day] = profile.returnDate.split('-').map(Number);
      values.returnDate = `${day} ${Data.myStory.months[language][month - 1]}`;
    }

    values.companion = this.optionText('companions', profile.companion, '', language);
    return values;
  },

  // Turns a template into an item with English, Urdu and Dutch, or null when details are missing.
  fillTemplate(template, valuesByLanguage) {
    if (template.needs.some((name) => !valuesByLanguage.en[name])) return null;
    const filled = {};
    this.languages.forEach((language) => {
      filled[language] = template[language].replace(/\{([a-zA-Z]+)\}/g,
        (match, name) => valuesByLanguage[language][name] || '');
    });
    return filled;
  },

  getValuesByLanguage() {
    const valuesByLanguage = {};
    this.languages.forEach((language) => {
      valuesByLanguage[language] = this.buildValues(language);
    });
    return valuesByLanguage;
  },

  getStoryItems() {
    const valuesByLanguage = this.getValuesByLanguage();
    return Data.myStory.sentences
      .map((template) => {
        const filled = this.fillTemplate(template, valuesByLanguage);
        if (!filled) return null;
        return {
          ...filled,
          id: template.id,
          key: `my-story/${template.id}`,
          category: 'my-story',
          section: 'phrases',
          emoji: template.emoji,
          image: ''
        };
      })
      .filter(Boolean);
  },

  findStoryItem(key) {
    return this.getStoryItems().find((item) => item.key === key) || null;
  },

  getPersonalAnswer(questionKey) {
    const template = Data.myStory.answers.find((answer) => answer.questions.includes(questionKey));
    return template ? this.fillTemplate(template, this.getValuesByLanguage()) : null;
  }
};

const ProfilePage = {
  render(params) {
    Router.setTitle(LABELS.myStory.en);
    const profile = Profile.get();
    const story = Data.myStory;

    Router.render(`
      <section class="feature-card">
        <p class="feature-emoji">👤</p>
        <div>
          <p class="feature-text-large">${escapeHtml(LABELS.myStoryIntro.en)}</p>
          <p class="feature-text-urdu" lang="ur" dir="rtl">${escapeHtml(LABELS.myStoryIntro.ur)}</p>
        </div>
      </section>
      ${params.get('saved') ? `<p class="notice notice-success">✅ ${label('saved')}</p>` : ''}
      ${this.storySection()}
      <form class="profile-form page-section" id="profile-form" autocomplete="off">
        ${this.selectField('gender', 'gender', [
          { id: 'male', label: LABELS.man },
          { id: 'female', label: LABELS.woman }
        ], profile.gender)}
        ${this.textField('name', 'yourName', profile.name, 'text')}
        ${this.textField('age', 'yourAge', profile.age, 'number', 'min="1" max="120" inputmode="numeric"')}
        ${this.selectField('city', 'yourCity', this.cityOptions(story.cities), profile.city, profile.cityOther || '')}
        ${this.selectField('job', 'yourJob', story.jobs, profile.job, profile.jobOther || '')}
        ${this.selectField('relation', 'whoVisiting', story.relations, profile.relation)}
        ${this.textField('hostName', 'hostName', profile.hostName, 'text')}
        ${this.selectField('visitCity', 'visitCity', this.cityOptions(story.visitCities), profile.visitCity, profile.visitCityOther || '')}
        <div class="form-field">
          <label class="form-label" for="field-address">${label('stayAddress')}</label>
          <textarea class="text-input" id="field-address" name="address" rows="3">${escapeHtml(profile.address || '')}</textarea>
        </div>
        <div class="form-field">
          <label class="form-label" for="field-stayLength">${label('stayLength')}</label>
          <div class="form-inline">
            <input class="text-input" id="field-stayLength" name="stayLength" type="number" min="1" max="365" inputmode="numeric" value="${escapeHtml(profile.stayLength || '')}">
            <select class="text-input" name="stayUnit" aria-label="${escapeHtml(labelText('stayLength'))}">
              ${story.stayUnits.map((unit) => `<option value="${unit.id}" ${unit.id === (profile.stayUnit || 'weeks') ? 'selected' : ''}>${escapeHtml(unit.label.en)} / ${escapeHtml(unit.label.ur)}</option>`).join('')}
            </select>
          </div>
        </div>
        ${this.textField('returnDate', 'returnDate', profile.returnDate, 'date')}
        ${this.selectField('companion', 'companion', story.companions, profile.companion)}
        <p class="privacy-note">🔒 ${label('privacyNote')}</p>
        <button type="submit" class="button button-primary">💾 ${label('save')}</button>
      </form>
    `);
    this.bindEvents();
  },

  cityOptions(cities) {
    return cities.map((city) => ({ id: city.id, label: { en: city.en, ur: city.ur } }));
  },

  textField(name, labelKey, value, type, extraAttributes) {
    return `
      <div class="form-field">
        <label class="form-label" for="field-${name}">${label(labelKey)}</label>
        <input class="text-input" id="field-${name}" name="${name}" type="${type}" value="${escapeHtml(value || '')}" ${extraAttributes || ''}>
      </div>`;
  },

  // A list to choose from. When otherValue is given, an "Other" option with a text field is added.
  selectField(name, labelKey, options, selectedId, otherValue) {
    const allowsOther = otherValue !== undefined;
    const optionTags = options.map((option) =>
      `<option value="${option.id}" ${option.id === selectedId ? 'selected' : ''}>${escapeHtml(option.label.en)} / ${escapeHtml(option.label.ur)}</option>`);
    if (allowsOther) {
      optionTags.push(`<option value="other" ${selectedId === 'other' ? 'selected' : ''}>${escapeHtml(labelText('other'))}</option>`);
    }
    return `
      <div class="form-field">
        <label class="form-label" for="field-${name}">${label(labelKey)}</label>
        <select class="text-input" id="field-${name}" name="${name}" ${allowsOther ? 'data-other-field' : ''}>
          <option value="">${escapeHtml(labelText('choose'))}</option>
          ${optionTags.join('')}
        </select>
        ${allowsOther ? `<input class="text-input other-input" name="${name}Other" type="text" value="${escapeHtml(otherValue || '')}"
          placeholder="${escapeHtml(LABELS.typeInEnglish.en)}" aria-label="${escapeHtml(labelText('other'))}" ${selectedId === 'other' ? '' : 'hidden'}>` : ''}
      </div>`;
  },

  storySection() {
    const storyItems = Profile.getStoryItems();
    if (!storyItems.length) return '';
    return `
      <section class="page-section story-section" id="my-sentences">
        <h2 class="section-title">${label('mySentences')}</h2>
        <div class="practice-buttons">
          <button type="button" class="button button-accent" id="play-story">🔊 ${label('playAll')}</button>
          ${linkButton(routeLink('learn', { story: 1 }), `📖 ${label('learnMyStory')}`)}
          ${linkButton(routeLink('quiz', { story: 1, mode: 'listen' }), `👂 ${label('listenAndChoose')}`)}
        </div>
        <div class="item-list">
          ${storyItems.map((item) => CategoryPage.itemCard(item)).join('')}
        </div>
      </section>`;
  },

  bindEvents() {
    const form = document.getElementById('profile-form');
    form.querySelectorAll('[data-other-field]').forEach((select) => {
      select.addEventListener('change', () => {
        const otherInput = select.parentElement.querySelector('.other-input');
        otherInput.hidden = select.value !== 'other';
        if (!otherInput.hidden) otherInput.focus();
      });
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      Profile.save(Object.fromEntries(new FormData(form).entries()));
      if (window.location.hash === '#/my-story?saved=1') {
        Router.showCurrentPage();
      } else {
        window.location.hash = '#/my-story?saved=1';
      }
    });
    const playButton = document.getElementById('play-story');
    if (playButton) {
      playButton.addEventListener('click', () => {
        Speech.speakSequence(Profile.getStoryItems().map((item) => item.en));
      });
    }
  }
};

Router.register('my-story', (params) => ProfilePage.render(params));
