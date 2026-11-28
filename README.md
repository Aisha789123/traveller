# Traveller

Traveller is a small web app for people from Pakistan who are going to visit the Netherlands (or another country in Europe) for a family visit or a holiday. It teaches the English they really need: what to **say**, what to **ask**, and how to **understand and answer** the questions that officers, staff and other people will ask them.

Everything is shown in English, Urdu and Dutch, with large text and buttons for use on a phone. Every English word and sentence can be played aloud.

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
- **Learning plan** of 15 or 20 days, with a short lesson each day, review of earlier days, progress and a streak. Any day can be opened at any time.
- Works **offline** after the first visit, so it can be used at the airport without internet.

## How to use it

1. Open the app in Google Chrome on the phone (Android works best).
2. Choose a 15 or 20 day plan on the home screen.
3. Fill in **My story** (👤 at the bottom). Everything is optional and stays on the phone.
4. Each day, open today's lesson and do the steps from top to bottom.
5. Before the trip, practise the **Airport interview** (🛂) a few times.

Tip: add the app to the home screen (Chrome menu → *Add to Home screen*). It then opens like a normal app.

### If there is no sound

The audio uses the voice that is built into the phone or browser.

- Android: *Settings → Text-to-speech* (or *Accessibility → Text-to-speech*) → choose *Google* → install the *English (United Kingdom)* voice.
- In the app, open ⚙️ Settings to pick another English voice and test it.

## Settings

- Show or hide the Dutch translation (shown by default).
- Play English audio automatically.
- Choose the English voice.
- Change the plan (15 or 20 days).
- Reset all progress.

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
  home.js, category.js, learn.js, quiz.js, interview.js,
  practice.js, profile.js, plan.js, settings.js
  app.js            Starts the app
data/
  categories.json   The list and order of the topics
  <topic>.json      One file per topic
  my-story.json     Lists and sentence templates for "My story"
  plans.json        The 15 and 20 day plans
sw.js               Offline support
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
      "en": "What is the purpose of your visit?", "ur": "…", "nl": "…", "image": "",
      "answers": [
        { "en": "I am visiting my family.", "ur": "…", "nl": "Ik bezoek mijn familie." }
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
- The personal sentences and answers in `my-story.json` use placeholders like `{name}` and `{visitCity}`. The `questions` list says for which questions a personal answer is shown, as `topic-id/question-id`.

## Privacy

Everything the user enters (My story, progress, settings) is saved only in the browser on that device (localStorage). Nothing is sent anywhere.
