# Traveller

Traveller is a small web app for people from Pakistan who are going to Europe for a family visit or a holiday. The examples use the Netherlands (Amsterdam, Utrecht, a Dutch translation), but the English works everywhere. It teaches the English they really need: what to **say**, what to **ask**, and how to **understand and answer** the questions that officers, staff and other people will ask them.

Everything is shown in English, Urdu and Dutch (the Dutch can be switched off). The app is made for an Android phone first: large text, large buttons, and labels in English and Urdu. Every English word and sentence can be played aloud.

Live version: https://aisha789123.github.io/traveller/

## What is inside

- **15 topics**, from basics and the airport in Pakistan to passport control, transport, food, health and going home.
- Every topic has three parts:
  - **Words**: single words with a picture (emoji), English, Urdu and Dutch.
  - **Things I can say / ask**: useful sentences.
  - **What they ask me**: questions people will ask, each with 2–3 simple example answers.
- **Audio** for every English text: 🔊 normal speed and 🐢 slow.
- **My story**: the traveller fills in their own details (name, city, job, who they visit, address, dates). The app then makes personal sentences and personal answers to the immigration questions, with audio.
- **Practice modes**:
  - Learn: card by card (swipe or Next/Back).
  - Listen & choose: hear English, choose the Urdu meaning.
  - Read & choose, and Urdu → English.
  - Answer the question: hear a question and choose a good answer.
  - Airport interview: a role-play of 8 passport control questions with a score at the end.
  - Difficult cards: tap ⭐ on any card (wrong answers are added automatically).
- **Learning plan** of 15 or 20 days, chosen automatically from the trip date, with a short lesson each day, review of earlier days, progress, a streak and a countdown to the trip. Any day can be opened at any time.
- **Topic progress**: every topic shows how much of it has been learned.
- Works **offline** after the first visit, so it can be used at the airport without internet.

## How to use it

1. Open the app in Google Chrome on the phone (Android works best).
2. The first time, a short welcome asks when the trip is: pick the date, or choose "in about 15 days" / "in about 20 days". With fewer than 18 days the app uses the 15 day plan, otherwise the 20 day plan.
3. Fill in **My story** now or later (👤 *Me* at the bottom). Everything is optional and stays on the phone.
4. Each day, tap **Start** on the *Today's lesson* card and do the steps from top to bottom.
5. Before the trip, practise the **Airport interview** (🎯 *Practice*) a few times.

The bottom bar has four parts: **Home** (today's lesson), **Topics** (all 15 topics), **Practice** (interview and mixed practice) and **Me** (My story, difficult cards and settings). On every other page there is a **← Back / واپس** button at the top left; the phone's own back button works too.

Tip: add the app to the home screen (Chrome menu → *Add to Home screen*). It then opens like a normal app.

### If there is no sound

The audio uses the voice that is built into the phone or browser.

- Android: *Settings → Text-to-speech* (or *Accessibility → Text-to-speech*) → choose *Google* → install the *English (United Kingdom)* voice.
- In the app, open *Me → Settings* to pick another English voice and test it.

## Settings

- Show or hide the Dutch translation, for trips to the Netherlands (shown by default).
- Play English audio automatically.
- Choose the English voice.
- Change the trip date.
- Change the plan (15 or 20 days).
- Reset all progress (the trip date, plan and My story are kept).

## Running it locally

There is no build step. Any static web server works, for example:

```
python -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly from the file system does not work, because the browser does not allow loading the JSON files that way.)

## Publishing on GitHub Pages

In the repository on GitHub: *Settings → Pages → Build and deployment → Deploy from a branch*, choose the `main` branch and the `/ (root)` folder. All paths in the app are relative, so it works at `https://<user>.github.io/traveller/`.

## Project structure

```
index.html          The single page of the app
css/styles.css      All styles (layout, cards, buttons, quiz, settings, plan)
js/                 One file per part of the app
  storage.js        Safe wrapper around localStorage
  labels.js         Interface texts in English and Urdu
  helpers.js        Shared helpers for building pages
  speech.js         English audio (Web Speech API)
  data.js           Loads the JSON files
  progress.js       Difficult cards and streak
  router.js         Navigation between pages (#/home, #/category?id=…)
  home.js           Home page and the list of topics
  category.js       Topic page and the shared card layout
  learn.js, quiz.js, interview.js, practice.js
  profile.js        My story
  plan.js           Learning plan, trip date and day pages
  settings.js, me.js
  welcome.js        First-time setup
  app.js            Starts the app
data/
  categories.json   The list and order of the topics
  <topic>.json      One file per topic
  my-story.json     Lists and sentence templates for "My story"
  plans.json        The 15 and 20 day plans
sw.js               Offline support
tools/
  check-answer-options.mjs   Checks the wrong options of the answer quizzes
manifest.json       Lets the app be added to the home screen
```

## Editing the content

All lessons are in the JSON files in `data/`. A topic file looks like this:

```json
{
  "id": "immigration",
  "emoji": "🛂",
  "image": "",
  "title": { "en": "Arrival: passport control", "ur": "…", "nl": "Aankomst: paspoortcontrole" },
  "words": [
    { "id": "passport", "emoji": "📘", "en": "passport", "ur": "پاسپورٹ", "nl": "paspoort", "image": "" }
  ],
  "phrases": [
    { "id": "here-is-my-passport", "emoji": "📘", "en": "Here is my passport.", "ur": "…", "nl": "…", "image": "" }
  ],
  "questions": [
    {
      "id": "purpose-of-visit", "emoji": "🎯",
      "en": "What is the purpose of your visit?", "ur": "…", "nl": "…",
      "subjects": ["purpose", "people"], "image": "",
      "answers": [
        { "en": "I am visiting my family.", "ur": "…", "nl": "Ik bezoek mijn familie." }
      ],
      "wrongOptions": [
        { "en": "Three weeks.", "ur": "تین ہفتے۔", "nl": "Drie weken." }
      ]
    }
  ]
}
```

Notes:

- **id** must be unique within the file. It is used to remember difficult cards, so try not to change it later.
- **image** is optional. Put a path like `images/passport.jpg` there to show a photo instead of the emoji.
- Long word lists can use **groups** (see `basics.json`: numbers, days, months).
- Some Urdu sentences are different for men and women. Write both forms in curly brackets, male form first: `میں اپنے گھر والوں سے ملنے {آیا/آئی} ہوں۔` The app shows the right form based on the choice in *My story*, or both forms when nothing is chosen.
- To add a topic: create `data/<id>.json` and add the id to `data/categories.json`.
- **subjects** (questions only) say what a question is about, like `time`, `place`, `people` or `money`. In *Answer the question* and the interview, the wrong options only come from questions that share **no** subject with the question. That way "My son." is never shown as a wrong answer to "Who are you visiting?". When a new question could be answered with the answers of another question, give both a shared subject.
- **wrongOptions** (optional, questions only) are fixed wrong answers, used before any others. All passport control questions have three. They should be clearly wrong but believable at that moment (for example "Three weeks." for "Who are you visiting?").
- **notInAnswerQuiz** (optional, questions only): `true` keeps a question out of *Answer the question* and the interview. It still shows in the topic page and in Learn mode. "Sorry?" uses this, because any sentence could be the answer to it.
- Replies that fit almost any question ("Yes.", "Okay.", "Sorry, …", "I don't know", or a question back like "How long?") are never used as wrong options.
- After changing questions or answers, run `node tools/check-answer-options.mjs`. It lists the wrong options that might also be a good answer (same kind of words as the real answers) and stops with an error when a question has no subjects or too few wrong options. `--all` prints every possible wrong option.
- The personal sentences and answers in `my-story.json` use placeholders like `{name}` and `{visitCity}`. The `questions` list says for which questions a personal answer is shown, as `topic-id/question-id`.

## Offline cache

`sw.js` keeps a copy of the app for offline use. Online, the newest files are always loaded first. When you add a new JavaScript or CSS file, add it to `APP_FILES` in `sw.js`, and raise the number in `CACHE_NAME` (for example `traveller-v3`) so phones replace their old copy.

## Privacy

Everything the user enters (My story, progress, settings) is saved only in the browser on that device (localStorage). Nothing is sent anywhere.
