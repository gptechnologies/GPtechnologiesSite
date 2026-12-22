# GPTechnologies phone pilot

On the configured Mac, open [Phone pilot](http://127.0.0.1:3081/). If the page is offline, double-click **Start Phone Pilot.command** in this folder and leave its window open.

## First call

1. Enter the Account SID, Auth Token and an unused voice number from the [Twilio console](https://console.twilio.com/). Confirm it is a test number and click **Connect test number**. This changes inbound routing on that number. The pilot never buys numbers.
2. Call the displayed number from a different phone. Ask about missed calls and pricing, then request a demo. Give fictional details, correct one digit during read-back and confirm the corrected number.
3. Check **Recent calls** for the corrected last four digits. Repeat and hang up before confirmation. The second call should have no saved request.

## Optional email

The private destination is configured on this Mac. To turn on delivery, add a [Resend sending key](https://resend.com/api-keys) restricted to the verified gptechnologies.ai domain in the setup page. Resend may require account verification. Confirm receipt in the private inbox. Pending requests less than 23 hours old are eligible for delivery when email is enabled.

## Current limits

- This is a temporary test running on a Mac. Keep it awake. The project key was created with a seven-day expiry and a $5 cap. Replace an expired key in the private .env file and restart.
- A new Cloudflare tunnel needs a new webhook URL. The page displays that URL and links to the project when a tunnel is replaced. Edit the existing webhook and keep its signing secret.
- OpenAI model lookups and a synthetic signed HTTPS event were checked. Twilio routing, real audio, and actual email delivery require a live test. See the [technical guide](./README.md).
