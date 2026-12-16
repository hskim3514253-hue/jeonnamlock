// /k100 campaign page: sends the inquiry to the same intake as the homepage form (/api/quotes),
// so it lands in the owner's inbox with the usual phone alert. One optional door photo.
(() => {
  // The comparison bar's length comes from the page (style attributes are not allowed by the site's security policy).
  for (const bar of document.querySelectorAll('.k1-bars__fill[data-ratio], .k100-bars__fill[data-ratio]')) bar.style.width = `${Math.min(100, Math.max(0, Number(bar.dataset.ratio) || 0))}%`;
  const form = document.getElementById('k100-form');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const status = $('k100-status'), error = $('k100-error'), button = $('k100-submit');
  const PHONE = /^0(?:1[016789]\d{7,8}|2\d{7,8}|[3-6]\d{8,9}|70\d{8})$/;
  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  let attempt = null, sending = false;
  const fail = (message, field) => { error.textContent = message; status.textContent = ''; if (field) field.focus(); };
  async function request(url, options) {
    const headers = { ...options.headers };
    if (options.json) headers['Content-Type'] = 'application/json';
    let response;
    try { response = await fetch(url, { method: options.method, headers, body: options.json ? JSON.stringify(options.json) : options.body, credentials: 'same-origin', signal: AbortSignal.timeout(90000) }); }
    catch { throw new Error('연결이 끊겼거나 전송 시간이 초과되었습니다.'); }
    let result; try { result = await response.json(); } catch { throw new Error('서버 응답을 확인할 수 없습니다.'); }
    if (!response.ok) throw new Error(result.error || '신청 접수에 실패했습니다.');
    return result;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    error.textContent = '';
    const district = $('k100-district').value.trim();
    const phone = $('k100-phone').value.replace(/[\s-]/g, '');
    const file = $('k100-photo').files[0] || null;
    if (!district) return fail('설치할 동네나 단지를 입력해주세요.', $('k100-district'));
    if (!PHONE.test(phone)) return fail('연락처를 다시 확인해주세요. 예: 010-1234-5678', $('k100-phone'));
    if (file && (!TYPES.includes(file.type) || file.size > 10 * 1024 * 1024)) return fail('사진은 10MB 이하의 JPG, PNG, WEBP만 올릴 수 있어요.', $('k100-photo'));
    if (!$('k100-consent').checked) return fail('개인정보 수집·이용에 동의해주세요.', $('k100-consent'));
    if (!attempt) attempt = { requestKey: crypto.randomUUID(), token: Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join(''), uploaded: false };
    const note = $('k100-note').value.trim();
    sending = true; button.disabled = true; form.setAttribute('aria-busy', 'true');
    try {
      status.textContent = '신청 내용 저장 중…';
      const saved = await request('/api/quotes', { method: 'POST', json: {
        requestKey: attempt.requestKey, uploadToken: attempt.token, district, phone,
        desiredProduct: ['[입주 단지 전단] 아카라 K100 · 440,000원 (설치비·부가세 포함)', note].filter(Boolean).join('\n'),
        inquiryType: 'home', selectedProductId: 'k100',
        website: $('k100-website').value, consent: true, consentVersion: '2026-10-27-v3'
      } });
      let result = saved;
      if (saved.status === 'draft') {
        if (file && !attempt.uploaded) {
          status.textContent = '사진 전송 중…';
          await request(`/api/quotes/${saved.id}/photos/door-0`, { method: 'PUT', body: file, headers: { 'Content-Type': file.type, 'X-Quote-Token': attempt.token } });
          attempt.uploaded = true;
        }
        status.textContent = '접수 확인 중…';
        result = await request(`/api/quotes/${saved.id}/submit`, { method: 'POST', json: { slots: file ? ['door-0'] : [] }, headers: { 'X-Quote-Token': attempt.token } });
      }
      form.hidden = true;
      $('k100-receipt').textContent = `접수번호 ${result.receipt}`;
      $('k100-done').hidden = false;
      $('k100-done').scrollIntoView({ block: 'center' });
    } catch (problem) {
      attempt.uploaded = false;
      fail(`${problem.message} 입력한 내용은 그대로 있어요. 다시 눌러 주세요.`);
    } finally { sending = false; button.disabled = false; form.removeAttribute('aria-busy'); }
  });
})();
