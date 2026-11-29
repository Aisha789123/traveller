// Checks the wrong options of "Answer the question" and the interview.
// For every question it lists all answers that the app may show as a wrong option,
// and reports the ones that look like they could also be a good answer.
//
// Run from the project folder:  node tools/check-answer-options.mjs
// Add --all to print every possible wrong option, not only the doubtful ones.

import { readFileSync } from 'node:fs';

// Same rule as GENERIC_REPLY_PATTERN in js/quiz.js.
const GENERIC_REPLY_PATTERN = /^(yes|no|okay|here|of course|one moment|sure|fine|good|great|very|just|not|nothing|a little|only a little|i don't know|i am not sure|i am fine)\b|thank|sorry|\?$/i;

// Groups of words. When a wrong option uses a word from the same group as the
// question's own answers, it may be a good answer too, so it is reported.
const WORD_GROUPS = {
  family: /\b(sister|brother|son|daughter|family|husband|wife|cousin|children|mother|father|friend|alone)\b/i,
  time: /\b(\d+ (weeks?|months?|days?|nights?)|weeks?|months?|one night|april|may|o'clock|yesterday|tomorrow|since|until|soon|next (week|month|year)|year\b(?! old)|in 20\d\d|19\d\d)\b/i,
  pakistan: /\b(lahore|karachi|islamabad|multan|rawalpindi|faisalabad|pakistan|village)\b/i,
  destination: /\b(amsterdam|utrecht|rotterdam|hague|leiden|netherlands|address|hotel|station|house|city centre)\b/i,
  money: /\b(euros?|bank card|by card|card, please|my card|cash|pay|paid|money)\b/i,
  food: /\b(halal|chicken|beef|rice|fish|tea|coffee|water|juice|milk|spicy|food|sweets|spices|breakfast|cake|dessert)\b/i,
  health: /\b(sick|medicine|headache|hurt|fever|stomach|chest|diabetes|ambulance|allergic|penicillin)\b/i,
  luggage: /\b(suitcases?|bags?|luggage|laptop|bottle|perfume)\b/i,
  work: /\b(teacher|shop|retired|work)\b/i
};

const categoryIds = JSON.parse(readFileSync('data/categories.json', 'utf8')).categories;
const questions = categoryIds.flatMap((categoryId) => {
  const category = JSON.parse(readFileSync(`data/${categoryId}.json`, 'utf8'));
  return (category.questions || []).map((question) => ({ ...question, category: categoryId }));
});

function wordGroupsIn(text) {
  return Object.keys(WORD_GROUPS).filter((group) => WORD_GROUPS[group].test(text));
}

// Same rule as getUnrelatedQuestions in js/quiz.js.
function unrelatedQuestions(question) {
  const subjects = question.subjects || [];
  return questions.filter((other) => other !== question &&
    !(other.subjects || []).some((subject) => subjects.includes(subject)));
}

const showAll = process.argv.includes('--all');
const problems = [];
let doubtfulCount = 0;

for (const question of questions) {
  if (question.notInAnswerQuiz) continue;
  const where = `${question.category}/${question.id}`;
  if (!question.subjects || !question.subjects.length) problems.push(`${where}: no subjects`);

  const ownTexts = new Set(question.answers.map((answer) => answer.en));
  const ownGroups = new Set(question.answers.flatMap((answer) => wordGroupsIn(answer.en)));
  const wrongOptions = question.wrongOptions || [];
  wrongOptions.forEach((option) => {
    if (ownTexts.has(option.en)) problems.push(`${where}: wrong option is also an answer: ${option.en}`);
    if (!option.en || !option.ur || !option.nl) problems.push(`${where}: wrong option without en, ur or nl`);
  });

  const candidates = [
    ...wrongOptions.map((option) => ({ text: option.en, from: 'wrongOptions' })),
    ...unrelatedQuestions(question).flatMap((other) => other.answers
      .filter((answer) => !ownTexts.has(answer.en) && !GENERIC_REPLY_PATTERN.test(answer.en))
      .map((answer) => ({ text: answer.en, from: `${other.category}/${other.id}` })))
  ];

  if (new Set(candidates.map((candidate) => candidate.text)).size < 2) {
    problems.push(`${where}: fewer than 2 possible wrong options`);
  }

  const lines = [];
  for (const candidate of candidates) {
    const sharedGroups = wordGroupsIn(candidate.text).filter((group) => ownGroups.has(group));
    const isDoubtful = sharedGroups.length > 0;
    if (isDoubtful) doubtfulCount += 1;
    if (isDoubtful || showAll) {
      lines.push(`   ${isDoubtful ? '?' : ' '} ${candidate.text}  (${candidate.from}${isDoubtful ? `, ${sharedGroups.join(', ')}` : ''})`);
    }
  }
  if (lines.length) {
    console.log(`${where}  "${question.en}"  [${(question.subjects || []).join(', ')}]`);
    console.log(`     answers: ${question.answers.map((answer) => answer.en).join(' / ')}`);
    lines.forEach((line) => console.log(line));
  }
}

console.log('');
console.log(`${questions.length} questions, ${doubtfulCount} doubtful wrong options.`);
problems.forEach((problem) => console.log(`PROBLEM ${problem}`));
process.exitCode = problems.length ? 1 : 0;
