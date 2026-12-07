// One indexable page per catalog product (/products/<id>), plus the sitemap that lists them.
// Pages are built from the catalog when the server starts, so they never drift from it.
import { existsSync } from 'node:fs';
import { priceAnswer, SHOP_PHONE } from '../src/prices.mjs';
import { fitLabel } from '../dist/catalog-tools.js';

const ORIGIN = 'https://jeonnamlock.com';
const TEL = SHOP_PHONE.replace(/\D/g, '');
const e = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ld = object => `<script type="application/ld+json">${JSON.stringify(object).replace(/</g, '\\u003c')}</script>`;

export const productPath = product => `/products/${product.id}`;
// A short silent product clip, used only when the file has actually been made (dist/clip-<id>.mp4).
export const productClip = product => existsSync(new URL(`../dist/clip-${product.id}.mp4`, import.meta.url)) ? `clip-${product.id}.mp4` : '';
const NAV = [['/#products', '도어락'], ['/#reviews', '설치 사례'], ['/#faq', '질문'], ['/#business', '업체 상담'], ['/#contact', '매장 안내']]
  .map(([href, word]) => `<div class="nav__item"><a class="nav__link" href="${href}">${word}</a></div>`).join('');
const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';

export function renderProductPage(product, products) {
  const url = ORIGIN + productPath(product);
  const title = `${product.name} 설치 · 가격문의 | 광주 전남열쇠`;
  const summary = `${product.name}(${product.type}) 광주·전남 설치 상담. ${product.tagline} 가격은 전화 ${SHOP_PHONE} 또는 가격문의로 안내합니다.`;
  const images = product.images || [], clip = productClip(product), fit = fitLabel(product), quote = `/?product=${product.id}#quote`;
  const cover = images[0] ? `${ORIGIN}/${images[0].src}` : `${ORIGIN}/og-image.jpg`;
  const siblings = products.filter(other => other.brandKey === product.brandKey && other.id !== product.id);
  const sameKind = products.filter(other => other.category === product.category && other.brandKey !== product.brandKey).slice(0, 6);
  const link = other => `<li><a href="${productPath(other)}">${e(other.name)}<span>${e(other.type)}</span></a></li>`;
  const data = [
    { '@context': 'https://schema.org', '@type': 'Product', '@id': url + '#product', name: product.name, description: product.description, category: product.type,
      brand: { '@type': 'Brand', name: product.brand }, model: product.model, url, ...(images.length ? { image: images.map(image => `${ORIGIN}/${image.src}`) } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '전남열쇠', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: '도어락 제품', item: ORIGIN + '/#products' },
      { '@type': 'ListItem', position: 3, name: product.name, item: url }] }
  ];
  const first = images[0];
  const picture = first
    ? `<div class="hero__media span-6 start-7"><img src="/${e(first.src)}" width="${first.width || 900}" height="${first.height || 900}" alt="${e(first.alt || product.name)}" fetchpriority="high">${clip ? `<video class="lh-clip" muted playsinline loop preload="none" data-src="/${clip}" aria-label="${e(product.name)} 제품 영상 (소리 없음)"></video>` : ''}</div>`
    : '';
  const shots = images.slice(1, 5);
  return `<!doctype html>
<html lang="ko" data-type="service" data-radius="soft" data-buttons="tonal" data-motion>
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(title)}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="product"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="전남열쇠">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${cover}">
  ${data.map(ld).join('\n  ')}
  <meta name="theme-color" content="#fdfdfc">
  <meta name="site-kind" content="other"><meta name="page-type" content="service">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css">
  <link rel="stylesheet" href="/system.css"><link rel="stylesheet" href="/motion.css"><link rel="stylesheet" href="/layout.css">
  <link rel="stylesheet" href="/lah.css">
  <script src="/ts-enter.js"></script>
  <script src="/visits.js" defer></script><script src="/lah.js" defer></script>
</head>
<body class="customer-page product-page lh">
<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">본문 바로가기</a>
    <a class="nav__logo" href="/" aria-label="전남열쇠 홈"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a>
    <nav class="nav__links" aria-label="주 메뉴">${NAV}</nav>
    <div class="nav__actions"><a class="nav__link" href="tel:${TEL}">${SHOP_PHONE}</a><a class="btn btn--primary" href="${quote}">이 모델로 견적 받기</a></div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="메뉴"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
  </div>
</header>
<main id="top" class="lh-product">
  <section class="hero hero--split" data-enter aria-label="${e(product.name)}">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text${first ? ' span-5' : ' span-8'}">
        <nav class="lh-crumbs product-crumbs" aria-label="현재 위치"><a href="/">전남열쇠</a><span aria-hidden="true">/</span><a href="/#products">도어락</a><span aria-hidden="true">/</span><span>${e(product.brand)} · ${e(product.type)}</span></nav>
        <h1>${e(product.name)}</h1>
        <p class="hero__lead product-tagline">${e(product.tagline)} <span class="muted">모델명 ${e(product.model)}</span></p>
        <div class="btn-row product-actions"><a href="${quote}" class="btn btn--primary">이 모델로 견적 받기${ARROW}</a><a href="tel:${TEL}" class="btn btn--secondary">전화 상담 ${SHOP_PHONE}</a></div>
      </div>
      ${picture}
    </div></div>
  </section>
  <section class="section" id="features" aria-labelledby="features-title">
    <div class="wrap">
      <div class="section-head"><h2 id="features-title">주요 기능과 설치 조건</h2><p class="product-description">${e(product.description)}</p></div>
      <div class="grid grid--top">
        <ul class="rows span-6 product-features">${product.features.map(feature => `<li><span class="rows__name">${e(feature.title)}</span><p>${e(feature.text)}</p></li>`).join('')}</ul>
        <div class="span-5 start-8 lh-product-facts">
          ${product.tags?.length ? `<ul class="lh-product-tags product-tags">${product.tags.map(tag => `<li class="pill">${e(tag)}</li>`).join('')}</ul>` : ''}
          <div><h3>설치 조건</h3>${fit ? `<p class="lh-product-fit">${e(fit)}</p>` : ''}${product.installation ? `<p>${e(product.installation)}</p>` : ''}<p>이 모델이 우리 집 문에 맞는지는 문 사진을 보고 확인해 드립니다.</p></div>
          <div class="product-price"><h3>가격 안내</h3><p>${e(priceAnswer({ ...product, fingerprint: /지문/.test([product.type, ...(product.tags || [])].join(' ')) }))}</p></div>
          <p class="product-area">광주 북구·광산구·서구·남구·동구에서 설치합니다. 담양·장성 등 인근 전남 지역은 전화로 일정을 확인해 드립니다.</p>
        </div>
      </div>
      ${shots.length ? `<div class="grid lh-shots product-photos">${shots.map(image => `<figure class="tile span-3"><div class="tile__media"><img src="/${e(image.src)}" width="${image.width || 900}" height="${image.height || 900}" alt="${e(image.alt || product.name)}" loading="lazy"></div></figure>`).join('')}</div>` : ''}
      ${clip ? '<p class="lh-note lh-clip-note">영상은 제품 사진으로 만든 연출 컷입니다. 색상·구성품은 실제와 다를 수 있습니다.</p>' : ''}
    </div>
  </section>
  <section class="section" id="specs" aria-labelledby="specs-title">
    <div class="wrap">
      <div class="section-head"><h2 id="specs-title">제품 정보</h2></div>
      <table class="lh-product-specs product-specs"><tbody>${product.specs.map(([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`).join('')}</tbody></table>
      <p class="lh-product-source product-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">${e(product.sourceLabel || '제품 정보')}</a>${product.verifiedAt ? ` (${e(product.verifiedAt)} 확인)` : ''}. 사진의 색상과 구성품은 실제와 다를 수 있습니다.</p>
    </div>
  </section>
  ${siblings.length || sameKind.length ? `<section class="section" id="more" aria-label="다른 모델"><div class="wrap">
      ${siblings.length ? `<div class="section-head"><h2 id="siblings-title">${e(product.brand)}의 다른 모델</h2></div><ul class="lh-product-links product-links">${siblings.map(link).join('')}</ul>` : ''}
      ${sameKind.length ? `<div class="section-head"><h2 id="kind-title">같은 종류의 다른 브랜드</h2></div><ul class="lh-product-links product-links">${sameKind.map(link).join('')}</ul>` : ''}
      <p class="lh-product-back product-back"><a href="/#products">전체 ${products.length}개 도어락 보기</a></p>
    </div></section>` : ''}
</main>
<footer class="footer closing ground-brand" id="contact" aria-labelledby="close-title">
  <div class="wrap">
    <div class="closing__cta close--word">
      <div class="section-head--split"><div><h2 id="close-title">문 사진으로 설치 조건을 확인합니다</h2><p class="t-lead">전화 상담 24시간 · ${SHOP_PHONE}</p></div><a class="btn btn--primary" href="${quote}">이 모델로 견적 받기${ARROW}</a></div>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4"><a class="nav__logo" href="/"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a><p class="footer__lede">광주에서 도어락을 골라 드리고 직접 설치합니다.</p></div>
        <div class="span-4 footer__col"><h3>매장 안내</h3><ul><li>광주 북구 첨단연신로 284, 18층 1814호</li><li>전화 상담 24시간 · 연중무휴</li><li>방문 전 전화로 시간을 정해 주세요.</li><li><a class="lh-tel" href="tel:${TEL}">${SHOP_PHONE}</a></li></ul></div>
        <div class="span-2 footer__col"><h3>둘러보기</h3><ul><li><a href="/#products">도어락</a></li><li><a href="/#reviews">설치 사례</a></li><li><a href="/#business">업체 상담</a></li><li><a href="/#quote">견적 문의</a></li></ul></div>
        <div class="span-2 footer__col"><h3>안내</h3><ul><li><a href="/privacy.html">개인정보 처리 안내</a></li></ul></div>
      </div>
      <div class="footer__legal"><span>© 2026 JEONNAM LOCK · 전남열쇠</span><span>긴급 문의는 전화로 연락해주세요.</span></div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="빠른 연결"><a class="btn btn--secondary" href="tel:${TEL}">긴급 개문 전화</a><a class="btn btn--primary" href="${quote}">이 모델 견적</a></nav>
<script type="module" src="/system.js"></script>
<script type="module" src="/motion.js"></script>
</body>
</html>
`;
}

export function productPages(products) {
  return new Map(products.map(product => [productPath(product), renderProductPage(product, products)]));
}

export function renderSitemap(products, lastmod) {
  const entry = location => `  <url>\n    <loc>${location}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[ORIGIN + '/', ...products.map(product => ORIGIN + productPath(product))].map(entry).join('\n')}\n</urlset>\n`;
}

// Crawlable list of every model for the homepage, grouped by brand. Each link also carries the model's name
// (data-catalog-name), which the quote form reads to know which models can be chosen.
export function renderModelIndex(products) {
  const brands = [...new Map(products.map(product => [product.brandKey, product.brand])).entries()];
  return `<details class="model-index"><summary>전체 ${products.length}개 모델 목록</summary>${brands.map(([key, brand]) => `<div><h3>${e(brand)}</h3><ul>${products.filter(product => product.brandKey === key).map(product => `<li><a href="${productPath(product)}" data-catalog-name="${e(product.name)}">${e(product.name)}</a></li>`).join('')}</ul></div>`).join('')}</details>`;
}
