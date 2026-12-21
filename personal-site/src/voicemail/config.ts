/// <reference types="vite/client" />

export const localIntake =
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get('intake') === 'local' &&
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export const demoEmail = 'jmangat@gptechnologies.ai';
