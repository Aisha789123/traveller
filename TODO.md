# TODO and notes

## To do by hand

- [ ] **Turn on GitHub Pages**: on GitHub go to *Settings → Pages*, choose *Deploy from a branch*, branch `main`, folder `/ (root)`. When I checked, https://aisha789123.github.io/traveller/ gave a 404 and the repository was not public. GitHub Pages on a private repository needs a paid plan, so you may need to make the repository public first.
- [ ] Have a native Urdu speaker check the translations, starting with the list below.
- [ ] Have a Dutch speaker check the Dutch lines (low priority, since Dutch is only a help).
- [ ] Test on the traveller's own Android phone: is there an English voice? Is the text big enough?
- [ ] Optional: add the address and phone number of the Embassy of Pakistan in The Hague (from the official website) to the Health & emergency topic. I did not add them because I could not check them.

## What is done

- App structure: `index.html`, one CSS file, small JS files, hash navigation, settings, JSON data loader. No framework, no build step, relative paths only.
- 15 topics, each with words, sentences and questions with 2–3 example answers:
  399 words, 348 sentences, 189 questions with 434 answers in total. Every item has emoji, English, Urdu, Dutch and an empty `image` field.
  Passport control is the largest topic (27 questions).
- Audio for every English text (🔊 normal and 🐢 slow) with the Web Speech API. British English is chosen first, and the voice can be changed in Settings.
- Learn mode (swipe or Next/Back, also arrow keys on a computer), Listen & choose, Read & choose, Urdu → English, Answer the question, Airport interview, and Difficult cards.
- My story: profile form and personal sentences. Personal answers appear above the example answers, are used as the right answer in Answer the question and the interview, and can be practised on their own.
- 15 and 20 day plans with daily steps, review of earlier days, completed days, streak, and free access to every day.
- Offline support (service worker) and "Add to Home screen" (manifest).
- Tested with a local server in headless Chrome and Edge: no JavaScript errors, all JSON files load, no horizontal scrolling and no cut-off Urdu at 360–1280px on any page, Dutch can be switched off, the app works offline after the first visit.

## Design update (second round)

What changed:
- Phone first: tested every page at 360, 390, 430, 768 and 1280px. On desktop the content is up to 960px wide, topics show in 3–4 columns and cards in 2 columns.
- Calmer colours with better contrast (all text colours pass WCAG AA), base text 18px, Urdu about 1.25× bigger with a large line height, tap targets of at least 48px.
- Bottom navigation with 4 items in English and Urdu: Home, Topics, Practice, Me. The active item has a coloured background. The ⚙️ button is gone; Settings is under *Me*.
- A clear "← Back / واپس" button on every page that is not in the bottom bar. If a page was opened directly (for example from a bookmark), Back goes to the page above it instead of leaving the app. The phone's back button works on every page, including the welcome steps.
- First-time welcome flow: welcome → trip date (or "about 15 / 20 days") → My story now or later.
- Home: one big *Today's lesson* card with Start, days until the trip and progress, then *Continue where you left off*, then the topics with a small progress bar each.
- Topic page: tabs with Urdu labels and counts, one big *Start learning* button, and one *Practise* button that opens a list of exercises.
- Cards: big emoji on the left, bold English, big right-aligned Urdu right under it, dark grey Dutch, coloured *Listen / سنیں* and *Slow / آہستہ* buttons, and a ⭐ button with a clear filled state.
- Quiz feedback: big green ✓ or red ✗, ✓/✗ marks on the options, and the right answer with audio.
- General texts now say Europe instead of the Netherlands. The Dutch option in Settings is called "Show Dutch translation (for the Netherlands)".
- Offline cache raised to version 2, with the new files added.

Choices in this round:
- **Plan from the trip date**: fewer than 18 days until the trip → 15 day plan, otherwise 20 days. A date in the past or today also gives the 15 day plan. "About 15 / 20 days" saves a trip date 15 or 20 days from today, so the countdown also works then.
- **Changing the trip date in Settings does not change the plan automatically**, so progress is never switched to another plan by accident. The plan can be changed with its own buttons just below.
- **"Reset all progress"** now keeps the trip date, the plan and My story. It clears days done, the streak, difficult cards, learned cards and "continue where you left off".
- **Topic progress** counts the cards that were shown in Learn mode. Quizzes do not count, because a quiz only shows 10 random cards.
- **"Continue where you left off"** opens the last Learn, quiz or interview page from the start (not at the same card).
- The *Today's lesson* Start button opens the day page with its steps, not the first step directly, so the traveller sees what the lesson contains. After the last day it opens the interview.
- *Me* shows My story, Difficult cards and Settings. The Difficult cards are also under *Practice*.
- The welcome screens hide the bottom bar so there is only one thing to do on each screen.
- The Learn mode button for the previous card is now called "Previous / پچھلا", so it is not confused with the Back button at the top.

Known small points:
- In *Answer the question*, a wrong option can sometimes also be a reasonable answer (for example "He is my son." for "Who are you visiting?"), because wrong options come from other questions in the same topic. Grouping similar questions would fix this.
- The day tiles in *All days* on the home screen are still simple numbers. Day titles could be shown there too.

## Choices I made (please check)

- **Male/female Urdu**: many Urdu sentences differ for men and women (آیا/آئی, رہتا/رہتی). They are stored as `{male/female}` and the app picks the form from *My story* (I added a "Man/Woman" field for this). If it is not filled in, both forms are shown.
- **Wrong answers become ⭐ difficult cards automatically**, so the Difficult list fills itself. They can be removed by tapping ⭐ again.
- **The 15-day plan focuses on sentences and questions.** There is not enough time to learn every word of all 15 topics in 12 lesson days, so for the later topics the plan uses the sentences and questions. All words are still in the topic pages. The 20-day plan covers every topic completely.
- **Lesson size**: a day has about 40–70 short cards plus 3–5 short quizzes (10 questions each). Day 2 (numbers, days, months) is the biggest, but those cards are very quick.
- **Interview**: 8 questions. It always starts with "Passport, please" and always asks about purpose, length of stay, where you will stay, and the return ticket. The other 3 are chosen at random. It ends with "Welcome to the Netherlands" (an example; the intro text says "an airport in Europe").
- **Wrong options** in Answer the question and the interview come from answers to *other* questions. Short replies like "Yes." or "Okay." are never used as wrong options, because they could also be right.
- **Numbers**: 0–21, the tens and 100 have cards. Other numbers (like 35) are not separate cards.
- **Dutch** uses the polite "u" with strangers and the informal "je/jullie" with family and hosts.
- **Listen & choose** shows a 👂 instead of the picture, because the picture would give away the answer.
- **"Other" in My story**: a city or job that is not in the list can be typed in English. That text then also appears unchanged in the Urdu and Dutch sentences.
- On Windows computers the 🇳🇱 and 🇵🇰 flags show as letters ("NL", "PK"). On Android phones they show as flags.

## Translations I am not sure about

Urdu:
- *good afternoon* = سہ پہر بخیر, *good evening* = شام بخیر, *good night* = شب بخیر. These are correct but not used much in everyday speech.
- *tomorrow* = آنے والا کل and *yesterday* = گزرا ہوا کل. In Urdu both are just کل, so I added a word to make the difference clear. Is this clear enough?
- *excuse me* = سنیے، معاف کیجیے.
- *uncle* and *aunt*: Urdu has different words (چچا، ماموں، تایا / خالہ، پھوپھی، چچی). In My story I used اپنے چچا and اپنی خالہ. You could split these into separate choices.
- *cousin* = کزن (common in Pakistani Urdu, but it is an English loan word).
- Dutch place names in Urdu letters: یوٹریکٹ (Utrecht), اسخیپول (Schiphol), دی ہیگ (The Hague), آئندھوون (Eindhoven), المیرے (Almere), خرونِنگن (Groningen), نائمیخن (Nijmegen), زوٹرمیر (Zoetermeer), ایمرزفورٹ (Amersfoort), کیرک سٹراٹ (Kerkstraat).
- Immigration questions, which need to sound natural: آپ کے سفر کا مقصد کیا ہے؟، جہاں آپ رہیں گے، اس جگہ کا پتہ کیا ہے؟، ان کا آپ سے کیا رشتہ ہے؟
- *turbulence* = جھٹکے (ہوا کی وجہ سے), *sick bag* = الٹی کا تھیلا, *aisle seat* = راستے والی سیٹ.
- *I have high blood pressure* = میرا بلڈ پریشر ہائی رہتا ہے۔
- *contactless* = کارڈ چھو کر ادائیگی.
- Some short Urdu answers leave out the verb (for example اپنی بہن سے۔ for "My sister."). Please check that they sound natural.

Dutch:
- *cousin* = neef / nicht (these also mean nephew / niece).
- *Happy Eid!* = Fijn Suikerfeest! / Eid Mubarak!
- *Hoe laat is het instappen?*, *Legt u uw vingers hier, alstublieft.*
- *Wat is er aan de hand? (112)*: the real 112 operator asks "Welke hulpdienst heeft u nodig?" (police, fire brigade or ambulance). This could be added.

Facts to check:
- Transport: the OV-chipkaart is still mentioned, but in the Netherlands you can now also check in with a contactless bank card (OVpay). You could add a sentence about this.

## Ideas for next time

- Real photos through the `image` field (for example passport control at Schiphol, a ticket machine, a Dutch train platform).
- Recorded audio by a real speaker (add an `audio` field next to `image`), because the built-in voices are different on every phone.
- A speaking exercise with speech recognition: the traveller says the answer and the app checks it.
- A "Show the officer" screen: very large text with the traveller's address, host phone number and return date.
- A printable one-page sheet with the traveller's personal answers for the trip.
- Spaced repetition: show difficult cards again after 1, 3 and 7 days.
- A practice mode for prices, times and dates ("It is 12 euros 50", "The train leaves at 14:35").
- Dark mode, and a setting for even larger text.
- Dutch audio, for people who also want to learn a few Dutch words.
