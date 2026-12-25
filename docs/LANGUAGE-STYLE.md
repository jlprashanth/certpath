# Writing Tenglish and Tanglish

Tenglish is Telugu and Tanglish is Tamil, both in English letters. The owner
reviews both; when a correction comes in, add it here so later domains follow it.

## Tone

- Like one friend explaining to another. Use **nuvvu** (Telugu) and **nee**
  (Tamil), and commands like *cheyyi / cheppu* and *pannu / sollu*. Don't use
  the polite *-andi / -nga* forms when talking to the reader.
- People in a question ("the manager", "the HR lead") are *vaallu* / *avanga*.
  This also avoids guessing anyone's gender.
- Spoken words, not textbook ones. If friends would say the English word
  (check, format, share, decide), use it.
- Teach the same point as the English: nothing added, nothing dropped. Reorder
  or split sentences freely so they sound natural.

## Always in English

- Exam and product words: prompt, context, constraint, audience, output format,
  checkpoint, iterate, restart, Project, chat, model, role, source, draft.
- The names of list items, such as "Missing context:" and "Goal:".
- Sample prompts, in full, because the reader will type them in English. The
  text around them is translated.
- Code, `inline code`, numbers, and "Correct." at the start of a right answer's why.
- Question stems and options (the app never translates them).

## Spelling

Pick the spelling below every time. Long *a* is **aa**. No accents or symbols.

| | Tenglish | Tanglish |
|---|---|---|
| Endings on English words | separate word: *prompt lo*, *Claude ki*, *list ni* | hyphen: *prompt-la*, *Claude-ku*, *list-ah* |
| but | kaani | aana |
| only | maatrame | mattum / dhaan |
| not | kaadu / ledu | illa |
| if not | lekapothe | illana |
| need | kaavali | venum / thevai |
| first | modata | modhalla |
| after that | tarvatha | appuram |
| before | munde / mundu | munnadi |
| a lot | chaala | romba / niraiya |
| too (much) | mari | romba |
| like, as | laaga | maadhiri |
| what / who / why | em / evaru / enduku | enna / yaaru / yen |
| each | prathi / okkokka | ovvoru |
| again and again | malli malli | thirumba thirumba |
| still | inka | innum |
| real | nijamaina | unmaiyaana / nijamaana |
| to look at | choodu | paaru |
| to give | ivvu | kudu |
| to use | use cheyyi | use pannu |

## Steps for a new domain

1. Write `content/<course>/te/dN.json` and `ta/dN.json` with `reviewed: false`,
   and list them under `translations` in `course.json`.
2. `node scripts/stamp-translations.mjs`, then `node scripts/check-content.mjs`.
3. Read each item next to the English once more for meaning.
4. After the owner's review: apply the corrections, update the table above, and
   set `reviewed: true`.
