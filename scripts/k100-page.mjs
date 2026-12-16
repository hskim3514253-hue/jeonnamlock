// Campaign page for the Aqara K100 (/k100). The flyer QR code for new-apartment elevators points here.
// The price is the owner's own (set 2026-12-16): 420,000 KRW with installation, VAT not included.
// Product facts come from the catalog entry. The owner wants this page kept apart from the homepage:
// it links nowhere into the site, is not indexed, and takes the inquiry with its own form (dist/k100.js),
// which posts to the same /api/quotes intake so the owner gets the usual alert.
import { SHOP_PHONE } from '../src/prices.mjs';

const ORIGIN = 'https://jeonnamlock.com';
export const K100_PATH = '/k100';
export const K100_OFFER = { price: 420000, vatRate: 0.1 };
const TEL = SHOP_PHONE.replace(/\D/g, '');
const won = amount => `${amount.toLocaleString('ko-KR')}원`;
const e = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ld = object => `<script type="application/ld+json">${JSON.stringify(object).replace(/</g, '\\u003c')}</script>`;
const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';

export function renderK100Page(product) {
  const price = won(K100_OFFER.price);
  const withVat = won(Math.round(K100_OFFER.price * (1 + K100_OFFER.vatRate)));
  const url = ORIGIN + K100_PATH;
  const quote = '#apply';
  const title = `아카라 K100 설치 ${price} (부가세 별도) | 광주 전남열쇠`;
  const summary = `아카라 K100 지문 푸시풀 도어락, 설치비 포함 ${price}(부가세 별도). 광주·전남 입주 세대 현관문 사진으로 설치 가능 여부를 먼저 확인합니다. 전화 ${SHOP_PHONE}`;
  const image = (product.images || [])[0];
  const faq = [
    ['부가세 별도는 얼마인가요?', `표시 금액 ${price}에 부가세 10%가 더해져 ${withVat}입니다.`],
    ['우리 집 문에 달 수 있나요?', `${product.installation} 제조사 설치 기준은 두께 40~50 mm 방화문입니다.`],
    ['금액이 달라질 수도 있나요?', '문 상태와 현장 조건에 따라 추가 작업이 필요할 수 있습니다. 문 사진을 확인한 뒤 최종 금액을 먼저 알려 드리고, 동의하신 뒤에 설치합니다.'],
    ['어디까지 설치하러 오나요?', '광주 북구·광산구·서구·남구·동구에서 설치합니다. 담양·장성 등 인근 전남 지역은 전화로 일정을 확인해 드립니다.']
  ];
  const data = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  return `<!doctype html>
<html lang="ko" data-type="service" data-radius="soft" data-buttons="tonal" data-motion>
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(title)}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="noindex,follow">
  <meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="전남열쇠">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${image ? `${ORIGIN}/${e(image.src)}` : `${ORIGIN}/og-image.jpg`}">
  ${data.map(ld).join('\n  ')}
  <meta name="theme-color" content="#fdfdfc">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css">
  <link rel="stylesheet" href="/system.css"><link rel="stylesheet" href="/motion.css"><link rel="stylesheet" href="/layout.css">
  <link rel="stylesheet" href="/lah.css"><link rel="stylesheet" href="/k100.css">
  <script src="/k100.js" defer></script>
  <script src="/ts-enter.js"></script>
  <script src="/visits.js" defer></script><script src="/lah.js" defer></script>
</head>
<body class="customer-page product-page lh k100-page">
<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">본문 바로가기</a>
    <a class="nav__logo" href="#top" aria-label="전남열쇠"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a>
    <div class="nav__actions"><a class="nav__link" href="tel:${TEL}">${SHOP_PHONE}</a><a class="btn btn--primary" href="${quote}">설치 상담 신청</a></div>
  </div>
</header>
<main id="top" class="lh-product">
  <section class="hero hero--split" data-enter aria-label="아카라 K100 설치 안내">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text${image ? ' span-5' : ' span-8'}">
        <p class="t-label">광주·전남 입주 세대 안내</p>
        <h1>아카라 K100<br>설치까지 ${price}</h1>
        <p class="hero__lead">설치비 포함 · <strong>부가세 별도</strong>. 현관문 사진 한 장으로 우리 집 문에 맞는지 먼저 확인해 드립니다.</p>
        <div class="btn-row product-actions"><a href="${quote}" class="btn btn--primary">설치 상담 신청${ARROW}</a><a href="tel:${TEL}" class="btn btn--secondary">전화 ${SHOP_PHONE}</a></div>
      </div>
      ${image ? `<div class="hero__media span-6 start-7"><img src="/${e(image.src)}" width="${image.width || 900}" height="${image.height || 900}" alt="${e(image.alt || product.name)}" fetchpriority="high"></div>` : ''}
    </div></div>
  </section>
  <section class="section" id="offer" aria-labelledby="offer-title">
    <div class="wrap grid grid--top">
      <div class="span-5">
        <div class="card card--plan is-featured k100-offer">
          <h3 id="offer-title">아카라 K100 (${e(product.model)})</h3>
          <p class="price"><span class="t-stat">${price}</span></p>
          <p class="k100-offer__note">설치비 포함 · 부가세 별도 (부가세 포함 ${withVat})</p>
          <ul class="k100-offer__list"><li>지문 푸시풀 도어락 본체</li><li>전남열쇠가 직접 방문해 설치</li><li>최종 금액은 문 사진 확인 뒤 설치 전에 먼저 안내</li></ul>
          <a class="btn btn--primary" href="${quote}">이 가격으로 상담 신청${ARROW}</a>
        </div>
      </div>
      <div class="span-6 start-7">
        <div class="section-head"><h2>신청은 이렇게 해요</h2></div>
        <ol class="rows k100-steps">
          <li><span class="rows__name">1. 상담 신청</span><p>설치할 동네와 연락처를 남겨 주세요. 현관문 사진을 함께 올리시면 더 빨리 확인합니다.</p></li>
          <li><span class="rows__name">2. 사진 확인과 날짜 약속</span><p>문 종류와 지금 달린 도어락을 보고 설치 가능 여부와 금액을 전화로 알려 드립니다.</p></li>
          <li><span class="rows__name">3. 방문 설치</span><p>약속한 날 직접 찾아가 설치합니다.</p></li>
        </ol>
      </div>
    </div>
  </section>
  <section class="section" id="features" aria-labelledby="features-title">
    <div class="wrap">
      <div class="section-head"><h2 id="features-title">K100은 이런 도어락이에요</h2><p class="product-description">${e(product.description)}</p></div>
      <ul class="rows product-features">${product.features.map(feature => `<li><span class="rows__name">${e(feature.title)}</span><p>${e(feature.text)}</p></li>`).join('')}</ul>
    </div>
  </section>
  <section class="section" id="specs" aria-labelledby="specs-title">
    <div class="wrap">
      <div class="section-head"><h2 id="specs-title">제품 정보</h2></div>
      <table class="lh-product-specs product-specs"><tbody>${product.specs.map(([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`).join('')}</tbody></table>
      <p class="lh-product-source product-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">아카라 제품 정보</a>. 사진의 색상과 구성품은 실제와 다를 수 있습니다.</p>
    </div>
  </section>
  <section class="section" id="apply" aria-labelledby="apply-title">
    <div class="wrap grid grid--top">
      <div class="span-5"><h2 id="apply-title">설치 상담 신청</h2><p class="t-lead">동네와 연락처만 남기시면 전화로 연락드립니다. 현관문 사진을 함께 올리시면 설치 가능 여부를 더 빨리 알려 드려요.</p></div>
      <form id="k100-form" class="span-6 start-7 k100-form" novalidate>
        <div class="field"><label for="k100-district">설치할 동네 · 단지 <span class="required">*</span></label><input id="k100-district" name="district" maxlength="80" placeholder="예: 첨단 그랑포레" required></div>
        <div class="field"><label for="k100-phone">연락처 <span class="required">*</span></label><input id="k100-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="15" placeholder="010-0000-0000" required></div>
        <div class="field"><label for="k100-photo">현관문 사진 <span class="optional">선택</span></label><input id="k100-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp"></div>
        <div class="field"><label for="k100-note">남길 말 <span class="optional">선택</span></label><textarea id="k100-note" name="note" rows="2" maxlength="300" placeholder="희망 설치 시기, 궁금한 점"></textarea></div>
        <div class="honeypot" aria-hidden="true"><label for="k100-website">홈페이지</label><input id="k100-website" name="website" tabindex="-1" autocomplete="off"></div>
        <label class="consent-label"><input id="k100-consent" name="consent" type="checkbox" required><span>견적 상담을 위한 개인정보 수집·이용에 동의합니다. <strong>(필수)</strong></span></label>
        <details class="privacy-details"><summary>수집·이용 안내 보기</summary><p>필수 항목: 상담 목적, 설치할 동네, 연락처.<br>선택 항목: 문의 내용, 문 사진.<br>이용 목적: 견적 안내, 고객 상담 및 설치 일정 조율.<br>보유 기간: 상담 완료 또는 삭제 요청 시까지. 상담 완료 처리 시 개인정보와 사진을 삭제합니다.<br>동의를 거부할 수 있으며, 이 경우 온라인 문의 접수가 제한됩니다. 전화 상담은 이용할 수 있습니다.</p><a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리 안내 자세히 보기</a></details>
        <p id="k100-status" class="upload-progress" role="status" aria-live="polite"></p><p id="k100-error" class="form-error" role="alert"></p>
        <button type="submit" class="btn btn--primary" id="k100-submit">상담 신청하기</button>
        <p class="form-footnote">문의만 남기는 단계입니다. 설치 예약이나 결제가 진행되지 않습니다.</p>
      </form>
      <div id="k100-done" class="span-6 start-7 card k100-done" hidden><h3>신청이 접수되었어요</h3><p id="k100-receipt"></p><p>확인하는 대로 전화드릴게요. 급하시면 ${SHOP_PHONE}으로 전화 주세요.</p></div>
    </div>
  </section>
  <section class="section" id="faq" aria-labelledby="faq-title">
    <div class="wrap grid grid--top">
      <div class="span-4"><h2 id="faq-title">자주 묻는 질문</h2></div>
      <div class="faq span-7 start-6">${faq.map(([q, a]) => `<div class="faq__item"><h3>${e(q)}</h3><p>${e(a)}</p></div>`).join('')}</div>
    </div>
  </section>
</main>
<footer class="footer closing ground-brand" id="contact" aria-labelledby="close-title">
  <div class="wrap">
    <div class="closing__cta close--word">
      <div class="section-head--split"><div><h2 id="close-title">문 사진 한 장이면 먼저 확인해 드려요</h2><p class="t-lead">전화 상담 24시간 · ${SHOP_PHONE}</p></div><a class="btn btn--primary" href="${quote}">설치 상담 신청${ARROW}</a></div>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4"><a class="nav__logo" href="#top"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a><p class="footer__lede">광주에서 도어락을 골라 드리고 직접 설치합니다.</p></div>
        <div class="span-4 footer__col"><h3>매장 안내</h3><ul><li>광주 북구 첨단연신로 284, 18층 1814호</li><li>전화 상담 24시간 · 연중무휴</li><li><a class="lh-tel" href="tel:${TEL}">${SHOP_PHONE}</a></li></ul></div>
        <div class="span-2 footer__col"><h3>안내</h3><ul><li><a href="/privacy.html">개인정보 처리 안내</a></li></ul></div>
      </div>
      <div class="footer__legal"><span>© 2026 JEONNAM LOCK · 전남열쇠</span><span>긴급 문의는 전화로 연락해주세요.</span></div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="빠른 연결"><a class="btn btn--secondary" href="tel:${TEL}">전화 상담</a><a class="btn btn--primary" href="${quote}">설치 상담 신청</a></nav>
<script type="module" src="/system.js"></script>
<script type="module" src="/motion.js"></script>
</body>
</html>
`;
}
