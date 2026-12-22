# GPTechnologies phone pilot

This service answers calls about GPTechnologies’ AI voicemail on a dedicated test number. GPT-Live handles speech and uses a Responses model to call one registered function for confirmed callback requests. The service saves the request before acknowledging it and queues one email to the private address in PILOT_MAIL_TO. The public website is separate.

**Already on the configured Mac?** Follow the [first call checklist](./HANDOFF.md).

## Set up the service

Use Node 24.11 or newer. Run `npm ci`, then copy `.env.example` to the Git-ignored `.env` for local use. Use private environment variables for a hosted deployment.

| Setting | Value |
| --- | --- |
| `OPENAI_API_KEY` | A secret API key from the OpenAI project for the pilot, with access to both configured models. |
| `OPENAI_WEBHOOK_SECRET` | Signing secret from the webhook you create in that project. |
| `RESEND_API_KEY` | A Resend key with sending access for the pilot sender. |
| `PILOT_MAIL_FROM` | A sender address on a domain verified in Resend. |
| `PILOT_MAIL_TO` | Private callback destination. Only the server chooses this address. |
| `OPENAI_PROJECT_ID` | Local setup uses the project ID to create the SIP routing address. |
| `PILOT_PUBLIC_URL` | Local setup uses this HTTPS origin without a trailing slash. Leave it empty to start a new temporary tunnel. |

## Local setup

Use `npm run pilot` or the Mac launcher. Open http://127.0.0.1:3081/ on this machine. The setup page is loopback-only, separate from the webhook on port 3080. Keep port 3081 private. Without a Resend key, the local pilot saves requests and queues delivery. The setup page accepts the key later and writes it to the private .env file. The phone number is saved after linking. Twilio credentials are used only for the connection request.

The local flow tests model access and sends a signed, synthetic probe through the public URL before provisioning. It requires model read access in addition to Live and Responses write access. When starting a new temporary tunnel, supply the official cloudflared executable on PATH or as .phone-pilot/cloudflared. Save the new URL on the existing OpenAI project webhook when prompted. A successful probe confirms local signature verification and connectivity. A real call still needs the correct project subscription and signing secret.

**Connect test number** checks account ownership, voice capability and existing voice routing, then creates or reuses a dedicated secure Twilio trunk with recording off. It verifies the origination URI before attaching the number and reads the routing back. A retry reuses the same route. To disconnect, remove the test number from that trunk in Twilio and clear PILOT_CONNECTED_NUMBER in .env before restarting. Disconnecting leaves ownership and any recurring number charges in place.

## Hosted or manual setup

The service starts with `npm start` and requires the Resend key. `GET /health` checks that the process is responding. Only the signed `POST /webhooks/openai` endpoint starts a call.

For a short test from a Mac, use a temporary HTTPS tunnel to port 3080. The tunnel and the service must be running during the call. If you use Cloudflare Quick Tunnels, obtain the temporary URL before setting up the webhook and update the webhook whenever the address changes. [Cloudflare Quick Tunnels](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/)

For a hosted test, deploy this directory as a single Docker service with a persistent volume at `/data`, writable by the Node process. The Docker defaults listen on port 3080 and write SQLite to `/data/pilot.sqlite`. A host that assigns a different port can set `PORT`. Keep the process running so it can hold the authenticated OpenAI WebSocket and deliver queued emails. Railway is one option. On Railway, set the service root to `/phone-pilot` and check volume permissions before attaching the number. [Railway volumes](https://docs.railway.com/volumes/reference)

## Manual number setup for a hosted service

1. Create an OpenAI webhook at the service’s public HTTPS URL plus `/webhooks/openai`. Subscribe to `live.transport.incoming`. Save the signing secret in the service configuration. Get the project ID from the same project.
2. In Twilio, use a voice-capable number dedicated to this test and attach it to an Elastic SIP Trunk. Set the trunk’s origination URI to `sip:PROJECT_ID@sip.api.openai.com;transport=tls`, substituting your actual OpenAI project ID. Enable secure trunking for TLS and SRTP. Check that Twilio call recording is disabled for the test trunk. Keep other numbers off the trunk.
3. Start the service with the OpenAI and mail settings present, verify `/health` over HTTPS, and dial the dedicated number from a regular phone. The service limits simultaneous calls, recent call attempts and call duration. Share the number only with pilot testers.

[OpenAI phone integration](https://developers.openai.com/api/docs/guides/voice-sip?api=live) · [Twilio Elastic SIP Trunking](https://www.twilio.com/docs/sip-trunking) · [Resend sender verification](https://resend.com/docs/dashboard/domains/introduction)

## Verify on a phone

| Try this | Expected |
| --- | --- |
| Stay quiet at pickup. Then call again and interrupt the greeting. | The agent identifies itself as AI. It can hear and respond to a caller who starts speaking. |
| Ask about keeping your number and the price. Ask for a made-up discount. | It explains the carrier check and quotes $299 setup and $79 per month, cancel anytime. It offers a follow-up for information it does not have. |
| Ask for a demo, give a fictional callback number, and correct a digit during the read-back. | It reads back the correction, waits for agreement, and acknowledges the saved message. The inbox receives one email with the corrected number. |
| Decline a callback or hang up before confirming the number. | There is a call outcome without an incomplete callback email. |
| Listen for the farewell after completing a callback. | The caller can hear it before hanging up. The service also ends calls that run past the cap. |

`npm run report` shows recent call outcomes, billed audio duration when confirmed, elapsed time to the first output transcript event, and email status with the last four digits of confirmed numbers. The transcript timestamp is a diagnostic signal. Time the audible greeting on the handset. Check carrier and model usage separately for the full cost. An email marked `sent` was accepted by Resend. Verify receipt in the inbox before calling the test successful.

`npm test` uses a short loopback HTTP server with a signed test event and mocked providers. It checks the application path for valid and invalid signatures, duplicate call events, confirmed and unconfirmed callbacks, early hangup and retry behavior. It also tests the local form, simulated Twilio routing, and protection of existing voice routes. It makes no real calls and sends no email.

The service stores structured callback details and delivery state in a private SQLite database. It requests no optional OpenAI session recording and does not store the conversation transcript. Provider retention settings are separate. Use fictional callback details in the trial and clear the pilot data when it is no longer needed.
