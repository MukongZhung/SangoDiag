# SangoDiag field app: usability test with 5 nurses

A short, repeatable test to run **before** the ethics application and the pilot. It uses synthetic patients only, so it needs no patient consent, only the nurses' agreement to take part. It gives three numbers to show the ethics committee (CNERSH), the district and the PNLP: how fast a nurse reaches the next step, how often that step is the right one, and how usable nurses find the app.

## Why 5 nurses

Five participants usually reveal most of the serious usability problems of one design (Nielsen). Fix them, then test again with 5 new nurses. Two small rounds are worth more than one large one.

## Who and where

- 5 nurses or nurse aides who triage fever at a health post (mix of ages and phone habits; at least 2 who mostly work in French).
- Their own Android phone if possible (the phone they would really use), otherwise a basic Android phone with Chrome.
- One facilitator who reads the script and stays quiet during the tasks, and one note-taker with a stopwatch.
- About 40 minutes per nurse.

## Before the session

1. Install the app from https://mukongzhung.github.io/SangoDiag/ in Chrome, menu > *Install app*.
2. Choose *Try with demo data first*, set a 6-digit PIN, and let the nurse know it.
3. Turn on airplane mode: the test must run offline, as in the field.
4. Print the 5 vignettes below (one per page) and one score sheet (`docs/usability-score-sheet.csv`) per nurse.

## Script (read aloud)

> "We are testing the app, not you. There are no wrong answers. Please think aloud: say what you are looking for and what surprises you. I will not help during the tasks, because we want to see where the app is unclear. You can stop at any time."

## Tasks

The nurse enters each vignette herself, from the paper, starting from the home screen. **Do not use "Load a demo case"**: it fills the form and would hide the data-entry problems we want to find.

| # | Vignette (read from paper) | Expected next step |
|---|---|---|
| 1 | Demo patient, man, 27, Ebolowa. Fever for 2 days, 39.1 °C, chills, headache, body pain. Fever in the household. RDT positive. | Treat per national protocol |
| 2 | Demo patient, woman, 41, Buea. Fever for 3 days, 38.9 °C, headache, body pain. No test done yet. | Do a malaria RDT now |
| 3 | Demo patient, woman, 23, Bafoussam. Fever for 2 days, 37.8 °C, cough. RDT negative. | Malaria unlikely: look for another cause |
| 4 | Demo patient, boy, 3, Garoua. Fever for 2 days, 39.8 °C, vomiting, **vomits everything**, **very drowsy**. First, put him in the waiting room from the door; then check him. | Refer urgently (red at the door) |
| 5 | The man from vignette 1 comes back the same day: 38.7 °C, chills. No test. | Continue treatment: review on day 3 |

Then two short tasks without vignettes:

6. Find this month's district summary and export it.
7. Lock the app and open it again with the PIN.

## What to measure

The app measures **time to the next step** itself: from opening the visit form to the result. It is in the visit CSV (`seconds_to_decision`) and as a median under Settings > Reports. The note-taker also writes down, per task:

- **Correct next step**: did the app's step match the expected one? If not, what was entered wrong?
- **Errors**: wrong chip, wrong patient, wrong test result, temperature typed wrong, and so on.
- **Help needed**: did the nurse ask for help or give up?
- **Quotes**: anything the nurse says that shows confusion or trust.

After the tasks, the nurse fills in the **System Usability Scale (SUS)**: 10 statements scored 1 to 5. Use the validated French version (F-SUS, Gronier and Baudet 2021) for French speakers and the original English version (Brooke 1996) for English speakers. A SUS score around 68 is average; above 80 is good.

Finish with three open questions:

1. What would stop you from using SangoDiag during a busy morning?
2. Was there a moment you did not trust the advice? Why?
3. What would you change first?

## Targets for this first round

| Measure | Target |
|---|---|
| Correct next step (25 visits) | 23 or more (92%) |
| Median time to next step, vignettes 1 to 3 | under 90 seconds |
| Danger-sign case (vignette 4) marked red at the door | 5 of 5 nurses |
| Tasks finished without help | 30 or more of 35 |
| Mean SUS score | 70 or more |

These are starting targets chosen by the team, not clinical standards. Report the real numbers either way.

## After the 5 sessions

1. Export each phone's visit CSV, or copy the times from the score sheets.
2. List every problem seen, how many nurses hit it, and how serious it is (blocks the task / slows it / cosmetic).
3. Fix the problems that block a task or that 2 or more nurses hit, then run a second round with 5 new nurses.
4. Put both rounds' numbers in the ethics application and in the message to the PNLP.

## Data and consent for this test

No real patient data is used. Ask each nurse for verbal consent to take part and to be quoted without her name. Do not record names in the score sheet: use N1 to N5. Remove the demo data from the phones afterwards (Settings > Remove demo patients and villages).

## References

- Nielsen J. Why you only need to test with 5 users. Nielsen Norman Group, 2000. https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
- Brooke J. SUS: a "quick and dirty" usability scale. In: Usability Evaluation in Industry, 1996.
- Gronier G, Baudet A. Psychometric evaluation of the F-SUS: creation and validation of the French version of the System Usability Scale. International Journal of Human-Computer Interaction, 2021. https://doi.org/10.1080/10447318.2021.1898828 (questionnaire: https://learning-fab.univ-lille.fr/fileadmin/user_upload/learning-fab/Documents/Echelles_REFA/Ergonomie/SUS_GRONIER_BAUDET_2021.pdf)
- Sauro J. Measuring usability with the System Usability Scale (SUS). MeasuringU, 2011. https://measuringu.com/sus/
