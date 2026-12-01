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
const NAV = '<a href="/#products">도어락</a><a href="/#reviews">설치 사례</a><a href="/#business">업체 상담</a><a href="/#quote">견적 문의</a><a href="/#contact">매장 안내</a>';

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
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="product"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="전남열쇠">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${cover}">
  ${data.map(ld).join('\n  ')}
  <meta name="theme-color" content="#fdfdfc">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css">
  <link rel="stylesheet" href="/lah.css">
  <script src="/visits.js" defer></script><script src="/lah.js" defer></script>
</head>
<body class="customer-page product-page lh">
<svg class="svg-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="m7 3 3 5-3 3a16 16 0 0 0 6 6l3-3 5 3c0 3-2 4-4 4C9 20 4 15 3 7c0-2 1-4 4-4Z"/></symbol>
  <symbol id="i-camera" viewBox="0 0 24 24"><path d="m8 5 2-2h4l2 2h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4Z"/><circle cx="12" cy="13" r="4"/></symbol>
</defs></svg>
<a href="#main" class="skip-link">본문 바로가기</a>
<header class="lh-header">
  <a class="lh-brand" href="/" aria-label="전남열쇠 홈"><strong>전남열쇠</strong><span>광주·전남<br>도어락 판매·설치</span></a>
  <nav class="lh-nav" aria-label="주 메뉴">${NAV}</nav>
  <div class="lh-header-actions"><a class="lh-header-tel" href="tel:${TEL}">${SHOP_PHONE}</a><a class="lh-btn" href="${quote}">견적 문의</a></div>
  <button type="button" class="lh-burger" aria-expanded="false" aria-controls="lh-menu" aria-label="메뉴 열기"><i></i><i></i></button>
</header>
<div class="lh-menu" id="lh-menu"><nav aria-label="모바일 주 메뉴">${NAV}</nav><a class="lh-btn" href="tel:${TEL}">전화 상담 ${SHOP_PHONE}</a></div>
<main id="main" class="lh-product">
  <nav class="lh-crumbs product-crumbs" aria-label="현재 위치"><a href="/">전남열쇠</a><span aria-hidden="true">/</span><a href="/#products">도어락</a><span aria-hidden="true">/</span><span>${e(product.brand)}</span></nav>
  <div class="lh-product-top product-top">
    <div class="lh-product-media product-photos">${images.length ? images.map((image, index) => `<figure${index ? '' : ' class="is-main"'}><img src="/${e(image.src)}" width="${image.width || 900}" height="${image.height || 900}" alt="${e(image.alt || product.name)}"${index ? ' loading="lazy"' : ' fetchpriority="high"'}>${!index && clip ? `<video class="lh-clip" muted playsinline loop preload="none" data-src="/${clip}" aria-label="${e(product.name)} 제품 영상 (소리 없음)"></video>` : ''}${image.caption ? `<figcaption>${e(image.caption)}</figcaption>` : ''}</figure>`).join('') : ''}${clip ? '<p class="lh-clip-note">영상은 제품 사진으로 만든 연출 컷입니다. 색상·구성품은 실제와 다를 수 있습니다.</p>' : ''}</div>
    <div class="lh-product-info product-summary">
      <p class="lh-product-kind product-kind">${e(product.brand)} · ${e(product.type)}</p>
      <h1>${e(product.name)}</h1>
      <p class="lh-product-model">모델명 ${e(product.model)}</p>
      <p class="lh-product-tagline product-tagline">${e(product.tagline)}</p>
      <p class="lh-product-text product-description">${e(product.description)}</p>
      ${product.tags?.length ? `<ul class="lh-product-tags product-tags">${product.tags.map(tag => `<li>${e(tag)}</li>`).join('')}</ul>` : ''}
      <div class="lh-product-actions product-actions"><a href="${quote}" class="lh-btn">이 모델로 견적 받기</a><a href="tel:${TEL}" class="lh-btn is-line">전화 상담 ${SHOP_PHONE}</a></div>
      <section class="lh-product-block" aria-labelledby="features-title"><h2 id="features-title">주요 기능</h2><dl class="lh-product-features product-features">${product.features.map(feature => `<div><dt>${e(feature.title)}</dt><dd>${e(feature.text)}</dd></div>`).join('')}</dl></section>
      <section class="lh-product-block" aria-labelledby="fit-title"><h2 id="fit-title">설치 조건</h2>${fit ? `<p class="lh-product-fit">${e(fit)}</p>` : ''}${product.installation ? `<p>${e(product.installation)}</p>` : ''}<p>이 모델이 우리 집 문에 맞는지는 문 사진을 보고 확인해 드립니다.</p></section>
      <section class="lh-product-block product-price" aria-labelledby="price-title"><h2 id="price-title">가격 안내</h2><p>${e(priceAnswer({ ...product, fingerprint: /지문/.test([product.type, ...(product.tags || [])].join(' ')) }))}</p></section>
      <p class="lh-product-area product-area">광주 북구·광산구·서구·남구·동구에서 설치합니다. 담양·장성 등 인근 전남 지역은 전화로 일정을 확인해 드립니다.</p>
    </div>
  </div>
  <section class="lh-product-wide product-block" aria-labelledby="specs-title"><div class="lh-row-head"><h2 id="specs-title">제품 정보</h2></div><table class="lh-product-specs product-specs"><tbody>${product.specs.map(([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`).join('')}</tbody></table>
    <p class="lh-product-source product-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">${e(product.sourceLabel || '제품 정보')}</a>${product.verifiedAt ? ` (${e(product.verifiedAt)} 확인)` : ''}. 사진의 색상과 구성품은 실제와 다를 수 있습니다.</p></section>
  ${siblings.length ? `<section class="lh-product-wide product-block" aria-labelledby="siblings-title"><div class="lh-row-head"><h2 id="siblings-title">${e(product.brand)}의 다른 모델</h2></div><ul class="lh-product-links product-links">${siblings.map(link).join('')}</ul></section>` : ''}
  ${sameKind.length ? `<section class="lh-product-wide product-block" aria-labelledby="kind-title"><div class="lh-row-head"><h2 id="kind-title">같은 종류의 다른 브랜드</h2></div><ul class="lh-product-links product-links">${sameKind.map(link).join('')}</ul></section>` : ''}
  <p class="lh-product-back product-back"><a href="/#products">전체 ${products.length}개 도어락 보기</a></p>
</main>
<footer class="lh-footer">
  <div class="lh-footer-grid">
    <div><h2>매장 안내</h2><p>광주 북구 첨단연신로 284, 18층 1814호</p><p>전화 상담 24시간 · 연중무휴 · 방문 전 전화로 시간을 정해 주세요.</p><a class="lh-footer-tel" href="tel:${TEL}">${SHOP_PHONE}</a></div>
    <div><h2>둘러보기</h2><ul><li><a href="/#products">도어락</a></li><li><a href="/#reviews">설치 사례</a></li><li><a href="/#business">업체 상담</a></li><li><a href="/#quote">견적 문의</a></li></ul></div>
    <div><h2>안내</h2><ul><li><a href="/privacy.html">개인정보 처리 안내</a></li></ul></div>
  </div>
  <div class="lh-footer-base"><span>© 2026 JEONNAM LOCK · 전남열쇠</span><span>긴급 문의는 전화로 연락해주세요.</span></div>
</footer>
<div class="lh-bar"><a class="is-call" href="tel:${TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg>긴급 개문 전화</a><a href="${quote}"><svg aria-hidden="true"><use href="#i-camera"/></svg>이 모델 견적</a></div>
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

// Crawlable list of every model for the homepage, grouped by brand.
export function renderModelIndex(products) {
  const brands = [...new Map(products.map(product => [product.brandKey, product.brand])).entries()];
  return `<details class="model-index"><summary>전체 ${products.length}개 모델 목록</summary>${brands.map(([key, brand]) => `<div><h4>${e(brand)}</h4><ul>${products.filter(product => product.brandKey === key).map(product => `<li><a href="${productPath(product)}">${e(product.name)}</a></li>`).join('')}</ul></div>`).join('')}</details>`;
}
