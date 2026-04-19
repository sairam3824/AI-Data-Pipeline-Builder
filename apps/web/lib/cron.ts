import parser from "cron-parser";

export function getNextRunAt(cron: string, timezone: string) {
  const interval = parser.parseExpression(cron, {
    tz: timezone
  });

  return interval.next().toDate();
}
