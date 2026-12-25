# Bolji Građanin

Bolji Građanin is a student-built civic education project about elections and public life in Bosnia and Herzegovina. It brings election guides, a political questionnaire, promise tracking, and an AI assistant called Mirza into one bilingual web app.

The project is for learning and independent research. It is not an election authority and does not recommend who to vote for. Political positions shown in the questionnaire are project estimates, not official party answers. The underlying dataset does not provide a separate source for every estimate.

## Features

- **Election education** explains election types, levels of government, and practical voting procedures. Guidance can be adjusted for the Federation of BiH, Republika Srpska, or Brčko District.
- **Political compass** asks 16 policy questions, compares a visitor's answers with project-estimated party positions, and explains how the comparison works.
- **Promise tracker** summarizes the status of selected public commitments using the project's manually maintained data and listed sources.
- **Mirza AI assistant** answers questions about elections and civic governance using an indexed Gemini File Search store. It provides documented guidance and does not recommend a candidate or party.
- **Bosnian and English interface** can be switched from the site header.

The site loads its guides, questionnaire, and promise tracker from local JSON files. There is no user account system, chat history database, or live web scraping.

## Run locally

Install Node.js and npm, then run:

```sh
npm install
npm run dev
```

Open [http://localhost:5174/](http://localhost:5174/). Press `Ctrl+C` in the terminal to stop the development server.

To open the site on a phone connected to the same Wi-Fi network, start Vite with:

```sh
npm run dev -- --host 0.0.0.0
```

On macOS, find the computer's local address with `ipconfig getifaddr en0`, then open `http://YOUR-IP:5174/` on the phone.

### Run the AI assistant locally

`npm run dev` starts only the frontend. Mirza also needs the Vercel serverless function. Put these values in a local `.env.local` file:

```env
GEMINI_API_KEY=your-gemini-api-key
GOV_STORE_NAME=your-file-search-store-name
```

Then run:

```sh
npx vercel dev
```

The assistant sends questions to `POST /api/ask`, where the server calls Gemini and searches the configured File Search store. Do not commit `.env.local`.

## Build and tests

```sh
npm run build
node --test tests/compass.test.js
```

The production build is written to `dist/`.

## Project structure

- `src/pages/` contains the five page views.
- `src/components/` contains shared navigation, icons, and source displays.
- `src/i18n/` contains Bosnian and English interface translations.
- `src/utils/compass.js` calculates questionnaire positions and comparisons.
- `data/` contains manually maintained page content, questionnaire estimates, and promise tracking data.
- `api/ask.js` implements the Vercel function used by Mirza.
- `vercel.json` configures the app's client-side routes on Vercel.
- `tests/` contains tests for the compass calculations.
