export const timeDateDeclaration = {
  name: 'get_current_datetime',
  description: 'Returns the current date, time, and timezone. Use this to understand today\'s date for planning trip durations and checking if events are upcoming.',
  parameters: {
    type: 'object',
    properties: {
      timezone: {
        type: 'string',
        description: 'IANA timezone string e.g. "Asia/Kolkata". Defaults to UTC if not provided.'
      }
    },
    required: []
  }
};

export function timeDateExecutor({ timezone = 'UTC' } = {}) {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    dateStyle: 'full',
    timeStyle: 'long'
  });
  return {
    datetime: formatter.format(now),
    iso: now.toISOString(),
    timezone
  };
}
