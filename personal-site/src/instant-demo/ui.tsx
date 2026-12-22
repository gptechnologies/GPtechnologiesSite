import type { ReactNode } from 'react';
import { Icon } from '../voicemail/Icon';
import { statuses, type Status } from './demoData';

const paths = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  shop: 'M3 11v10h18V11M10 21v-6h4v6M2 7l2-4h16l2 4v3a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0z',
  settings: 'M10 3h4l.8 2.4 2 .9 2.4-1 2 3.4-1.6 1.9v2.8l1.6 1.9-2 3.4-2.4-1-2 .9L14 21h-4l-.8-2.4-2-.9-2.4 1-2-3.4 1.6-1.9v-2.8L2.8 8.7l2-3.4 2.4 1 2-.9zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
  flask: 'M9 3h6m-5 0v7L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 10V3M8 15h8',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9.1 8.6a3 3 0 1 1 4.5 2.6c-1.1.6-1.6 1.3-1.6 2.6m0 3.5h.01',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  down: 'm6 9 6 6 6-6',
  calendar: 'M3 5h18v16H3zM7 3v5m10-5v5M3 10h18',
  people: 'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm5-4a4 4 0 0 1 0 8',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
  check: 'm4 12 5 5L20 6',
  mail: 'M2 4h20v16H2zM2 5l10 8L22 5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  plus: 'M12 4v16M4 12h16',
  copy: 'M8 8h13v13H8zM16 5V3H3v13h2',
};
type SharedIcon = 'sound' | 'phone' | 'clock' | 'message' | 'x' | 'file';
export type GlyphName = keyof typeof paths | SharedIcon;

export function Glyph({ name }: { name: GlyphName }) {
  if (!(name in paths)) return <Icon name={name as SharedIcon} />;
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name as keyof typeof paths]} /></svg>;
}

export function Avatar({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const initials = words.length > 1 ? words[0][0] + words.at(-1)![0] : words[0].slice(0, 2);
  return <span className="id-avatar" aria-hidden="true">{initials.toUpperCase()}</span>;
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`id-status id-status-${statuses.indexOf(status)}`}><span aria-hidden="true" />{status}</span>;
}

export function PageHeading({ title, description, action, scrollRef }: {
  title: string;
  description: string;
  action?: ReactNode;
  scrollRef?: React.Ref<HTMLHeadingElement>;
}) {
  return <div className="id-page-heading">
    <div><h1 ref={scrollRef} tabIndex={-1}>{title}</h1><p>{description}</p></div>
    {action}
  </div>;
}

export function PanelHeading({ title, description }: { title: string; description: string }) {
  return <><h2>{title}</h2><p className="id-panel-description">{description}</p></>;
}
