# OkGhumo · Stage 1

Two static screens for the fictional RiverRush Adventures in Rishikesh.

## Run locally

Use Node.js 22.22 or newer. Run `npm install` and `npm run dev`.
For a production preview, run `npm run build` and `npm run preview`.
Stage 1 runs with all four values in `.env.example` empty.

## Deploy

Import the project root into Vercel on the free Hobby plan. Use the Vite
preset, build command `npm run build`, and output directory `dist`.

## Check on a phone

Open the deployed URL. The home page should redirect to `/chat`. Expand
Demo tools, type a message and tap Send. The sample bubble should stay
in place and the draft should remain in the input. Open `/dashboard`
directly and refresh. Needs you should appear first, with one card in
each section.
