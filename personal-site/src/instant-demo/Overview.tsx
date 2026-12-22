import { useRef, useState, type CSSProperties, type RefObject } from 'react';
import { callActivity, dateRanges, dateStart, durationLabel, rangeLabel, receivedLabel, statuses, type Call, type DateRange, type Status } from './demoData';
import { Avatar, Glyph, PageHeading, StatusBadge, type GlyphName } from './ui';

const pageSize = 7;
type Filter = 'All statuses' | 'Unread' | Status;
const filters = ['All statuses', 'Unread', ...statuses] as const;

function Metric({ icon, label, value, children, tone }: {
  icon: GlyphName; label: string; value: number; children: React.ReactNode; tone: string;
}) {
  return <div className={`id-panel id-metric id-metric-${tone}`}>
    <div className="id-metric-top"><h2>{label}</h2><span className="id-icon-box"><Glyph name={icon} /></span></div>
    <strong>{value}</strong>
    <p>{children}</p>
  </div>;
}

function Chart({ calls, range }: { calls: Call[]; range: DateRange }) {
  const bins = callActivity(calls, range);
  const step = Math.max(1, Math.ceil(Math.max(...bins.map(({ count }) => count)) / 3));
  const max = step * 3;
  const sparse = bins.length > 7;
  return <section className="id-panel id-chart" aria-labelledby="id-chart-title">
    <h2 id="id-chart-title">Call activity</h2>
    <p className="id-panel-description">Calls answered by your assistant</p>
    <div className="id-chart-grid">
      <div className="id-chart-scale" aria-hidden="true">{[max, step * 2, step, 0].map((value) => <span key={value}>{value}</span>)}</div>
      <div className={`id-chart-plot${sparse ? ' id-chart-dense' : ''}`} style={{ '--bins': bins.length } as CSSProperties}>
        <div className="id-chart-lines" aria-hidden="true"><i /><i /><i /><i /></div>
        {bins.map(({ label, date, count, current }, index) => {
          const caption = `${date} · ${count} ${count === 1 ? 'call' : 'calls'}`;
          return <div key={date} className="id-chart-bin">
            <span className={`id-chart-point${current ? ' id-chart-current' : ''}`} tabIndex={0} role="img" aria-label={caption}>
              <span className="id-chart-bar" style={{ height: `${count / max * 100}%` }} aria-hidden="true" />
              <span className="id-chart-tooltip" aria-hidden="true">{caption}</span>
            </span>
            <span className="id-chart-label" aria-hidden="true">{!sparse || index % 7 === 0 || index === bins.length - 1 ? label : ''}</span>
          </div>;
        })}
      </div>
    </div>
  </section>;
}

type OpenCall = (id: string, trigger: HTMLElement) => void;
function FollowUps({ calls, openCall, viewAll }: { calls: Call[]; openCall: OpenCall; viewAll: () => void }) {
  return <section className="id-panel id-followups" aria-labelledby="id-followups-title">
    <div className="id-section-heading">
      <div><h2 id="id-followups-title">Follow-ups</h2><p className="id-panel-description">Across all calls</p></div>
      {calls.length > 0 && <button className="id-text-button" onClick={viewAll}>View all ({calls.length})</button>}
    </div>
    {calls.length ? <ul>{calls.slice(0, 3).map((call) => <li key={call.id}>
      <button onClick={(event) => openCall(call.id, event.currentTarget)}>
        <Avatar name={call.name} />
        <span className="id-person"><strong>{call.name}</strong><span>{call.reason}</span></span>
        <Glyph name="right" />
      </button>
    </li>)}</ul> : <div className="id-empty"><Glyph name="check" /><p>You’re caught up on callbacks.</p></div>}
  </section>;
}

export function Overview({ calls, openCall, headingRef, searchRef }: {
  calls: Call[];
  openCall: OpenCall;
  headingRef: RefObject<HTMLHeadingElement | null>;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const [range, setRange] = useState<DateRange>('Last 7 days');
  const [filter, setFilter] = useState<Filter>('All statuses');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const now = calls.filter((call) => range === 'All calls' || call.received >= dateStart(range));
  const total = now.length;
  const leads = now.filter((call) => call.isLead).length;
  const followups = calls.filter((call) => call.status === 'Needs callback');
  const callbacks = now.filter((call) => call.status === 'Needs callback').length;
  const average = total ? Math.round(now.reduce((sum, call) => sum + call.duration, 0) / total) : 0;
  const needle = search.trim().toLowerCase();
  const phoneNeedle = /^[\d ().+-]+$/.test(needle) ? needle.replace(/\D/g, '') : '';
  const matching = now.filter((call) => {
    const statusMatch = filter === 'All statuses' || (filter === 'Unread' ? call.unread : call.status === filter);
    const textMatch = [call.name, call.phone, call.reason, call.summary].some((item) => item.toLowerCase().includes(needle));
    return statusMatch && (textMatch || (phoneNeedle && call.phone.replace(/\D/g, '').includes(phoneNeedle)));
  });
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;
  const visible = matching.slice(offset, offset + pageSize);
  const inboxTitle = useRef<HTMLHeadingElement>(null);

  function viewAll() {
    setRange('All calls');
    setFilter('Needs callback');
    setSearch('');
    setPage(1);
    inboxTitle.current?.focus({ preventScroll: true });
    inboxTitle.current?.scrollIntoView({ block: 'start' });
  }

  return <>
    <PageHeading title="Overview" description={rangeLabel(range)} scrollRef={headingRef} action={
      <label className="id-select id-date-select">
        <Glyph name="calendar" />
        <select aria-label="Date range" value={range} onChange={(event) => { setRange(event.target.value as DateRange); setPage(1); }}>
          {dateRanges.map((name) => <option key={name}>{name}</option>)}
        </select>
        <Glyph name="down" />
      </label>
    } />
    <div className="id-metrics">
      <Metric icon="phone" label="Calls answered" value={total} tone="blue">Average duration · {total ? durationLabel(average) : '—'}</Metric>
      <Metric icon="people" label="New leads" value={leads} tone="mint"><b>{total ? Math.round(leads / total * 100) : 0}%</b> of answered calls</Metric>
      <Metric icon="clock" label="Needs callback" value={callbacks} tone="amber">Across selected period</Metric>
    </div>
    <div className="id-overview-panels">
      <Chart calls={now} range={range} />
      <FollowUps calls={followups} openCall={openCall} viewAll={viewAll} />
    </div>
    <section className="id-panel id-inbox" aria-labelledby="id-inbox-title">
      <div className="id-inbox-heading">
        <h2 ref={inboxTitle} tabIndex={-1} id="id-inbox-title">Call inbox</h2>
        <div className="id-inbox-filters">
          <label className="id-search"><Glyph name="search" /><input ref={searchRef} type="search" aria-label="Search calls" placeholder="Search calls…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
          <label className="id-select">
            <select aria-label="Call status" value={filter} onChange={(event) => { setFilter(event.target.value as Filter); setPage(1); }}>
              {filters.map((name) => <option key={name}>{name}</option>)}
            </select>
            <Glyph name="down" />
          </label>
        </div>
      </div>
      <table className="id-table">
        <thead><tr>
          <th scope="col">Caller</th><th scope="col" className="id-col-reason">Reason for call</th>
          <th scope="col">Received</th><th scope="col">Status</th><th scope="col" className="id-col-duration">Duration</th>
          <th scope="col"><span className="id-sr-only">Call details</span></th>
        </tr></thead>
        <tbody>{visible.map((call) => <tr key={call.id} onClick={(event) => {
          const trigger = event.currentTarget.querySelector('button')!;
          openCall(call.id, trigger);
        }}>
          <th scope="row"><div className="id-caller">
            <Avatar name={call.name} />
            <span className="id-person">
              <strong>{call.name}{call.unread && <span className="id-unread" role="img" aria-label="Unread" />}</strong>
              <span>{call.phone || 'Number withheld'}</span>
            </span>
          </div></th>
          <td className="id-col-reason">{call.reason}</td>
          <td>{receivedLabel(call.received)}</td>
          <td><StatusBadge status={call.status} /></td>
          <td className="id-col-duration">{durationLabel(call.duration)}</td>
          <td><button className="id-icon-button" aria-label={`Open call from ${call.name}`} onClick={(event) => {
            event.stopPropagation();
            openCall(call.id, event.currentTarget);
          }}><Glyph name="right" /></button></td>
        </tr>)}</tbody>
      </table>
      {!visible.length && <div className="id-empty"><Glyph name="search" /><p>No calls match your filters.</p><button className="id-text-button" onClick={() => { setSearch(''); setFilter('All statuses'); setRange('Last 7 days'); setPage(1); }}>Reset filters</button></div>}
      <div className="id-inbox-footer">
        <span role="status">{matching.length ? `${offset + 1}–${offset + visible.length} of ${matching.length} calls` : '0 calls'}</span>
        <div className="id-pagination">
          <button className="id-button id-secondary" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><Glyph name="left" /><span>Previous</span></button>
          <span aria-live="polite">Page {currentPage} of {totalPages}</span>
          <button className="id-button id-secondary" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><span>Next</span><Glyph name="right" /></button>
        </div>
      </div>
    </section>
  </>;
}
