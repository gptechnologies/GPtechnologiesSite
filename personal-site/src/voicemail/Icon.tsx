const icons = {
  pause: 'M8 5v14M16 5v14',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07L11.75 5.2M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.73',
  phone:
    'M7 3H4a2 2 0 0 0-2 2c0 9.4 7.6 17 17 17a2 2 0 0 0 2-2v-3.5a1 1 0 0 0-.7-.96l-4.8-1.6a1 1 0 0 0-1 .2l-2.3 2.1a15 15 0 0 1-5-5l2.1-2.3a1 1 0 0 0 .2-1L8 3.7A1 1 0 0 0 7 3Z',
  number:
    'M7 2H4a2 2 0 0 0-2 2c0 10 8 18 18 18a2 2 0 0 0 2-2v-3l-6-2-2.5 2.25a18 18 0 0 1-6.75-6.75L9 8 7 2Z M13 7l2.5 2.5L22 3',
  moon: 'M20.9 13.5A9 9 0 0 1 10.5 3.1a9 9 0 1 0 10.4 10.4Z M18 2v5m-2.5-2.5h5',
  message: 'M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z M7.5 9h9m-9 4h6',
  play: 'M6 4a1 1 0 0 1 1.5-.85l12 8a1 1 0 0 1 0 1.7l-12 8A1 1 0 0 1 6 20Z',
  success: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M8 12l3 3 5-6',
  sound: 'M2 10v4m4-8v12m4-16v20m4-14v8m4-12v16m4-10v4',
  file: 'M5 4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M13 2v6h6M9 12h6m-6 4h4',
  lock: 'M6 10V7a6 6 0 0 1 12 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM12 14v3',
  scales: 'M12 3v18M7 21h10M3 7h18M5 7l-4 8a4 4 0 0 0 8 0L5 7Zm14 0-4 8a4 4 0 0 0 8 0l-4-8Z',
  replay: 'M3 4v6h6M3.5 10a9 9 0 1 1 .4 5',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  x: 'M5 5l14 14M5 19 19 5',
};
const paths = { ...icons, ring: icons.phone + 'M14 2a8 8 0 0 1 8 8m-8-4a4 4 0 0 1 4 4' };
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <i data-icon={name}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={paths[name]} />
      </svg>
    </i>
  );
}
