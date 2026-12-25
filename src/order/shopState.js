// Simple words for a closed shop (founder, 25 Dec 2026: "terms simple ga artham ayyela").
import { t } from './i18n';

const DAYS = ['Tomorrow', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const when = (txt) => {
  const s = String(txt || '');
  const d = DAYS.find((x) => s.startsWith(`${x} `));
  return d ? `${t(d)} ${s.slice(d.length + 1)}` : s;
};

export function closedText(shop) {
  const at = when(shop.opens_at);
  switch (shop.closed_reason) {
    case 'break': return at ? t('On a short break · Back at {time}', { time: at }) : t('On a short break');
    case 'before_opening': return at ? t('Opens today at {time}', { time: at }) : t('Not open yet');
    case 'after_closing': return at ? t('Closed for today · Opens {when}', { when: at }) : t('Closed for today');
    case 'holiday': return at ? t('Holiday today · Opens {when}', { when: at }) : t('Holiday today');
    case 'switched_off': return t('Not taking orders right now');
    default: return at ? t('Closed now · Opens {when}', { when: at }) : t('Closed now');
  }
}

export const isVeg = (p) => (p.food_type ? ['veg', 'vegan'].includes(p.food_type) : p.is_veg === true);
