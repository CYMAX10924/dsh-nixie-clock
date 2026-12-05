/**
 * Nixie clock bundle, Host half: registers the `beijing_time` tool.
 * The Client half (`client.js`) renders the tool result as a Nixie-tube clock.
 * @module @local/nixie-clock
 */

/** Beijing keeps China Standard Time all year (no daylight saving). */
const TZ = 'Asia/Shanghai'

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})
const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
})
const weekdayFormat = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, weekday: 'long' })
const offsetFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeZoneName: 'longOffset' })

/**
 * Collect one `formatToParts` result into a plain record.
 * @param format - prepared formatter.
 * @param date - instant to format.
 * @returns part type to value.
 */
function partsOf(format, date) {
  const record = {}
  for (const part of format.formatToParts(date)) {
    if (part.type !== 'literal') record[part.type] = part.value
  }
  return record
}

/**
 * Read the Beijing wall clock for one instant.
 * @param now - instant to read.
 * @returns display fields shared by `execute` and `output.render`.
 */
function readClock(now) {
  const time = partsOf(timeFormat, now)
  const date = partsOf(dateFormat, now)
  const day = date.year + '-' + date.month + '-' + date.day
  const clock = time.hour + ':' + time.minute + ':' + time.second
  const weekday = weekdayFormat.format(now)
  const utcOffset = partsOf(offsetFormat, now).timeZoneName.replace(/^GMT/, 'UTC')
  return {
    iso: now.toISOString(),
    date: day,
    time: clock,
    weekday,
    timezone: TZ,
    utcOffset,
    epochMs: now.getTime(),
    display: '北京时间 ' + day + ' ' + clock + '（' + weekday + '）',
  }
}

/** Services used by this bundle. */
export const inject = ['tools']

/**
 * Register the Beijing-time tool.
 * @param ctx - context providing the tool registry.
 */
export function apply(ctx) {
  ctx.tools.register({
    name: 'beijing_time',
    description: 'Get the current date and time in Beijing (China Standard Time, Asia/Shanghai, UTC+8), including the local 24-hour time, date, Chinese weekday, UTC offset and Unix epoch milliseconds.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {},
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['iso', 'date', 'time', 'weekday', 'timezone', 'utcOffset', 'epochMs', 'display'],
        properties: {
          iso: { type: 'string', description: 'The same instant in UTC as an ISO-8601 string.' },
          date: { type: 'string', description: 'Beijing calendar date, YYYY-MM-DD.' },
          time: { type: 'string', description: 'Beijing 24-hour wall clock, HH:MM:SS.' },
          weekday: { type: 'string', description: 'Beijing weekday in Chinese.' },
          timezone: { type: 'string', description: 'IANA zone, Asia/Shanghai.' },
          utcOffset: { type: 'string', description: 'Offset from UTC, e.g. UTC+08:00.' },
          epochMs: { type: 'number', description: 'Unix epoch milliseconds.' },
          display: { type: 'string', description: 'Human-readable summary of the same instant.' },
        },
      },
      render: (args, value) => {
        const lines = [
          value.display,
          '时区: ' + value.timezone + ' (' + value.utcOffset + ')',
          'UTC: ' + value.iso,
          'Unix: ' + value.epochMs,
        ]
        return [{ type: 'text', text: lines.join('\n') }]
      },
    },
    async execute() {
      return readClock(new Date())
    },
  })
}
