# GPTechnologies website

The Vite project in this directory builds two React entries. Vercel serves AI voicemail at the root, rewrites `/work` to `work.html`, and redirects the former `/voicemail` preview path to the homepage. The homepage also recognizes legacy project fragments and forwards them to the matching project on the work page.

## Run locally

Use Node 24.11 or newer for the development utilities. From this directory run `npm ci`, then `npm run dev`. The website does not need credentials.

- [Home](http://localhost:3000/) and [Our work](http://localhost:3000/work) use the same public contact flow. Visitors review and send the prepared message in their email app. The address and a copy option are available if no handler opens. This static build does not collect inquiries on the server or confirm delivery.
- [Auto repair](http://localhost:3000/?demo=auto#example), [home services](http://localhost:3000/?demo=home#example) and [salon](http://localhost:3000/?demo=salon#example) share the same player. Replay animates the transcript. Listen starts the audio. The personalization form creates a local example only.
- Contact details live in `src/voicemail/config.ts`. Edit the sample scripts and audio cues in `src/voicemail/examples.ts`. The fictional calls were synthesized offline with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). Only rendered MP3s ship. No visitor speech, microphone permission or audio API is involved.
- Website content and project groupings live in `src/data/projects.ts`. Preserve project IDs for older bookmarks. Public preview images are in `public/*-social.png`.

## Checks and releases

Run `npm test`, `npm run build` and `npm run preview`. Check the production build at both routes, all three samples, the email address, old fragments, category filters and a narrow viewport. Deploy through the existing GitHub main branch integration. Verify both routes on www.gptechnologies.ai and compare their script filenames to the release build. To roll back, redeploy the previous successful production build in Vercel and revert the release commit through Git. The previous portfolio baseline is `981595a`.

## Offline test tools

The database and phone simulations are isolated from public visitors. The development-only [local intake test](http://localhost:3000/?intake=local) saves fictitious requests to `../.voicemail-data/preview.sqlite`. The database is excluded from Git. It persists until deleted. No message is dispatched.

```sh
npm run inbox
npm run inbox -- list Garage
npm run inbox -- show ID
npm run inbox -- stage ID contacted
npm run inbox -- delete ID
npm run call-preview -- auto
npm run call-preview -- home
npm run call-preview -- salon
```

Replace ID with a local test request ID. The call commands exercise fictional route checks and summary formatting in memory. Live telephony, delivery workers and SMS require separate provider setup and verification.
