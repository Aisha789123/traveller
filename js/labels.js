// Interface labels in English and Urdu.
const LABELS = {
  home: { en: 'Home', ur: 'ہوم' },
  practice: { en: 'Practice', ur: 'مشق' },
  interview: { en: 'Interview', ur: 'انٹرویو' },
  difficult: { en: 'Difficult', ur: 'مشکل' },
  myStory: { en: 'My story', ur: 'میری کہانی' },
  settings: { en: 'Settings', ur: 'سیٹنگز' },
  back: { en: 'Back', ur: 'پیچھے' },
  next: { en: 'Next', ur: 'آگے' },
  finish: { en: 'Finish', ur: 'ختم' },
  cards: { en: 'cards', ur: 'کارڈز' },
  all: { en: 'All', ur: 'سب' },
  categories: { en: 'Topics', ur: 'موضوعات' },
  words: { en: 'Words', ur: 'الفاظ' },
  phrases: { en: 'Things I can say / ask', ur: 'کہنے اور پوچھنے کی باتیں' },
  questions: { en: 'What they ask me', ur: 'لوگ مجھ سے کیا پوچھیں گے' },
  exampleAnswers: { en: 'You can answer', ur: 'آپ یہ جواب دے سکتے ہیں' },
  myAnswer: { en: 'My answer', ur: 'میرا جواب' },
  myAnswers: { en: 'My own answers', ur: 'میرے اپنے جواب' },
  listen: { en: 'Listen', ur: 'سنیں' },
  slow: { en: 'Slow', ur: 'آہستہ' },
  learn: { en: 'Learn', ur: 'سیکھیں' },
  listenAndChoose: { en: 'Listen & choose', ur: 'سنیں اور چنیں' },
  readAndChoose: { en: 'Read & choose', ur: 'پڑھیں اور چنیں' },
  urduToEnglish: { en: 'Urdu → English', ur: 'اردو سے انگریزی' },
  answerTheQuestion: { en: 'Answer the question', ur: 'سوال کا جواب دیں' },
  interviewSimulation: { en: 'Airport interview', ur: 'ایئرپورٹ انٹرویو' },
  practiseDifficult: { en: 'Practise difficult', ur: 'مشکل کارڈز کی مشق' },
  mixedPractice: { en: 'Mixed practice', ur: 'ملی جلی مشق' },
  byTopic: { en: 'Practise by topic', ur: 'موضوع کے حساب سے مشق' },
  interviewIntroShort: {
    en: 'Practise the questions at passport control.',
    ur: 'پاسپورٹ کنٹرول کے سوالوں کی مشق کریں۔'
  },
  interviewIntro: {
    en: 'You have just landed at Schiphol Airport. The officer at passport control asks you some questions. Listen and choose the best answer.',
    ur: 'آپ ابھی اسخیپول ایئرپورٹ پر اترے ہیں۔ پاسپورٹ کنٹرول پر افسر آپ سے کچھ سوال پوچھے گا۔ غور سے سنیں اور بہترین جواب چنیں۔'
  },
  correctAnswers: { en: 'Questions and good answers', ur: 'سوال اور اچھے جواب' },
  markDifficult: { en: 'Difficult', ur: 'مشکل' },
  correct: { en: 'Correct!', ur: 'درست!' },
  wrong: { en: 'Not correct', ur: 'غلط' },
  correctAnswerIs: { en: 'The right answer', ur: 'صحیح جواب' },
  score: { en: 'Your score', ur: 'آپ کا اسکور' },
  tryAgain: { en: 'Try again', ur: 'دوبارہ کوشش کریں' },
  done: { en: 'Done', ur: 'مکمل' },
  start: { en: 'Start', ur: 'شروع کریں' },
  showText: { en: 'Show text', ur: 'لکھا ہوا دکھائیں' },
  whatDoesItMean: { en: 'What does it mean?', ur: 'اس کا مطلب کیا ہے؟' },
  chooseEnglish: { en: 'Choose the English', ur: 'انگریزی چنیں' },
  chooseBestAnswer: { en: 'Choose the best answer', ur: 'بہترین جواب چنیں' },
  save: { en: 'Save', ur: 'محفوظ کریں' },
  saved: { en: 'Saved', ur: 'محفوظ ہو گیا' },
  learningPlan: { en: 'Learning plan', ur: 'سیکھنے کا پلان' },
  choosePlan: { en: 'Choose your plan', ur: 'اپنا پلان چنیں' },
  days15: { en: '15 days', ur: '15 دن' },
  days20: { en: '20 days', ur: '20 دن' },
  day: { en: 'Day', ur: 'دن' },
  today: { en: 'Today', ur: 'آج' },
  daysCompleted: { en: 'Days completed', ur: 'مکمل دن' },
  streak: { en: 'Streak', ur: 'لگاتار دن' },
  continueLesson: { en: 'Continue', ur: 'جاری رکھیں' },
  review: { en: 'Review', ur: 'دہرائی' },
  reviewEarlierDays: { en: 'Review earlier days', ur: 'پچھلے دنوں کی دہرائی' },
  reviewListening: { en: 'Review: listening', ur: 'دہرائی: سننا' },
  backToDay: { en: 'Back to today\'s lesson', ur: 'آج کے سبق پر واپس' },
  dayComplete: { en: 'This day is complete. Well done!', ur: 'یہ دن مکمل ہو گیا۔ شاباش!' },
  todayTopics: { en: 'In this lesson', ur: 'اس سبق میں' },
  planExplanation: {
    en: 'Every day a short lesson of 15–20 minutes. The last days are review and interview practice.',
    ur: 'ہر روز 15 سے 20 منٹ کا چھوٹا سا سبق۔ آخری دنوں میں دہرائی اور انٹرویو کی مشق۔'
  },
  noItems: { en: 'Nothing here yet.', ur: 'ابھی یہاں کچھ نہیں ہے۔' },
  noDifficult: {
    en: 'No difficult cards yet. Tap ⭐ on a card to add it here.',
    ur: 'ابھی کوئی مشکل کارڈ نہیں۔ کسی کارڈ پر ⭐ دبائیں۔'
  },
  showDutch: { en: 'Show Dutch translation', ur: 'ڈچ ترجمہ دکھائیں' },
  autoPlay: { en: 'Play English audio automatically', ur: 'انگریزی آواز خود بخود چلائیں' },
  voice: { en: 'English voice', ur: 'انگریزی آواز' },
  testVoice: { en: 'Test voice', ur: 'آواز آزمائیں' },
  changePlan: { en: 'Change plan', ur: 'پلان بدلیں' },
  resetProgress: { en: 'Reset all progress', ur: 'ساری پیش رفت مٹا دیں' },
  resetConfirm: {
    en: 'Delete all progress and difficult cards?',
    ur: 'کیا ساری پیش رفت اور مشکل کارڈز مٹا دیں؟'
  },
  noSpeech: {
    en: 'This browser cannot play audio. Try Google Chrome.',
    ur: 'یہ براؤزر آواز نہیں چلا سکتا۔ گوگل کروم استعمال کریں۔'
  },
  loadError: {
    en: 'Could not load the lessons. Please check your internet and reload.',
    ur: 'اسباق لوڈ نہیں ہو سکے۔ انٹرنیٹ چیک کر کے دوبارہ کھولیں۔'
  },
  pageNotFound: { en: 'Page not found.', ur: 'صفحہ نہیں ملا۔' },
  myStoryIntro: {
    en: 'Fill in your own details (everything is optional). The app makes your own English sentences, so you can practise your real answers.',
    ur: 'اپنی معلومات لکھیں (سب کچھ اختیاری ہے)۔ ایپ آپ کے اپنے انگریزی جملے بنائے گی، تاکہ آپ اپنے اصل جوابوں کی مشق کر سکیں۔'
  },
  gender: { en: 'I am a', ur: 'میں ہوں' },
  man: { en: 'Man', ur: 'مرد' },
  woman: { en: 'Woman', ur: 'عورت' },
  yourName: { en: 'Your name (as in your passport)', ur: 'آپ کا نام (پاسپورٹ کے مطابق)' },
  yourAge: { en: 'Your age', ur: 'آپ کی عمر' },
  yourCity: { en: 'Your city in Pakistan', ur: 'پاکستان میں آپ کا شہر' },
  yourJob: { en: 'Your work', ur: 'آپ کا کام' },
  whoVisiting: { en: 'Who are you visiting?', ur: 'آپ کس سے ملنے جا رہے ہیں؟' },
  hostName: { en: 'Their name (optional)', ur: 'ان کا نام (اختیاری)' },
  visitCity: { en: 'Which city are you going to?', ur: 'آپ کس شہر جا رہے ہیں؟' },
  stayAddress: { en: 'Address where you will stay', ur: 'جہاں آپ رہیں گے، اس کا پتہ' },
  stayLength: { en: 'How long will you stay?', ur: 'آپ کتنا عرصہ رہیں گے؟' },
  returnDate: { en: 'Return date', ur: 'واپسی کی تاریخ' },
  companion: { en: 'Are you travelling alone?', ur: 'کیا آپ اکیلے سفر کر رہے ہیں؟' },
  choose: { en: 'Choose…', ur: 'چنیں…' },
  other: { en: 'Other', ur: 'کوئی اور' },
  typeInEnglish: { en: 'Type it in English', ur: 'انگریزی میں لکھیں' },
  privacyNote: { en: 'Your details stay only on this phone.', ur: 'آپ کی معلومات صرف اسی فون میں رہتی ہیں۔' },
  mySentences: { en: 'My sentences', ur: 'میرے جملے' },
  playAll: { en: 'Play all', ur: 'سب سنیں' },
  learnMyStory: { en: 'Learn my story', ur: 'اپنی کہانی سیکھیں' },
  fillMyStory: {
    en: 'Fill in "My story" to practise your own answers.',
    ur: 'اپنے جواب بنانے کے لیے "میری کہانی" بھریں۔'
  }
};

// Returns the label as English + Urdu markup.
function label(key) {
  const text = LABELS[key];
  return `<span class="label-en">${escapeHtml(text.en)}</span>` +
    `<span class="label-ur" lang="ur" dir="rtl">${escapeHtml(text.ur)}</span>`;
}

// Returns the label as one plain line, for places where markup is not allowed.
function labelText(key) {
  const text = LABELS[key];
  return `${text.en} / ${text.ur}`;
}
