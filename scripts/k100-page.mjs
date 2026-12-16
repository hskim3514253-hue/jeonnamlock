// Campaign page for the Aqara K100 (/k100). The flyer QR code for new-apartment elevators points here.
// The price is the owner's own (set 2026-12-16): 420,000 KRW with installation, VAT not included.
// The owner wants this page kept apart from the homepage: it links nowhere into the site, is not indexed,
// and takes the inquiry with its own form (dist/k100.js), which posts to the same /api/quotes intake
// so the owner gets the usual alert.
// Price comparisons are VAT-inclusive on both sides, because store prices include VAT.
// Product facts follow the manufacturer page (catalogue.aqara.kr/products/doorlock-k100).
import { SHOP_PHONE } from '../src/prices.mjs';

const ORIGIN = 'https://jeonnamlock.com';
export const K100_PATH = '/k100';
export const K100_OFFER = {
  price: 420000,
  vatRate: 0.1,
  // Checked 2026-12-16 on the Aqara Life official store: "아카라 스마트 도어락 K100 안심 패키지" (lock + installation).
  compare: {
    price: 643400,
    label: '아카라 공식 스토어',
    detail: 'K100 안심 패키지 (제품 + 설치)',
    checked: '2026-12-16',
    url: 'https://aqaralife.shop/product/%EC%95%84%EC%B9%B4%EB%9D%BC-%EC%8A%A4%EB%A7%88%ED%8A%B8-%EB%8F%84%EC%96%B4%EB%9D%BD-k100/212/'
  }
};
const TEL = SHOP_PHONE.replace(/\D/g, '');
const won = amount => `${amount.toLocaleString('ko-KR')}원`;
const e = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ld = object => `<script type="application/ld+json">${JSON.stringify(object).replace(/</g, '\\u003c')}</script>`;
const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';

// Parts of the lock, top to bottom, as they sit in dist/k100-anatomy.webp (a crop of the official product photo).
const PARTS = [
  ['keypad', '숫자 키패드', '비밀번호 6~10자리. 앞뒤로 아무 숫자나 더 누르는 가상 비밀번호를 쓸 수 있어 옆에서 봐도 안심입니다.'],
  ['card', '카드 태그 자리', '함께 들어 있는 카드키 2개와 붙이는 태그키 2개를 여기에 대면 열립니다. 최대 50개까지 등록합니다.'],
  ['finger', '손잡이 지문 센서', '손잡이를 잡는 손가락을 그대로 인식합니다. 0.5초 안에 반응하고, 지문은 최대 50개까지 등록합니다.'],
  ['handle', '밀고 당기는 손잡이', '인식되면 손잡이를 그대로 밀거나 당겨 문을 엽니다. 짐을 들고 있어도 한 번에 들어갑니다.']
];
const WAYS = [
  ['지문', '손잡이를 잡으면서 바로'],
  ['비밀번호', '가상 비밀번호 · 임시 비밀번호'],
  ['카드 태그', '카드키 2개 · 태그키 2개 포함'],
  ['Apple 홈키', 'iPhone · Apple Watch를 대서'],
  ['휴대폰 블루투스', '아카라 홈 앱으로'],
  ['원격 열기', '허브와 Wi-Fi를 연결하면']
];

export function renderK100Page(product) {
  const price = won(K100_OFFER.price);
  const withVatAmount = Math.round(K100_OFFER.price * (1 + K100_OFFER.vatRate));
  const withVat = won(withVatAmount);
  const compare = K100_OFFER.compare;
  const saving = won(compare.price - withVatAmount);
  const ratio = Math.round(withVatAmount / compare.price * 100);
  const url = ORIGIN + K100_PATH;
  const title = `아카라 K100 설치 ${price} (부가세 별도) | 광주 전남열쇠`;
  const summary = `아카라 K100 지문 푸시풀 도어락, 설치비 포함 ${price}(부가세 별도, 부가세 포함 ${withVat}). 광주·전남 입주 세대 현관문 사진으로 설치 가능 여부를 먼저 확인합니다. 전화 ${SHOP_PHONE}`;
  const image = (product.images || [])[0];
  const faq = [
    ['부가세 포함하면 얼마인가요?', `${price}에 부가세 10%가 더해져 ${withVat}입니다. 설치비가 포함된 금액입니다.`],
    ['공식 스토어보다 왜 저렴한가요?', `광주 첨단의 전남열쇠가 제품을 들여와 직접 설치하기 때문입니다. 비교한 가격은 ${compare.label}의 ${compare.detail} 판매가 ${won(compare.price)}이며 ${compare.checked}에 확인했습니다. 판매처 가격은 바뀔 수 있습니다.`],
    ['우리 집 문에 달 수 있나요?', `제조사 설치 기준은 두께 40~50 mm 방화문입니다. ${product.installation}`],
    ['금액이 달라질 수도 있나요?', '문 상태와 현장 조건에 따라 추가 작업이 필요할 수 있습니다. 문 사진을 확인한 뒤 최종 금액을 먼저 알려 드리고, 동의하신 뒤에 설치합니다.'],
    ['월패드와 연동되나요?', '단지마다 월패드 기종이 달라 현장 확인이 필요합니다. 상담할 때 단지 이름을 알려 주세요.'],
    ['어디까지 설치하러 오나요?', '광주 북구·광산구·서구·남구·동구에서 설치합니다. 담양·장성 등 인근 전남 지역은 전화로 일정을 확인해 드립니다.']
  ];
  const data = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  return `<!doctype html>
<html lang="ko" data-type="service" data-radius="soft" data-buttons="tonal">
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
  <link rel="stylesheet" href="/system.css"><link rel="stylesheet" href="/layout.css">
  <link rel="stylesheet" href="/lah.css"><link rel="stylesheet" href="/k100.css">
  <script src="/visits.js" defer></script><script src="/k100.js" defer></script>
</head>
<body class="customer-page lh k100-page">
<header class="k100-bar">
  <div class="wrap k100-bar__in">
    <a class="nav__logo" href="#top" aria-label="전남열쇠"><span class="mark" data-mark="dots" aria-hidden="true"></span>전남열쇠</a>
    <a class="k100-bar__tel" href="tel:${TEL}">${SHOP_PHONE}</a>
  </div>
</header>
<main id="top">
  <section class="k100-hero" aria-labelledby="hero-title">
    <div class="wrap k100-hero__grid">
      <div class="k100-hero__text">
        <h1 id="hero-title">손잡이를 잡으면<br>문이 열립니다</h1>
        <p class="k100-lead">아카라 K100 지문 푸시풀 도어락을 광주·전남 입주 세대에 설치비 포함 가격으로 달아 드립니다.</p>
        <div class="k100-price">
          <p class="k100-price__was">${e(compare.label)} <s>${won(compare.price)}</s></p>
          <p class="k100-price__now"><strong>${price}</strong> <span>+ 부가세</span></p>
          <p class="k100-price__note">설치비 포함 · 부가세 포함 ${withVat} · 공식 스토어보다 <b>${saving}</b> 저렴</p>
        </div>
        <div class="k100-actions"><a href="#apply" class="btn btn--primary">설치 상담 신청${ARROW}</a><a href="tel:${TEL}" class="btn btn--secondary">전화 ${SHOP_PHONE}</a></div>
      </div>
      ${image ? `<div class="k100-hero__media"><img src="/${e(image.src)}" width="${image.width || 1000}" height="${image.height || 1000}" alt="${e(image.alt || product.name)}" fetchpriority="high"></div>` : ''}
    </div>
  </section>

  <section class="k100-section k100-compare" aria-labelledby="compare-title">
    <div class="wrap k100-split">
      <div>
        <h2 id="compare-title">같은 K100을<br>${saving} 덜 내고 답니다</h2>
        <p class="k100-lead">양쪽 모두 제품과 설치를 합친 금액이고, 부가세를 포함해 비교했습니다.</p>
      </div>
      <div class="k100-bars" role="img" aria-label="${e(compare.label)} ${won(compare.price)}, 전남열쇠 ${withVat}">
        <div class="k100-bars__row"><p><span>${e(compare.label)}</span><span>${won(compare.price)}</span></p><div class="k100-bars__track"><i class="k100-bars__fill"></i></div></div>
        <div class="k100-bars__row k100-bars__row--now"><p><span>전남열쇠</span><span>${withVat}</span></p><div class="k100-bars__track"><i class="k100-bars__fill" data-ratio="${ratio}"></i></div></div>
        <p class="k100-source">비교 가격: <a href="${e(compare.url)}" target="_blank" rel="noopener noreferrer nofollow">${e(compare.label)}</a> ${e(compare.detail)} 판매가, ${e(compare.checked)} 확인. 판매처 가격은 바뀔 수 있습니다.</p>
      </div>
    </div>
  </section>

  <section class="k100-section" aria-labelledby="parts-title">
    <div class="wrap">
      <h2 id="parts-title">문 앞에서 쓰는 곳은 네 군데</h2>
      <div class="k100-parts">
        <figure class="k100-parts__figure">
          <img src="/k100-anatomy.webp" width="360" height="840" alt="아카라 K100 정면. 위에서부터 키패드, 카드 태그 자리, 지문 센서, 손잡이" loading="lazy">
          ${PARTS.map(([key], index) => `<span class="k100-pin k100-pin--${key}" aria-hidden="true">${index + 1}</span>`).join('')}
        </figure>
        <ol class="k100-parts__list">${PARTS.map(([, name, text]) => `<li><h3>${e(name)}</h3><p>${e(text)}</p></li>`).join('')}</ol>
      </div>
    </div>
  </section>

  <section class="k100-section k100-ways" aria-labelledby="ways-title">
    <div class="wrap">
      <h2 id="ways-title">여는 방법은 여섯 가지</h2>
      <p class="k100-lead">가족마다 편한 방법으로 엽니다. 아이는 카드, 부모님은 비밀번호, 나는 지문처럼요.</p>
      <dl class="k100-ways__list">${WAYS.map(([name, text]) => `<div><dt>${e(name)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>
      <ul class="k100-facts">
        <li><b>배터리</b>AA 8개로 약 18개월 (하루 10회 기준)</li>
        <li><b>스마트홈</b>아카라 홈 · Apple 홈 · 구글 홈 · SmartThings</li>
        <li><b>고온 감지</b>62°C 안팎에서 감지</li>
      </ul>
    </div>
  </section>

  <section class="k100-section" aria-labelledby="steps-title">
    <div class="wrap k100-split">
      <h2 id="steps-title">신청부터 설치까지</h2>
      <ol class="k100-steps">
        <li><h3>상담 신청</h3><p>아래 신청서에 동네와 연락처를 남겨 주세요. 현관문 사진을 함께 올리시면 더 빨리 확인합니다.</p></li>
        <li><h3>사진 확인과 날짜 약속</h3><p>문 종류와 지금 달린 도어락을 보고 설치 가능 여부와 금액을 전화로 알려 드립니다.</p></li>
        <li><h3>방문 설치</h3><p>약속한 날 전남열쇠가 직접 찾아가 설치합니다.</p></li>
      </ol>
    </div>
  </section>

  <section class="k100-section k100-apply" id="apply" aria-labelledby="apply-title">
    <div class="wrap k100-split">
      <div>
        <h2 id="apply-title">설치 상담 신청</h2>
        <p class="k100-lead">동네와 연락처만 남기시면 전화로 연락드립니다.</p>
        <p class="k100-apply__price">${price}<span>+ 부가세 · 설치비 포함</span></p>
      </div>
      <div>
        <form id="k100-form" class="k100-form" novalidate>
          <div class="field"><label for="k100-district">설치할 동네 · 단지 <span class="required">*</span></label><input id="k100-district" name="district" maxlength="80" placeholder="예: 첨단 그랑포레" required></div>
          <div class="field"><label for="k100-phone">연락처 <span class="required">*</span></label><input id="k100-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="15" placeholder="010-0000-0000" required></div>
          <div class="field"><label for="k100-photo">현관문 사진 <span class="optional">선택</span></label><input id="k100-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp"></div>
          <div class="field"><label for="k100-note">남길 말 <span class="optional">선택</span></label><textarea id="k100-note" name="note" rows="2" maxlength="300" placeholder="희망 설치 시기, 궁금한 점"></textarea></div>
          <div class="honeypot" aria-hidden="true"><label for="k100-website">홈페이지</label><input id="k100-website" name="website" tabindex="-1" autocomplete="off"></div>
          <label class="consent-label"><input id="k100-consent" name="consent" type="checkbox" required><span>견적 상담을 위한 개인정보 수집·이용에 동의합니다. <strong>(필수)</strong></span></label>
          <details class="privacy-details"><summary>수집·이용 안내 보기</summary><p>필수 항목: 상담 목적, 설치할 동네, 연락처.<br>선택 항목: 문의 내용, 문 사진.<br>이용 목적: 견적 안내, 고객 상담 및 설치 일정 조율.<br>보유 기간: 상담 완료 또는 삭제 요청 시까지. 상담 완료 처리 시 개인정보와 사진을 삭제합니다.<br>동의를 거부할 수 있으며, 이 경우 온라인 문의 접수가 제한됩니다. 전화 상담은 이용할 수 있습니다.</p><a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리 안내 자세히 보기</a></details>
          <p id="k100-status" class="upload-progress" role="status" aria-live="polite"></p><p id="k100-error" class="form-error" role="alert"></p>
          <button type="submit" class="btn btn--primary" id="k100-submit">상담 신청하기</button>
          <p class="k100-form__foot">문의만 남기는 단계입니다. 설치 예약이나 결제가 진행되지 않습니다.</p>
        </form>
        <div id="k100-done" class="k100-done" hidden><h3>신청이 접수되었어요</h3><p id="k100-receipt"></p><p>확인하는 대로 전화드릴게요. 급하시면 ${SHOP_PHONE}으로 전화 주세요.</p></div>
      </div>
    </div>
  </section>

  <section class="k100-section" id="specs" aria-labelledby="specs-title">
    <div class="wrap k100-split">
      <h2 id="specs-title">제품 정보</h2>
      <div>
        <table class="k100-specs"><tbody>${product.specs.map(([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`).join('')}<tr><th scope="row">구성품</th><td>본체, AA 배터리 8개, 카드키 2개, 부착형 태그키 2개, 설치 부품</td></tr></tbody></table>
        <p class="k100-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">아카라 제품 정보</a>. 사진은 아카라 공식 제품 사진이며 색상과 구성품은 실제와 다를 수 있습니다.</p>
      </div>
    </div>
  </section>

  <section class="k100-section" id="faq" aria-labelledby="faq-title">
    <div class="wrap k100-split">
      <h2 id="faq-title">자주 묻는 질문</h2>
      <div class="faq">${faq.map(([q, a]) => `<div class="faq__item"><h3>${e(q)}</h3><p>${e(a)}</p></div>`).join('')}</div>
    </div>
  </section>
</main>
<footer class="k100-foot">
  <div class="wrap k100-foot__in">
    <div><p class="k100-foot__name">전남열쇠</p><p>광주 북구 첨단연신로 284, 18층 1814호</p><p>전화 상담 24시간 · 연중무휴</p></div>
    <div class="k100-foot__right"><a class="k100-foot__tel" href="tel:${TEL}">${SHOP_PHONE}</a><a href="/privacy.html">개인정보 처리 안내</a></div>
  </div>
</footer>
<nav class="k100-dock" aria-label="빠른 연결"><a class="btn btn--secondary" href="tel:${TEL}">전화 상담</a><a class="btn btn--primary" href="#apply">설치 상담 신청</a></nav>
</body>
</html>
`;
}
