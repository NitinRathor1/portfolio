# Nitin Rathor Portfolio

A React and Vite portfolio containing resume-based profile, skills, projects, experience, and education details. Portfolio content is bundled in the frontend; there is no database. A Vercel serverless function delivers contact form submissions to Telegram.

## Requirements

- Node.js 20.19 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

The root `dev` script starts the client workspace, including the local `/api/telegram-contact` development route. Vite prints the URL to open.

## Build and preview from the root

```sh
npm run build
npm run preview
```

The root build script delegates to the `client` workspace. Production files are written to `client/dist`.

## Deploy from the repository root

Import the repository into Vercel and set **Root Directory** to the repository root (the folder containing this `package.json`). `vercel.json` sets the build command to `npm run vercel-build`, the output directory to `client/dist`, and the `/resume` rewrite.

The root package uses npm workspaces, so `npm install` from the repository root installs the client dependencies and the server-side Telegram function dependency. Vercel reads `package-lock.json` at the root.

## Telegram contact delivery

Set these environment variables in Vercel Project Settings, then redeploy:

- `TELEGRAM_BOT_TOKEN` — the private token created by [@BotFather](https://t.me/BotFather).
- `TELEGRAM_CHAT_ID` — the destination chat ID. Start a private chat with the bot and send `/start` before using it.

For local development, set the same values in the ignored root `.env` file. `.env.example` lists the required names. Never commit the bot token.

## Portfolio content

Edit the `samples` data in `client/src/context/PortfolioContext.jsx`. Current projects include E-commerce Mobile App, Bank Management System, Weather App, To-do List, and Tic-Tac-Toe Game. Profile and project images are in `client/public/images`; the printable resume is served at `/resume`.
