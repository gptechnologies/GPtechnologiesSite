export const statuses = ['Needs callback', 'Resolved', 'Info only', 'Incomplete'] as const;
export type Status = (typeof statuses)[number];
export type DateRange = 'Today' | 'Last 7 days' | 'Last 30 days' | 'All calls';
export type Activity = { at: number; text: string; note?: string };
export type Call = {
  id: string;
  name: string;
  phone: string;
  reason: string;
  summary: string;
  received: number;
  duration: number;
  isLead: boolean;
  canFollowUp: boolean;
  status: Status;
  unread: boolean;
  preferredTime?: string;
  activity: Activity[];
};

export type AssistantSettings = {
  name: string;
  industry: string;
  phone: string;
  location: string;
  hours: string;
  context: string;
  greeting: string;
  faqs: { id: number; question: string; answer: string }[];
};
export type AccountSettings = {
  name: string;
  email: string;
  mobile: string;
  timezone: string;
  texts: boolean;
  emails: boolean;
};

export const assistantDefaults: AssistantSettings = {
  name: 'Hudson Auto Repair',
  industry: 'Auto repair',
  phone: '(518) 555-0100',
  location: 'Albany, NY',
  hours: 'Monday–Friday: 8 AM–5 PM\nSaturday: 9 AM–1 PM\nSunday: Closed',
  context: 'We service most domestic and imported cars in Albany, NY. We handle brakes, oil changes, batteries, tires, diagnostics and routine maintenance. Ask for the caller’s name, callback number, vehicle year, make and model, and callback preference. The shop confirms estimates and appointments after reviewing the request.',
  greeting: 'Thanks for calling {business}. I’m the AI assistant. The team can’t pick up right now. How can I help?',
  faqs: [
    { id: 1, question: 'Do you work on imports?', answer: 'Yes. We service most domestic and imported cars.' },
    { id: 2, question: 'Can I get an estimate over the phone?', answer: 'I can collect your vehicle details and ask the shop to call you with next steps.' },
  ],
};
export const accountDefaults: AccountSettings = {
  name: 'Alex Rivera', email: 'alex@example.com', mobile: '(518) 555-0115',
  timezone: 'America/New_York', texts: true, emails: true,
};

const day = 86_400_000;
const demoDay = Date.parse('2026-12-21T00:00:00-05:00');
const timezone = 'America/New_York';
export const demoNow = demoDay + 11 * 3_600_000;

type Sample = [name: string, reason: string, summary: string, preferredTime?: string];
const samples: Sample[] = [
  ['Maya Chen', 'Brake replacement estimate', '2021 Honda Civic needs new brakes. Asked for a quote and a callback today after 3 PM.', 'Today after 3 PM'],
  ['Daniel Brooks', 'Check engine light', 'Check engine light came on in a 2018 Subaru Outback. Asked about a diagnostic appointment.', 'Today before 5 PM'],
  ['Priya Patel', 'Oil change appointment', 'Requested a synthetic oil change for a 2022 Toyota RAV4 and asked about Saturday availability.', 'Weekday mornings'],
  ['Jordan Lee', 'Battery replacement', 'Car is slow to start in cold weather. Asked about testing and replacement for a 2017 Mazda CX-5.', 'After 12 PM'],
  ['Sofia Morales', 'Winter tire installation', 'Has four winter tires for a 2020 Volvo XC60 and would like a mounting estimate.', 'After 4 PM'],
  ['Ethan Miller', 'Pre-purchase inspection', 'Considering a used 2019 Ford Escape. Requested a pre-purchase inspection this week.', 'Between 9 AM and noon'],
  ['Ava Thompson', 'Service hours', 'Asked when the shop is open on Saturday. The assistant shared the sample business hours.'],
  ['Noah Kim', 'Wheel alignment', 'Steering pulls to the right on a 2018 Honda Accord. Asked whether the shop offers alignments.'],
  ['Olivia Reyes', 'Brake noise', 'Reported a squeak while stopping a 2020 Kia Soul. The shop followed up to discuss inspection options.'],
  ['Liam Scott', 'Tire pressure warning', 'Asked about repeated low tire pressure on a 2021 Toyota Corolla. Requested information about tire inspections.'],
  ['Isabella Martin', 'Vehicle pickup', 'Asked when to pick up a Jeep after a service visit. The shop followed up with pickup details.'],
  ['Elijah White', 'Scheduled maintenance', 'Requested help choosing maintenance for a 2019 Nissan Rogue nearing 60,000 miles.'],
  ['Amelia Davis', 'Windshield wipers', 'Asked whether the shop can fit winter wipers on a 2016 Hyundai Tucson.'],
  ['Lucas Wilson', 'Headlight replacement', 'Asked about a failed passenger-side headlight on a 2017 Chevrolet Malibu.'],
  ['Mia Jackson', 'Available services', 'Asked if the shop repairs domestic and imported cars. The assistant shared the approved policy.'],
  ['Mason Lewis', 'Brake fluid service', 'Asked about the brake fluid service listed in the manual for a 2022 Volkswagen Jetta.'],
  ['Harper Young', 'Existing appointment', 'Asked to move an existing oil change appointment. The shop followed up with its availability.'],
  ['James Hall', 'Exhaust noise', 'Reported a rattle from the exhaust on a 2015 Ford Focus and asked about diagnostics.'],
  ['Evelyn Allen', 'Payment options', 'Asked about payment options for a repair. The shop followed up to answer the question.'],
  ['Benjamin King', 'Cabin air filter', 'Asked about a cabin air filter replacement for a 2020 Hyundai Elantra.'],
  ['Charlotte Wright', 'Repair progress', 'Asked for an update on a vehicle already at the shop. The shop followed up with the caller.'],
  ['Henry Green', 'Cold-start hesitation', 'Reported rough starts on a 2018 Dodge Journey and asked if the shop can diagnose it.'],
  ['Abigail Baker', 'Shop location', 'Asked for the shop location. The assistant confirmed the business is in Albany, NY.'],
  ['Alexander Adams', 'Seasonal tire storage', 'Asked whether the shop stores off-season tires. The shop followed up with its policy.'],
  ['Unknown caller', 'Call ended early', 'The caller hung up during the greeting. No contact details or service request were captured.'],
  ['Grace Nelson', 'Alternator inspection', 'Asked for an inspection after a battery warning light appeared on a 2014 Subaru Forester.'],
  ['Jack Carter', 'Oil leak inspection', 'Noticed a small oil spot under a 2017 Honda CR-V. The shop followed up to discuss an inspection.'],
  ['Victoria Mitchell', 'Drop-off hours', 'Asked when morning drop-off starts. The assistant shared the approved weekday hours.'],
  ['Owen Perez', 'Tire rotation', 'Asked whether a tire rotation is available for a 2021 Toyota Highlander.'],
  ['Chloe Roberts', 'Dashboard warning', 'Asked for help with a warning light on a 2016 Volkswagen Golf.'],
  ['Leo Turner', 'Repair invoice', 'Requested a copy of an existing invoice. The shop followed up with the caller.'],
  ['Nora Phillips', 'Holiday hours', 'Asked when the shop would be closed. The shop followed up with its holiday hours.'],
];

const daysAgo = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 9, 12, 15, 18, 22, 25, 29];
const durations = [104, 92, 81, 116, 86, 110, 45, 75, 90, 73, 84, 86, 60, 105, 54, 94, 89, 118, 71, 73, 86, 87, 58, 120, 3];
const nonLeads = new Set([6, 10, 14, 16, 18, 20, 22, 24, 27, 30, 31]);
const resolved = new Set([8, 10, 16, 18, 20, 23, 26, 30, 31]);
const minutes = [642, 554, 503, 952, 772, 721];
const firstNumbers = [142, 157, 163, 134, 177, 191];

export function createDemoCalls(): Call[] {
  return samples.map(([name, reason, summary, preferredTime], index) => {
    const received = demoDay - daysAgo[index] * day + (minutes[index] ?? (960 - index * 11)) * 60_000;
    const duration = durations[index] ?? (62 + index);
    const status = index < 6 ? 'Needs callback' : index === 24 ? 'Incomplete' : resolved.has(index) ? 'Resolved' : 'Info only';
    const activity: Activity[] = [
      { at: received, text: 'Incoming call received' },
      { at: received + 1000, text: 'AI assistant answered' },
      { at: received + duration * 1000, text: status === 'Incomplete' ? 'Call ended during the greeting' : 'AI summary generated' },
    ];
    if (status !== 'Incomplete') activity.push({ at: received + (duration + 1) * 1000, text: 'Call summary sent by text · simulated' });
    if (status === 'Resolved') activity.push({ at: received + (duration + 900) * 1000, text: 'Follow-up marked resolved by Alex Rivera' });
    return {
      id: `CALL-${String(3100 - index)}`, name, reason, summary, preferredTime, received, duration, status, activity,
      phone: index === 24 ? '' : `(518) 555-0${firstNumbers[index] ?? (110 + index)}`,
      isLead: !nonLeads.has(index), canFollowUp: status === 'Needs callback' || status === 'Resolved',
      unread: index % 3 === 0 || index === 1,
    };
  });
}

export function durationLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
}

const shortDay = new Intl.DateTimeFormat('en-US', { timeZone: timezone, month: 'short', day: 'numeric' });
const clock = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: 'numeric', minute: '2-digit' });
const longDay = new Intl.DateTimeFormat('en-US', { timeZone: timezone, dateStyle: 'medium' });
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short' });
const rangeDays: Record<DateRange, number> = { Today: 1, 'Last 7 days': 7, 'Last 30 days': 30, 'All calls': 30 };
export const dateRanges = Object.keys(rangeDays) as DateRange[];

export function receivedLabel(at: number) {
  return `${at >= demoDay && at < demoDay + day ? 'Today' : shortDay.format(at)} at ${clock.format(at)}`;
}

export function dateStart(range: DateRange) {
  return demoDay - (rangeDays[range] - 1) * day;
}

export function rangeLabel(range: DateRange) {
  const start = dateStart(range);
  if (range === 'Today') return longDay.format(start);
  return longDay.formatRange(start, demoDay).replace(/\s*–\s*/, ' – ');
}

export function callActivity(calls: Call[], range: DateRange) {
  const start = dateStart(range);
  const count = range === 'Today' ? 6 : rangeDays[range];
  const interval = range === 'Today' ? day / count : day;
  return Array.from({ length: count }, (_, index) => {
    const at = start + index * interval;
    return {
      label: range === 'Today' ? clock.format(at).replace(':00', '') : range === 'Last 7 days' ? weekday.format(at) : shortDay.format(at),
      date: range === 'Today' ? clock.format(at) : shortDay.format(at),
      count: calls.filter(({ received }) => received >= at && received < at + interval).length,
      current: demoNow >= at && demoNow < at + interval,
    };
  });
}

export function transcriptFor(call: Call) {
  const transcript = [
    { at: '0:00', who: 'AI assistant', text: 'Thanks for calling Hudson Auto Repair. I’m the AI assistant. How can I help?' },
  ];
  if (call.status === 'Incomplete') return transcript;
  if (call.name === 'Maya Chen') return [
    ...transcript,
    { at: '0:09', who: 'Caller', text: 'Hi, this is Maya Chen. I’m looking for an estimate to replace the brakes on my 2021 Honda Civic.' },
    { at: '0:25', who: 'AI assistant', text: 'I can ask the shop to follow up with an estimate. What’s the best number and time to reach you?' },
    { at: '0:42', who: 'Caller', text: 'My number is (518) 555-0142. Today after 3 PM would be great.' },
    { at: '1:18', who: 'AI assistant', text: 'I’ve recorded those details for the shop. Thanks for calling, Maya.' },
  ];
  return [
    ...transcript,
    { at: '0:08', who: 'Caller', text: `Hi, this is ${call.name}. I’m calling about ${call.reason.toLowerCase()}.` },
    { at: '0:19', who: 'AI assistant', text: call.preferredTime
      ? 'I can pass that on to the shop. When is a good time to reach you?'
      : 'I can share the shop’s information and make a note of your question.' },
    ...(call.preferredTime ? [{ at: '0:30', who: 'Caller', text: `${call.preferredTime} works. You can reach me at ${call.phone}.` }] : []),
    { at: '0:42', who: 'AI assistant', text: 'I’ve noted your request. Thanks for calling.' },
  ];
}
