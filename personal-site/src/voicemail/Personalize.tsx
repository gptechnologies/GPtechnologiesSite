import { useState } from 'react';
import { Icon } from './Icon';
import { examples } from './examples';

export function Personalize({ scenario }: { scenario: string }) {
  const sample = examples.find((item) => item.id === scenario) ?? examples[0];
  const [business, setBusiness] = useState('');
  const [request, setRequest] = useState('');
  const [result, setResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const greeting = `Thanks for calling ${business.trim()}. I’m the AI assistant. The team can’t pick up right now. How can I help?`;
  const summary = [
    business.trim() + ' · Callback requested',
    sample.person + ' · ' + sample.number,
    request.trim() || sample.need,
    sample.time,
  ].join('\n');
  if (!result)
    return (
      <>
        <h2 id="dialog-title">Try your own demo</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setResult(true);
          }}
        >
          <p>See a sample greeting and the message your team would get after a missed call.</p>
          <label>
            Business name
            <input
              required
              maxLength={100}
              pattern=".*\S.*"
              autoComplete="organization"
              placeholder={sample.shop}
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
            />
          </label>
          <label>
            What does the caller need? <small>Optional</small>
            <textarea
              maxLength={240}
              rows={3}
              placeholder={sample.need}
              value={request}
              onChange={(e) => setRequest(e.target.value)}
            />
          </label>
          <p className="privacy">
            This example stays in your browser. Leave out personal details.{' '}
            <a href="/voicemail-privacy.html" target="_blank" rel="noopener">
              Privacy
            </a>
          </p>
          <button className="solid" type="submit">
            Preview my call
          </button>
        </form>
      </>
    );
  return (
    <div className="custom-example">
      <h2 id="dialog-title">Your sample call</h2>
      <div className="line">
        <small>AI assistant</small>
        {greeting}
      </div>
      <div className="line caller">
        <small>Example text to your team</small>
        {summary}
      </div>
      <p className="privacy">Fictional caller details. No call was placed or message sent.</p>
      <button
        className="solid"
        autoFocus
        onClick={async () => {
          const text = [greeting, summary].join('\n\n');
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          } catch {
            window.prompt('Copy your example', text);
          }
        }}
      >
        <Icon name={copied ? 'success' : 'file'} />
        {copied ? 'Copied' : 'Copy example'}
      </button>
      <button
        className="edit"
        onClick={() => {
          setCopied(false);
          setResult(false);
        }}
      >
        Edit details
      </button>
    </div>
  );
}
