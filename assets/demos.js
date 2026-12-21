// Both demos run entirely in the browser on sample data. Nothing is sent or saved.
{
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };

  /* Mindmap: sort an entry into life sections by keyword, then let the writer correct it. */
  const SECTIONS = {
    work: ['Work', /\b(work|job|boss|manager|meeting|client|office|project|email|deadline|shift|coworkers?)\b/i],
    school: ['School', /\b(school|class|stud(y|ied|ying)|exam|final|homework|professor|grade|midterm|library)\b/i],
    friends: ['Friends', /\b(friends?|party|roommate|hang(ing)? out|hung out)\b/i],
    family: ['Family', /\b(mom|dad|sister|brother|grandma|grandpa|family|parents?)\b/i],
    goals: ['Goals', /\b(goals?|ran|run|running|sav(e|ed|ing)|habit|gym|want to|plan to)\b/i],
  };
  const entry = document.querySelector('#entry');
  const sorted = document.querySelector('#sorted');
  let parts = [];

  const drawPie = () => {
    const totals = Object.fromEntries(Object.keys(SECTIONS).map(k => [k, 0]));
    for (const p of parts) totals[p.section] += p.text.split(/\s+/).length;
    const all = Object.values(totals).reduce((a, b) => a + b, 0);
    const pie = document.querySelector('#pie');
    const key = document.querySelector('#pie-key');
    key.replaceChildren();
    if (!all) { pie.style.background = 'var(--sky-pale)'; return; }
    let at = 0;
    const stops = [];
    for (const [k, words] of Object.entries(totals)) {
      if (!words) continue;
      const end = at + words / all * 100;
      stops.push(`var(--${k}) ${at}% ${end}%`);
      at = end;
      const dot = el('i');
      dot.style.setProperty('--c', `var(--${k})`);
      key.append(el('li', {}, dot, `${SECTIONS[k][0]}, ${words} ${words === 1 ? 'word' : 'words'}`));
    }
    pie.style.background = `conic-gradient(${stops.join(',')})`;
  };

  const sortEntry = () => {
    // A sentence with no keyword stays with the one before it.
    let last = 'goals';
    parts = (entry.value.match(/[^.!?\n]+[.!?]*/g) || [])
      .map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s))
      .map(text => {
        last = Object.keys(SECTIONS).find(k => SECTIONS[k][1].test(text)) || last;
        return { text, section: last };
      });
    sorted.replaceChildren(...parts.map((p, i) => {
      const select = el('select', { id: `section-${i}` },
        ...Object.entries(SECTIONS).map(([k, [name]]) => el('option', { value: k, textContent: name })));
      select.value = p.section;
      select.setAttribute('aria-label', `Section for: ${p.text}`);
      const row = el('li', {}, el('span', { textContent: p.text }), select);
      row.style.setProperty('--c', `var(--${p.section})`);
      select.addEventListener('change', () => {
        p.section = select.value;
        row.style.setProperty('--c', `var(--${p.section})`);
        drawPie();
      });
      return row;
    }));
    if (!parts.length) sorted.append(el('li', { textContent: 'Write a sentence first, then sort it.' }));
    drawPie();
  };
  document.querySelector('#sort').addEventListener('click', sortEntry);
  sortEntry();

  /* Unsubscribe Enforcement: made-up mail, labelled by kind in advance. */
  const MAIL = {
    1: [
      { from: 'Harbor & Pine', kind: 'Promotion', subject: '48 hours only: 30% off boots' },
      { from: 'Harbor & Pine', kind: 'Receipt', subject: 'Your receipt for order 1182' },
      { from: 'Lumen Coffee', kind: 'Promotion', subject: 'A new roast just landed' },
      { from: 'Harbor & Pine', kind: 'Security alert', subject: 'New sign-in to your account' },
    ],
    2: [
      { from: 'Harbor & Pine', kind: 'Promotion', subject: 'We miss you. Here is 20% off' },
      { from: 'Harbor & Pine', kind: 'Shipping notice', subject: 'Your boots are on the way' },
      { from: 'Lumen Coffee', kind: 'Promotion', subject: 'Free grinder with two bags' },
      { from: 'Harbor & Pine', kind: 'Security alert', subject: 'Your password was changed' },
    ],
  };
  const inbox = document.querySelector('#inbox');
  const enforce = document.querySelector('#enforce');
  const next = document.querySelector('#next-week');
  const left = new Set();
  let week = 1;

  const drawInbox = () => {
    let stopped = 0, ignored = 0;
    inbox.replaceChildren(...MAIL[week].map(m => {
      const promo = m.kind === 'Promotion';
      const optedOut = promo && left.has(m.from);
      const blocked = optedOut && week === 2 && enforce.checked;
      if (blocked) stopped++;
      if (optedOut && week === 2 && !enforce.checked) ignored++;
      const row = el('li', { className: blocked ? 'stop' : '' },
        el('div', {}, el('b', { textContent: m.subject }), el('span', { textContent: `${m.from}, ${m.kind.toLowerCase()}` })));
      if (blocked) row.append(el('em', { textContent: 'Stopped' }));
      else if (promo && !optedOut) {
        const b = el('button', { type: 'button', textContent: 'Unsubscribe' });
        b.setAttribute('aria-label', `Unsubscribe from ${m.from}`);
        b.addEventListener('click', () => { left.add(m.from); drawInbox(); next.focus(); });
        row.append(b);
      } else row.append(el('em', { textContent: optedOut ? (week === 1 ? 'Unsubscribed' : 'Came back') : 'Delivered' }));
      return row;
    }));
    document.querySelector('#week').textContent = `Sample inbox, week ${week}`;
    next.textContent = week === 1 ? 'Skip ahead a week' : 'Start over';
    document.querySelector('#say').textContent =
      stopped ? `${stopped} promotion${stopped > 1 ? 's' : ''} stopped. Shipping and security mail still got through.`
      : ignored ? 'You unsubscribed, and the promotions came back anyway. Turn enforcement on to compare.'
      : week === 2 ? 'Unsubscribe from a sender to see their promotions stop.'
      : left.size ? `Unsubscribed from ${[...left].join(' and ')}. Now skip ahead a week.`
      : 'Unsubscribe from Harbor & Pine, then skip ahead a week.';
  };
  enforce.addEventListener('change', drawInbox);
  next.addEventListener('click', () => {
    if (week === 1) week = 2; else { week = 1; left.clear(); }
    drawInbox();
  });
  drawInbox();
}
