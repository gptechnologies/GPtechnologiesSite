import { mark } from './funnel';
import { useState, useRef, useEffect } from 'react';
import { Icon } from './Icon';

const monthly = 79;
const setup = 299;

function jobsFor(cost: number, margin: number) {
  const count = Math.ceil((cost * 100) / margin);
  return count.toLocaleString('en-US') + (count === 1 ? ' job' : ' jobs');
}

export function Pricing({ onDemo }: { onDemo: () => void }) {
  const [amount, setAmount] = useState('150');
  const margin = Math.round(Number(amount) * 100);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          mark('pricing_seen');
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={section} id="pricing" className="pricing">
      <div className="wrap pad">
        <div>
          <div className="label">Pricing</div>
          <h2>
            ${monthly} <span>a month</span>
          </h2>
          <p className="setup">${setup} one-time setup. Cancel anytime.</p>
          <button className="solid" onClick={onDemo}>
            <Icon name="phone" />
            Get my demo
          </button>
        </div>
        <div className="included">
          <h3>We handle the setup.</h3>
          <p>
            We check your phone line, write the greeting with you and test a missed call together. The
            monthly fee covers answering missed calls and texting you the details.
          </p>
          <p className="job-value">
            If you keep $150 from a job after labor and materials, one extra job covers the monthly fee.
          </p>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) mark('calculator_opened');
            }}
          >
            <summary>How many jobs would cover it?</summary>
            <label htmlFor="margin">What’s left from one job after labor and materials?</label>
            <div className="dollars">
              <span>$</span>
              <input
                id="margin"
                value={amount}
                type="text"
                inputMode="decimal"
                maxLength={10}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setAmount(e.target.value.replace(/[$,]/g, '').trim())}
              />
            </div>
            <p role="status">
              {/^\d*\.?\d{0,2}$/.test(amount) && margin > 0 ? (
                <>
                  You’d need <strong>{jobsFor(monthly, margin)}</strong> each month to cover ${monthly}.
                  To cover setup and the first month together (${monthly + setup}), you’d need{' '}
                  <strong>{jobsFor(monthly + setup, margin)}</strong>.
                </>
              ) : (
                'Enter a dollar amount above zero, like 150.'
              )}
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
