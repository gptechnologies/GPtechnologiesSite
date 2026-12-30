import { ExampleFlow } from '../components/ExampleFlow';
import type { ProjectFeature } from '../components/ProjectFeatures';
import { Icon } from '../voicemail/Icon';

function CallExample() {
  return (
    <div className="example-visual">
      <ExampleFlow label="Call handoff" steps={['Incoming call', 'AI answered']} />
      <div className="example-card example-conversation">
        <div><span>Caller</span><p>Can someone call me back about a quote?</p></div>
        <div><span>Agent</span><p>Of course. What number should the team call?</p></div>
      </div>
      <div className="example-card">
        <h3>Sample call summary</h3>
        <dl className="example-facts">
          <div><dt>Caller</dt><dd>Jamie Lee</dd></div>
          <div><dt>Callback</dt><dd>(415) 555-0142</dd></div>
          <div><dt>Request</dt><dd>Follow up about a quote</dd></div>
        </dl>
      </div>
    </div>
  );
}

function SchedulingExample() {
  return (
    <div className="example-visual">
      <ExampleFlow label="Scheduling sequence" steps={['Call answered', 'Meeting scheduled', 'Confirmation sent']} />
      <div className="example-card">
        <h3><Icon name="clock" /> Example appointment</h3>
        <dl className="example-facts">
          <div><dt>Meeting</dt><dd>Introductory consultation</dd></div>
          <div><dt>When</dt><dd>Tuesday · 10:00 AM</dd></div>
          <div><dt>With</dt><dd>Jamie Lee</dd></div>
        </dl>
        <span className="example-status"><Icon name="success" /> Caller and business notified</span>
      </div>
    </div>
  );
}

function DashboardExample() {
  return (
    <div className="example-visual">
      <div className="example-card">
        <h3>Recent calls</h3>
        <ul className="example-calls">
          <li className="example-call-selected">
            <div><strong>Jamie Lee</strong><span>Follow-up requested</span></div>
            <p>Asked about a quote and left a callback number for the team.</p>
          </li>
          <li><div><strong>Alex Morgan</strong><span>Meeting booked</span></div></li>
        </ul>
      </div>
      <div className="example-card">
        <h3><Icon name="file" /> Business information</h3>
        <dl className="example-facts">
          <div><dt>Hours</dt><dd>Mon–Fri · 9 AM–5 PM</dd></div>
          <div><dt>Quote requests</dt><dd>Collect a callback number</dd></div>
        </dl>
      </div>
    </div>
  );
}

export const features: ProjectFeature[] = [
  {
    label: 'Call Handling',
    description: 'When you can’t answer, your AI agent picks up instead of sending the caller to voicemail. It speaks with the caller, answers questions using your business information, and captures the details you need to follow up.',
    tags: ['AI Voice', 'Phone Integration', 'Business Context'],
    illustration: <CallExample />,
  },
  {
    label: 'Scheduling & Follow-Up',
    description: 'The agent can help callers schedule meetings or request follow-ups, then send the relevant details and confirmations to the appropriate people. Your business receives a clear summary so your team knows what happened and what needs attention.',
    tags: ['Scheduling', 'Notifications', 'Call Summaries'],
    illustration: <SchedulingExample />,
  },
  {
    label: 'Dashboard & Agent Configuration',
    description: 'Review call activity, open individual records, and follow the details of each interaction from a simple dashboard. Update your business information and agent context so the agent has the information it needs when speaking with callers.',
    tags: ['Dashboard', 'Call History', 'Agent Configuration'],
    illustration: <DashboardExample />,
  },
];
