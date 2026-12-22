# GPTechnologies website

The Vite project in this directory builds two React entries. Vercel serves AI voicemail at the root, rewrites `/work` to `work.html`, and redirects the former `/voicemail` preview path to the homepage. The homepage also recognizes legacy project fragments and forwards them to the matching project on the work page.

## Run locally

Use Node 24.11 or newer for the development utilities. From this directory run `npm ci`, then `npm run dev`. The website does not need credentials.

- [Home](http://localhost:3000/) and [Our work](http://localhost:3000/work) use the same public contact flow. Visitors review and send the prepared message in their email app. The address and a copy option are available if no handler opens. The default email handoff requires the visitor to send the draft. Both fields are optional.
- [Plumbing](http://localhost:3000/?demo=home#example), [HVAC](http://localhost:3000/?demo=heat#example), [auto repair](http://localhost:3000/?demo=auto#example) and [salon](http://localhost:3000/?demo=salon#example) share the same player. The hero plays the chosen call with synchronized captions. Plumbing also includes a traditional voicemail comparison. The personalization form creates a local example only.
- Contact details live in `src/voicemail/config.ts`. Edit the sample scripts and audio cues in `src/voicemail/examples.ts`. The fictional calls were synthesized offline with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). Only rendered MP3s ship. No visitor speech, microphone permission or audio API is involved.
- Website content and project groupings live in `src/data/projects.ts`. Preserve project IDs for older bookmarks. Public preview images are in `public/*-social.png`.

## Sales page

Pricing and break-even math live in `src/voicemail/Pricing.tsx`. Keep the metadata and no-script prices in `index.html` in sync. The calculator counts whole extra jobs and includes setup in the first month. Its inputs stay in the browser.

For optional direct demo requests, configure a verified Resend sender in Vercel production as `DEMO_FROM`, set the server-only `RESEND_API_KEY` and set `VITE_DEMO_INTAKE=enabled`, then redeploy. Leave the flag unset for the email draft flow. Never put credentials in a VITE variable. The production function in `api/demo-requests.js` only sends to jmangat@gptechnologies.ai. It has a per-instance limit. Use a host rate limit for wider abuse protection. Delivery acceptance is distinct from inbox delivery. The browser offers the draft flow on provider failure. No CRM, texting or calendar booking is involved.

On the www production host, filter Vercel runtime logs for `voicemail-funnel` to count fixed action names such as `sample_played`, `pricing_seen`, `demo_opened` and `email_draft_requested`. Each action is counted once per page load, with no contact details, cookies or calculator inputs in the event. An email draft request does not confirm a sent email. These logs are temporary and do not identify unique visitors.

## Checks and releases

Run `npm test`, `npm run build` and `npm run preview`. Check the production build at both routes, all four samples and the comparison, the email address, old fragments, category filters and a narrow viewport. Deploy through the existing GitHub main branch integration. Verify both routes on www.gptechnologies.ai and compare their script filenames to the release build. To roll back, redeploy the previous successful production build in Vercel and revert the release commit through Git. The previous portfolio baseline is `981595a`.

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
