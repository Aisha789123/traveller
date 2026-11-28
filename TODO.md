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
- Tested with a local server in headless Chrome and Edge: no JavaScript errors, all JSON files load, no horizontal scrolling at 360px on any page, desktop layout checked at 1280px, Dutch can be switched off, the app works offline after the first visit.

## Choices I made (please check)

- **Male/female Urdu**: many Urdu sentences differ for men and women (آیا/آئی, رہتا/رہتی). They are stored as `{male/female}` and the app picks the form from *My story* (I added a "Man/Woman" field for this). If it is not filled in, both forms are shown.
- **Wrong answers become ⭐ difficult cards automatically**, so the Difficult list fills itself. They can be removed by tapping ⭐ again.
- **The 15-day plan focuses on sentences and questions.** There is not enough time to learn every word of all 15 topics in 12 lesson days, so for the later topics the plan uses the sentences and questions. All words are still in the topic pages. The 20-day plan covers every topic completely.
- **Lesson size**: a day has about 40–70 short cards plus 3–5 short quizzes (10 questions each). Day 2 (numbers, days, months) is the biggest, but those cards are very quick.
- **Interview**: 8 questions. It always starts with "Passport, please" and always asks about purpose, length of stay, where you will stay, and the return ticket. The other 3 are chosen at random. It ends with "Welcome to the Netherlands".
- **Wrong options** in Answer the question and the interview come from answers to *other* questions. Short replies like "Yes." or "Okay." are never used as wrong options, because they could also be right.
- **Numbers**: 0–21, the tens and 100 have cards. Other numbers (like 35) are not separate cards.
- **Dutch** uses the polite "u" with strangers and the informal "je/jullie" with family and hosts.
- **Navigation**: the bottom bar has Home, Practice, Interview, Difficult and My story. Settings is the ⚙️ button at the top.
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
