# The Unpaid Year

A small project built for the **Build for Impact: Labor Rights Data Hackathon**.

## About the hackathon

Build for Impact was a one-evening online hackathon hosted by [Data & AI Stockholm](https://luma.com/dataaistockholm) in collaboration with [Lovable](https://lovable.dev), held on **Wednesday 13 May 2025** over Discord.

The theme was labor rights. May is the month most associated with workers' movements, and the organizers wanted to mark it by getting people to actually *build* something with labor data, rather than sit through another panel discussion.

The format was tight on purpose:

- A short kick-off call on Discord to introduce the theme and walk through the datasets
- **2.5 hours** to build, solo, whatever you wanted
- Discord stayed open the whole time for questions, progress updates and general chatter
- Participants got Lovable credits to help them ship something quickly


Everyone worked from the same pool of Eurostat datasets:

- Employed persons by job tenure
- Employment rate by sex
- **Gender pay gap in unadjusted form** ← the one I picked
- In-work at-risk-of-poverty rate by sex
- Mean weekly hours usually worked per employee by sex (annual)

The brief was deliberately open: an app, a dashboard, a visualization, an essay-with-charts — anything that highlighted or explored labor rights through the data. Top three projects would be recognized, with the winner getting to present in the Lovable Discord community and a small prize from DAIS.

The audience was people already comfortable with data — analysts, engineers, data scientists — who wanted an excuse to build something meaningful in an evening instead of doomscrolling.

## The project

Picked the unadjusted gender pay gap dataset and turned the percentages into calendar dates — Equal Pay Day per country, 2007–2024, with a slider, a salary calculator, and shareable cards.
See a Demo of the project: https://equal-pay-day-map.lovable.app/
<img width="1158" height="805" alt="image" src="https://github.com/user-attachments/assets/bd4063fa-4276-4e87-b6c8-29b7de3be39d" />
## Run it

You need Node 22 or later and [Bun](https://bun.sh).

```
bun install
bun run dev
```

The terminal prints the address to open. npm works too (`npm install`, `npm run dev`), but only Bun uses the lockfile in this repo.

| Command | What it does |
| --- | --- |
| `bun run test` | Tests the date calculation, the data tables and the text on the panels. Works offline |
| `bun run lint` | Checks code style |
| `bun run typecheck` | Checks types |
| `bun run build` | Builds for Cloudflare Workers into `dist/` |
| `bun run preview` | Serves that build on your own machine |

## How the date is calculated

Days = pay gap × days in the year, rounded, counted from 1 January. This is how [BPW Germany](https://www.bpw-germany.de/equal-pay-day/) counts: a gap of 16% gave 58 days in 2026, and day 58 is 27 February. The code is in `src/lib/equalPayDay.ts`.

- It is a convention. To really earn what a man earned the year before, a woman would have to work gap ÷ (1 − gap) of a year, which is longer: 70 days at 16%.
- When women earn as much as men or more, there is no Equal Pay Day.
- When a country has no value for the chosen year, the panels use the closest year that has one and say so. The map shows the country in gray.

## Limits of the data

- The gap compares average gross hourly earnings. It is not adjusted for occupation, sector or working hours. The salary calculator applies it to a yearly salary, so it does not count that women work part time more often.
- Albania, Serbia and the United Kingdom have no values after 2018. Montenegro, North Macedonia and Türkiye have only 2014.
- The values are stored in `src/data` and are not fetched from Eurostat. They matched table TESEM180 as published on 27 November 2026. Eurostat revises old values, so check them again when you add a year.
- The salary field keeps its number when you change country. It is not converted between currencies.

## Built with

Lovable, React, TypeScript, Eurostat open data.

## License

Code: MIT. Data: © European Union, reused under Eurostat's [copyright policy](https://ec.europa.eu/eurostat/help/copyright-notice).
