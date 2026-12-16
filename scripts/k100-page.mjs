// Campaign page for the Aqara K100 (/k100). The flyer QR code for new-apartment elevators points here.
// The price is the owner's own (set 2026-12-16): 420,000 KRW with installation, VAT not included.
// Product facts come from the catalog entry, so they stay the same as /products/k100.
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
  const quote = `/?product=${product.id}#quote`;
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
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="전남열쇠">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${image ? `${ORIGIN}/${e(image.src)}` : `${ORIGIN}/og-image.jpg`}">
  ${data.map(ld).join('\n  ')}
  <meta name="theme-color" content="#fdfdfc">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css">
  <link rel="stylesheet" href="/system.css"><link rel="stylesheet" href="/motion.css"><link rel="stylesheet" href="/layout.css">
  <link rel="stylesheet" href="/lah.css"><link rel="stylesheet" href="/k100.css">
  <script src="/ts-enter.js"></script>
  <script src="/visits.js" defer></script><script src="/lah.js" defer></script>
</head>
<body class="customer-page product-page lh k100-page">
<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">본문 바로가기</a>
    <a class="nav__logo" href="/" aria-label="전남열쇠 홈"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a>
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
      <p class="lh-product-source product-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">아카라 제품 정보</a>. 사진의 색상과 구성품은 실제와 다를 수 있습니다. <a href="/products/${e(product.id)}">K100 제품 페이지</a></p>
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
        <div class="span-4 stack-4"><a class="nav__logo" href="/"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a><p class="footer__lede">광주에서 도어락을 골라 드리고 직접 설치합니다.</p></div>
        <div class="span-4 footer__col"><h3>매장 안내</h3><ul><li>광주 북구 첨단연신로 284, 18층 1814호</li><li>전화 상담 24시간 · 연중무휴</li><li><a class="lh-tel" href="tel:${TEL}">${SHOP_PHONE}</a></li></ul></div>
        <div class="span-2 footer__col"><h3>둘러보기</h3><ul><li><a href="/#products">전체 도어락</a></li><li><a href="/#quote">견적 문의</a></li></ul></div>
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
