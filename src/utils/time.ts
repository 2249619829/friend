const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function formatMomentTime(value: string, now = new Date()): string {
  const created = new Date(value);
  const diff = Math.max(0, now.getTime() - created.getTime());

  if (diff < MS_PER_MINUTE) {
    return "刚刚";
  }

  if (diff < MS_PER_HOUR) {
    return `${Math.floor(diff / MS_PER_MINUTE)}分钟前`;
  }

  if (diff < MS_PER_DAY && created.toDateString() === now.toDateString()) {
    return `${Math.floor(diff / MS_PER_HOUR)}小时前`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (created.toDateString() === yesterday.toDateString()) {
    return "昨天";
  }

  return `${created.getMonth() + 1}月${created.getDate()}日`;
}
