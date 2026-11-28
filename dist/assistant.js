/* AI 상담: a floating button that opens a small chat answered by the server's AI assistant.
   The conversation lives only in this page. Nothing here books or submits anything: the visitor
   can call, or carry their own questions into the quote form and submit it themselves. */
(() => {
  'use strict';
  const PHONE = '010-9284-5963', TEL = 'tel:01092845963', MAX_CHARS = 300, KEEP = 10;
  const QUICK = [
    ['도어락 교체', '도어락을 교체하고 싶어요. 어떻게 진행되나요?'],
    ['제품 문의', '어떤 도어락 제품을 취급하나요?'],
    ['출장 지역', '출장 가능한 지역이 어디인가요?'],
    ['긴급 상담', null],
  ];
  const EMERGENCY = `문이 잠겼거나 급한 상황이면 바로 전화 주세요. 전화 ${PHONE} (전화 상담 24시간). 통화로 상황을 확인한 뒤 안내해 드립니다.`;
  const node = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text) el.textContent = text; return el; };
  // `messages` is what goes back to the AI; `asked` is everything the visitor typed, for the quote form.
  let panel = null, log, form, input, send, quick, counter, messages = [], asked = [], busy = false;

  const launch = node('button', 'ai-launch'); launch.type = 'button'; launch.setAttribute('aria-haspopup', 'dialog'); launch.setAttribute('aria-expanded', 'false');
  launch.append(node('i'), node('span', null, 'AI 상담'));
  launch.addEventListener('click', () => (panel && !panel.hidden ? close() : open()));
  // Shown only while the server says the assistant can answer (key entered, not switched off).
  fetch('/api/assistant', { cache: 'no-store' }).then(response => response.json()).then(state => {
    if (!state || state.available !== true) return;
    document.body.append(launch);
    document.body.classList.add('has-ai-launch');
  }).catch(() => {});

  function build() {
    panel = node('section', 'ai-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'ai-title'); panel.hidden = true;
    const top = node('header', 'ai-top');
    const heading = node('div');
    const title = node('h2', null, 'AI 상담'); title.id = 'ai-title';
    heading.append(title, node('p', 'ai-badge', 'AI가 답변합니다 · 사람 상담원이 아닙니다'));
    const shut = node('button', 'ai-close', '닫기'); shut.type = 'button'; shut.setAttribute('aria-label', 'AI 상담 닫기'); shut.addEventListener('click', close);
    top.append(heading, shut);

    log = node('div', 'ai-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    quick = node('div', 'ai-quick');
    for (const [label, question] of QUICK) {
      const chip = node('button', question ? null : 'is-urgent', label); chip.type = 'button';
      chip.addEventListener('click', () => (question ? ask(question) : urgent()));
      quick.append(chip);
    }

    form = node('form', 'ai-form');
    const label = node('label', 'ai-sr', '질문 입력'); label.htmlFor = 'ai-input';
    input = node('textarea'); input.id = 'ai-input'; input.rows = 1; input.maxLength = MAX_CHARS; input.placeholder = '궁금한 점을 적어주세요'; input.setAttribute('autocomplete', 'off');
    send = node('button', null, '보내기'); send.type = 'submit';
    counter = node('span', 'ai-count', `0/${MAX_CHARS}`);
    form.append(label, input, send);
    form.addEventListener('submit', event => { event.preventDefault(); const text = input.value.trim(); if (text && !busy) { input.value = ''; counter.textContent = `0/${MAX_CHARS}`; ask(text); } });
    input.addEventListener('input', () => { counter.textContent = `${input.value.length}/${MAX_CHARS}`; });
    input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && matchMedia('(pointer:fine)').matches) { event.preventDefault(); form.requestSubmit(); } });

    const actions = node('div', 'ai-actions');
    const call = node('a', 'ai-call', '전화 상담'); call.href = TEL;
    const quote = node('button', 'ai-quote', '견적 문의로 이어가기'); quote.type = 'button'; quote.addEventListener('click', toQuote);
    actions.append(call, quote);
    const note = node('p', 'ai-note');
    note.append('AI 답변은 참고용이며 틀릴 수 있습니다. 가격·일정은 상담에서 확정됩니다. 질문은 답변을 만들기 위해 AI 서비스(OpenAI)로 전송되니 전화번호·주소·비밀번호는 적지 마세요. ', counter);

    panel.append(top, log, quick, form, actions, note);
    panel.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    document.body.append(panel);
    bubble('assistant', '안녕하세요, 전남열쇠 AI 상담입니다. 도어락 제품, 교체·설치, 출장 지역을 물어보세요. 아래 버튼으로 시작하셔도 됩니다.');
  }
  function open() { if (!panel) build(); panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); document.body.classList.add('ai-open'); if (matchMedia('(pointer:fine)').matches) input.focus(); log.scrollTop = log.scrollHeight; }
  function close() { if (!panel) return; panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); document.body.classList.remove('ai-open'); launch.focus(); }
  function bubble(role, text, extra) {
    const item = node('div', `ai-message is-${role}`); item.append(node('p', null, text));
    if (extra) item.append(extra);
    log.append(item); log.scrollTop = log.scrollHeight; return item;
  }
  const callButton = () => { const a = node('a', 'ai-call-big', `전화하기 ${PHONE}`); a.href = TEL; return a; };
  function urgent() { quick.hidden = true; bubble('user', '긴급 상담'); bubble('assistant', EMERGENCY, callButton()); }

  async function ask(text) {
    if (busy) return;
    busy = true; send.disabled = true; quick.hidden = true;
    bubble('user', text); messages.push({ role: 'user', content: text }); asked.push(text);
    const waiting = bubble('assistant', '답변을 준비하고 있습니다…'); waiting.classList.add('is-waiting');
    let result;
    try {
      // The server expects the conversation to end with the visitor's question; keep only the latest turns.
      let recent = messages.slice(-KEEP); if (recent[0].role !== (recent.length % 2 ? 'user' : 'assistant')) recent = recent.slice(1);
      const response = await fetch('/api/assistant', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: recent }) });
      result = await response.json().catch(() => null);
      if (!response.ok || !result || typeof result.reply !== 'string') result = { reply: `지금은 AI 상담을 이용할 수 없습니다. 전화 ${PHONE} 또는 견적 문의로 도와드리겠습니다.`, mode: 'fallback' };
    } catch { result = { reply: `연결이 원활하지 않습니다. 전화 ${PHONE} 또는 견적 문의로 도와드리겠습니다.`, mode: 'fallback' }; }
    waiting.remove();
    const answered = result.mode === 'ai' || result.mode === 'guarded';
    bubble('assistant', result.reply, answered ? null : callButton());
    // Only real answers stay in the conversation that is sent back; notices would confuse the next turn.
    if (answered) messages.push({ role: 'assistant', content: result.reply }); else messages.pop();
    busy = false; send.disabled = false;
  }

  // Carries the visitor's own questions into the quote form. They still review and submit it themselves.
  function toQuote() {
    const field = document.getElementById('desired-product'), section = document.getElementById('quote');
    if (!field || !section) { location.href = '/#quote'; return; }
    const lines = asked.map(text => `- ${text}`).join('\n');
    if (lines) {
      const block = `[AI 상담에서 물어본 내용]\n${lines}`.slice(0, 600);
      if (!field.value.includes('[AI 상담에서 물어본 내용]')) field.value = (field.value.trim() ? `${field.value.trim()}\n\n` : '') + block;
      field.value = field.value.slice(0, Number(field.maxLength) > 0 ? field.maxLength : 1000);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    let notice = document.getElementById('ai-handoff');
    if (!notice) { notice = node('p', 'ai-handoff'); notice.id = 'ai-handoff'; notice.setAttribute('role', 'status'); field.insertAdjacentElement('afterend', notice); }
    notice.textContent = lines ? 'AI 상담에서 물어본 내용을 넣었습니다. 아직 접수된 것이 아닙니다. 내용을 확인하고 동네와 연락처를 적은 뒤 직접 제출해주세요.' : '아직 접수된 것이 아닙니다. 동네와 연락처를 적은 뒤 직접 제출해주세요.';
    close();
    field.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => field.focus({ preventScroll: true }), 600);
  }
})();

/* The floating buttons step aside while the quote form's submit button is on screen. */
(() => {
  'use strict';
  const submit = document.getElementById('next-step');
  if (!submit || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(entries => document.body.classList.toggle('at-submit', entries[0].isIntersecting), { rootMargin: '0px 0px -10px 0px' }).observe(submit);
})();
