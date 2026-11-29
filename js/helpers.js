// Shared helpers for building pages.

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shuffle(list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function pickRandom(list, count) {
  return shuffle(list).slice(0, count);
}

// Local date as YYYY-MM-DD.
function dateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Some Urdu sentences differ for men and women. They are written as
// {male form/female form} and resolved with the gender from "My story".
function resolveUrdu(text) {
  const gender = Store.get('profile', {}).gender;
  return String(text).replace(/\{([^/}]*)\/([^}]*)\}/g, (match, maleForm, femaleForm) => {
    if (gender === 'male') return maleForm;
    if (gender === 'female') return femaleForm;
    return `${maleForm} / ${femaleForm}`;
  });
}

// Listen and Slow buttons for an English text.
function audioButtons(englishText) {
  const text = escapeHtml(englishText);
  return `<div class="audio-buttons">` +
    `<button type="button" class="audio-button audio-button-normal" data-action="speak" data-text="${text}">` +
    `<span aria-hidden="true">🔊</span> ${escapeHtml(LABELS.listen.en)} <span lang="ur" dir="rtl">${escapeHtml(LABELS.listen.ur)}</span></button>` +
    `<button type="button" class="audio-button audio-button-slow" data-action="speak-slow" data-text="${text}">` +
    `<span aria-hidden="true">🐢</span> ${escapeHtml(LABELS.slow.en)} <span lang="ur" dir="rtl">${escapeHtml(LABELS.slow.ur)}</span></button>` +
    `</div>`;
}

function itemPicture(item, className) {
  if (item.image) {
    return `<img class="${className} item-photo" src="${escapeHtml(item.image)}" alt="">`;
  }
  return `<span class="${className}" aria-hidden="true">${item.emoji || '💬'}</span>`;
}

function urduText(text, className) {
  return `<p class="${className || 'urdu-text'}" lang="ur" dir="rtl">${escapeHtml(resolveUrdu(text))}</p>`;
}

function dutchText(text, className) {
  if (!Settings.get('showDutch') || !text) return '';
  return `<p class="${className || 'dutch-text'}" lang="nl"><span aria-hidden="true">🇳🇱</span> ${escapeHtml(text)}</p>`;
}

// English text, then Urdu, then Dutch, with the audio buttons under it.
function phraseBlock(phrase, extraClass) {
  return `<div class="phrase-block ${extraClass || ''}">` +
    `<p class="english-text" lang="en">${escapeHtml(phrase.en)}</p>` +
    urduText(phrase.ur) +
    dutchText(phrase.nl) +
    audioButtons(phrase.en) +
    `</div>`;
}

function emptyMessage(labelKey) {
  return `<p class="empty-message">${label(labelKey || 'noItems')}</p>`;
}

function linkButton(href, content, extraClass) {
  return `<a class="button ${extraClass || ''}" href="${escapeHtml(href)}">${content}</a>`;
}

// Builds "#/route?key=value" links.
function routeLink(route, params) {
  const query = new URLSearchParams(params || {}).toString();
  return `#/${route}${query ? '?' + query : ''}`;
}
