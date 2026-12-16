// Campaign page for the Aqara K100 (/k100). The flyer QR code for new-apartment elevators points here.
// The price is the owner's own (set 2026-12-16): 440,000 KRW, installation and VAT included.
// The owner wants this page kept apart from the homepage and without the shop name: it links nowhere into the site,
// is not indexed, and takes the inquiry with its own form (dist/k100.js), which posts to the same /api/quotes intake
// so the owner gets the usual alert.
// Layout follows the Korean marketplace detail-page flow (hook > pain > solution > 3 points > proof > what's included
// > checks > steps > apply > FAQ > specs) from aisyncclub/detail_page_codex_skill (MIT), including its copy rules:
// no 최저가/1위/100%/보장 claims and no invented reviews or figures.
// Store prices include VAT, so the comparison is like for like.
// Product facts follow the manufacturer page (catalogue.aqara.kr/products/doorlock-k100).
import { SHOP_PHONE } from '../src/prices.mjs';

const ORIGIN = 'https://jeonnamlock.com';
export const K100_PATH = '/k100';
export const K100_OFFER = {
  price: 440000,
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

// Parts of the lock, top to bottom, as they sit in dist/k100-anatomy.webp (a crop of the official product photo).
const PARTS = [
  ['keypad', '숫자 키패드', '앞뒤로 아무 숫자나 더 누르는 <b>가상 비밀번호</b>. 옆에서 봐도 진짜 번호를 알 수 없습니다.'],
  ['card', '카드 태그 자리', '<b>카드키 2개 + 태그키 2개</b>가 들어 있습니다. 대기만 하면 열리고, 최대 50개까지 등록합니다.'],
  ['finger', '손잡이 지문 센서', '손잡이를 잡는 손가락을 그대로 읽습니다. <b>0.5초 안에</b> 반응하고 지문은 50개까지 등록합니다.'],
  ['handle', '푸시풀 손잡이', '인식되면 <b>그대로 밀거나 당기면</b> 열립니다. 양손에 짐을 들고 있어도 됩니다.']
];
const WAYS = [
  ['지문', '손잡이 잡으면서 바로'],
  ['비밀번호', '가상 · 임시 비밀번호'],
  ['카드 태그', '카드 2 · 태그 2 포함'],
  ['Apple 홈키', 'iPhone · Watch 대기만'],
  ['블루투스', '아카라 홈 앱으로'],
  ['원격 열기', '허브 + Wi-Fi 연결 시']
];

// YouTube reviews of Aqara door locks that the owner asked to show. Each card is the video's own YouTube thumbnail
// (i.ytimg.com, allowed for /k100 in src/worker.mjs) and opens the video on YouTube. Only add videos that exist,
// and name the model the video is about (it may be another Aqara model than the K100).
// Checked on YouTube 2026-12-16. Both say in the description that they include paid advertising by Aqara Life.
export const K100_VIDEOS = [
  { id: 'LUQuLJYFjig', channel: 'ITSub잇섭', title: '아이폰, 애플워치, 지문 갖다대면 0.5초만에 열리는 요새 도어락 폼 미쳤다 ㄷㄷ', model: '아카라 K100 리뷰 · 유료광고 포함' },
  { id: 'm3f8bUOgx7w', channel: '김한용의 MOCAR', title: '이젠 테슬라가 집과 연동되는 시대! 아카라 도어락의 신박한 기능!', model: '아카라 L100 (같은 회사 다른 모델) · 유료광고 포함' }
];

export function renderK100Page(product, videos = K100_VIDEOS) {
  const price = won(K100_OFFER.price);
  const compare = K100_OFFER.compare;
  const saving = won(compare.price - K100_OFFER.price);
  const ratio = Math.round(K100_OFFER.price / compare.price * 100);
  const url = ORIGIN + K100_PATH;
  const title = `아카라 K100 설치까지 ${price} (설치비·부가세 포함) | 광주·전남 입주 특가`;
  const summary = `아카라 K100 지문 푸시풀 도어락, 설치비·부가세 포함 ${price}. 공식 스토어보다 ${saving} 저렴. 광주·전남 입주 세대 상담 ${SHOP_PHONE}`;
  const image = (product.images || [])[0];
  const faq = [
    ['부가세나 설치비를 따로 내나요?', `아니요. ${price}에 제품, 설치비, 부가세가 모두 들어 있습니다.`],
    ['공식 스토어보다 왜 저렴한가요?', `광주 첨단의 설치 매장이 제품을 들여와 직접 설치하기 때문입니다. 비교한 가격은 ${compare.label}의 ${compare.detail} 판매가 ${won(compare.price)}이며 ${compare.checked}에 확인했습니다. 판매처 가격은 바뀔 수 있습니다.`],
    ['우리 집 문에 달 수 있나요?', `제조사 설치 기준은 두께 40~50 mm 방화문입니다. ${product.installation}`],
    ['금액이 달라질 수도 있나요?', '문 상태와 현장 조건에 따라 추가 작업이 필요할 수 있습니다. 문 사진을 확인한 뒤 최종 금액을 먼저 알려 드리고, 동의하신 뒤에 설치합니다.'],
    ['월패드와 연동되나요?', '단지마다 월패드 기종이 달라 현장 확인이 필요합니다. 상담할 때 단지 이름을 알려 주세요.'],
    ['어디까지 설치하러 오나요?', '광주 북구·광산구·서구·남구·동구에서 설치합니다. 담양·장성 등 인근 전남 지역은 전화로 일정을 확인해 드립니다.']
  ];
  const data = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  const cta = (label = '이 가격으로 설치 상담 받기') => `<a class="k1-btn k1-btn--hot" href="#apply">${label}</a>`;
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(title)}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="noindex,follow">
  <meta property="og:type" content="website"><meta property="og:locale" content="ko_KR">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${image ? `${ORIGIN}/${e(image.src)}` : `${ORIGIN}/og-image.jpg`}">
  ${data.map(ld).join('\n  ')}
  <meta name="theme-color" content="#111111">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css">
  <link rel="stylesheet" href="/k100.css">
  <script src="/visits.js" defer></script><script src="/k100.js" defer></script>
</head>
<body class="k1">
<header class="k1-top">
  <div class="k1-col k1-top__in">
    <p class="k1-top__name">아카라 K100 <em>입주 특가</em></p>
    <a class="k1-top__tel" href="tel:${TEL}">${SHOP_PHONE}</a>
  </div>
</header>
<main id="top">
  <section class="k1-hero" aria-labelledby="hero-title">
    <div class="k1-col">
      <p class="k1-flag">광주·전남 입주 세대 한정</p>
      <h1 id="hero-title">손잡이를 잡으면<br><mark>문이 열립니다</mark></h1>
      <p class="k1-lead">아카라 K100 지문 푸시풀 도어락, 설치까지 해 드립니다.</p>
      ${image ? `<div class="k1-hero__img"><img src="/${e(image.src)}" width="${image.width || 1000}" height="${image.height || 1000}" alt="${e(image.alt || product.name)}" fetchpriority="high"></div>` : ''}
      <div class="k1-deal">
        <p class="k1-deal__was">${e(compare.label)} <s>${won(compare.price)}</s></p>
        <p class="k1-deal__now"><strong>${price.replace('원', '')}</strong><span>원</span></p>
        <p class="k1-deal__inc">설치비 · 부가세 <b>모두 포함</b></p>
        <p class="k1-deal__save"><b>${saving}</b> 더 저렴하게</p>
      </div>
      ${cta()}
    </div>
  </section>

  <section class="k1-sec k1-pain" aria-labelledby="pain-title">
    <div class="k1-col">
      <h2 id="pain-title">현관 앞에서<br>이럴 때 <mark>불편하죠</mark></h2>
      <ul class="k1-pain__list">
        <li>양손에 장바구니, 비밀번호 누를 손이 없을 때</li>
        <li>엘리베이터 앞에서 누가 비밀번호를 보는 것 같을 때</li>
        <li>아이가 카드를 잃어버려 문 앞에서 기다릴 때</li>
      </ul>
    </div>
  </section>

  <section class="k1-sec k1-solve" aria-labelledby="solve-title">
    <div class="k1-col">
      <h2 id="solve-title">손잡이만 <mark>잡으면 됩니다</mark></h2>
      <p class="k1-lead">지문 센서가 손잡이에 붙어 있어서 잡는 순간 지문을 읽습니다. 그대로 밀면 문이 열리고, 닫히면 알아서 잠깁니다.</p>
    </div>
  </section>

  <section class="k1-sec" aria-labelledby="parts-title">
    <div class="k1-col">
      <h2 id="parts-title">앞면에서 쓰는 곳은<br><mark>네 군데</mark></h2>
      <div class="k1-parts">
        <figure class="k1-parts__fig">
          <img src="/k100-anatomy.webp" width="360" height="840" alt="아카라 K100 정면. 위에서부터 키패드, 카드 태그 자리, 지문 센서, 손잡이" loading="lazy">
          ${PARTS.map(([key], index) => `<span class="k1-pin k1-pin--${key}" aria-hidden="true">${index + 1}</span>`).join('')}
        </figure>
        <ol class="k1-parts__list">${PARTS.map(([, name, text], index) => `<li><span class="k1-num" aria-hidden="true">${index + 1}</span><div><h3>${e(name)}</h3><p>${text}</p></div></li>`).join('')}</ol>
      </div>
    </div>
  </section>

  <section class="k1-sec k1-dark" aria-labelledby="ways-title">
    <div class="k1-col">
      <h2 id="ways-title">여는 방법은<br><mark>여섯 가지</mark></h2>
      <p class="k1-lead">가족마다 다른 방법으로 열어도 됩니다.</p>
      <dl class="k1-ways">${WAYS.map(([name, text]) => `<div><dt>${e(name)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>
    </div>
  </section>

  ${videos.length ? `<section class="k1-sec k1-gray" aria-labelledby="video-title">
    <div class="k1-col">
      <h2 id="video-title">유튜브에서 먼저<br><mark>보고 오세요</mark></h2>
      <p class="k1-lead">누르면 유튜브에서 영상이 열립니다. 두 영상 모두 아카라라이프의 유료광고가 포함된 영상입니다.</p>
      <ul class="k1-videos">${videos.map(video => `<li><a href="https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}" target="_blank" rel="noopener noreferrer"><span class="k1-videos__thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy"><i aria-hidden="true"></i></span><span class="k1-videos__text"><b>${e(video.channel)}</b><span>${e(video.title)}</span><em>${e(video.model)}</em></span></a></li>`).join('')}</ul>
    </div>
  </section>` : ''}

  <section class="k1-sec" aria-labelledby="life-title">
    <div class="k1-col">
      <h2 id="life-title">그 밖에<br><mark>알아 둘 것</mark></h2>
      <dl class="k1-facts">
        <div><dt>약 18개월</dt><dd>AA 배터리 8개 기준 사용 시간 (하루 10회)</dd></div>
        <div><dt>4개 플랫폼</dt><dd>아카라 홈 · Apple 홈 · 구글 홈 · SmartThings</dd></div>
        <div><dt>임시 비밀번호</dt><dd>택배 · 청소 · 손님용으로 앱에서 발급</dd></div>
        <div><dt>62°C 감지</dt><dd>문 주변의 높은 온도를 감지</dd></div>
      </dl>
    </div>
  </section>

  <section class="k1-sec k1-gray" aria-labelledby="price-title">
    <div class="k1-col">
      <h2 id="price-title">같은 K100,<br><mark>${saving}</mark> 덜 내고 답니다</h2>
      <p class="k1-lead">양쪽 모두 <b>제품 + 설치 + 부가세</b>를 합친 금액입니다.</p>
      <div class="k1-bars" role="img" aria-label="${e(compare.label)} ${won(compare.price)}, 입주 특가 ${price}">
        <div class="k1-bars__row"><p><span>${e(compare.label)}</span><span>${won(compare.price)}</span></p><div class="k1-bars__track"><i class="k1-bars__fill"></i></div></div>
        <div class="k1-bars__row k1-bars__row--now"><p><span>입주 특가</span><span>${price}</span></p><div class="k1-bars__track"><i class="k1-bars__fill" data-ratio="${ratio}"></i></div></div>
      </div>
      <p class="k1-source">비교 가격: <a href="${e(compare.url)}" target="_blank" rel="noopener noreferrer nofollow">${e(compare.label)}</a> ${e(compare.detail)} 판매가, ${e(compare.checked)} 확인. 판매처 가격은 바뀔 수 있습니다.</p>
      <h3 class="k1-sub">${price}에 들어 있는 것</h3>
      <ul class="k1-inc">
        <li><b>K100 본체 + 구성품</b><span>AA 배터리 8개, 카드키 2개, 태그키 2개</span></li>
        <li><b>방문 설치</b><span>약속한 날 찾아가 현관문에 설치</span></li>
        <li><b>부가세</b><span>따로 붙는 금액 없음</span></li>
      </ul>
      ${cta()}
    </div>
  </section>

  <section class="k1-sec" aria-labelledby="check-title">
    <div class="k1-col">
      <h2 id="check-title">설치 전에<br><mark>꼭 확인합니다</mark></h2>
      <ul class="k1-checks">
        <li><b>문 두께 40~50 mm 방화문</b> 제조사 설치 기준입니다.</li>
        <li><b>현관문 사진으로 먼저 확인</b> 달 수 있는지 미리 알려 드립니다.</li>
        <li><b>월패드 연동은 현장 확인</b> 단지마다 기종이 다릅니다.</li>
        <li><b>추가 작업은 미리 안내</b> 동의하신 뒤에만 진행합니다.</li>
      </ul>
    </div>
  </section>

  <section class="k1-sec k1-gray" aria-labelledby="steps-title">
    <div class="k1-col">
      <h2 id="steps-title">신청하면 <mark>이렇게 진행됩니다</mark></h2>
      <ol class="k1-steps">
        <li><b>상담 신청</b><span>동네와 연락처, 현관문 사진을 남겨 주세요.</span></li>
        <li><b>사진 확인 · 날짜 약속</b><span>설치 가능 여부와 금액을 전화로 알려 드립니다.</span></li>
        <li><b>방문 설치</b><span>약속한 날 설치 기사가 직접 찾아갑니다.</span></li>
      </ol>
    </div>
  </section>

  <section class="k1-sec k1-apply" id="apply" aria-labelledby="apply-title">
    <div class="k1-col">
      <h2 id="apply-title">설치 상담 신청</h2>
      <p class="k1-apply__price"><strong>${price}</strong> 설치비 · 부가세 포함</p>
      <form id="k100-form" class="k1-form" novalidate>
        <div class="k1-field"><label for="k100-district">설치할 동네 · 단지 <em>필수</em></label><input id="k100-district" name="district" maxlength="80" placeholder="예: 첨단 그랑포레" required></div>
        <div class="k1-field"><label for="k100-phone">연락처 <em>필수</em></label><input id="k100-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="15" placeholder="010-0000-0000" required></div>
        <div class="k1-field"><label for="k100-photo">현관문 사진 <i>선택</i></label><input id="k100-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp"></div>
        <div class="k1-field"><label for="k100-note">남길 말 <i>선택</i></label><textarea id="k100-note" name="note" rows="2" maxlength="300" placeholder="희망 설치 시기, 궁금한 점"></textarea></div>
        <div class="k1-hp" aria-hidden="true"><label for="k100-website">홈페이지</label><input id="k100-website" name="website" tabindex="-1" autocomplete="off"></div>
        <label class="k1-consent"><input id="k100-consent" name="consent" type="checkbox" required><span>견적 상담을 위한 개인정보 수집·이용에 동의합니다. <strong>(필수)</strong></span></label>
        <details class="k1-privacy"><summary>수집·이용 안내 보기</summary><p>필수 항목: 상담 목적, 설치할 동네, 연락처.<br>선택 항목: 문의 내용, 문 사진.<br>이용 목적: 견적 안내, 고객 상담 및 설치 일정 조율.<br>보유 기간: 상담 완료 또는 삭제 요청 시까지. 상담 완료 처리 시 개인정보와 사진을 삭제합니다.<br>동의를 거부할 수 있으며, 이 경우 온라인 문의 접수가 제한됩니다. 전화 상담은 이용할 수 있습니다.</p><a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리 안내 자세히 보기</a></details>
        <p id="k100-status" class="k1-status" role="status" aria-live="polite"></p><p id="k100-error" class="k1-error" role="alert"></p>
        <button type="submit" class="k1-btn k1-btn--hot" id="k100-submit">상담 신청하기</button>
        <p class="k1-form__foot">문의만 남기는 단계입니다. 설치 예약이나 결제가 진행되지 않습니다.</p>
      </form>
      <div id="k100-done" class="k1-done" hidden><h3>신청이 접수되었어요</h3><p id="k100-receipt"></p><p>확인하는 대로 전화드릴게요. 급하시면 ${SHOP_PHONE}으로 전화 주세요.</p></div>
    </div>
  </section>

  <section class="k1-sec" id="faq" aria-labelledby="faq-title">
    <div class="k1-col">
      <h2 id="faq-title">자주 묻는 질문</h2>
      <div class="k1-faq">${faq.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div>
    </div>
  </section>

  <section class="k1-sec k1-gray" id="specs" aria-labelledby="specs-title">
    <div class="k1-col">
      <h2 id="specs-title">제품 정보</h2>
      <table class="k1-specs"><tbody>${product.specs.map(([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`).join('')}<tr><th scope="row">구성품</th><td>본체, AA 배터리 8개, 카드키 2개, 부착형 태그키 2개, 설치 부품</td></tr></tbody></table>
      <p class="k1-source">자료 출처: <a href="${e(product.source)}" target="_blank" rel="noopener noreferrer nofollow">아카라 제품 정보</a>. 사진은 아카라 공식 제품 사진이며 색상과 구성품은 실제와 다를 수 있습니다.</p>
    </div>
  </section>
</main>
<footer class="k1-foot">
  <div class="k1-col">
    <a class="k1-foot__tel" href="tel:${TEL}">${SHOP_PHONE}</a>
    <p>전화 상담 24시간 · 연중무휴</p>
    <p>설치 지역: 광주 북구 · 광산구 · 서구 · 남구 · 동구, 인근 전남</p>
    <p><a href="/privacy.html">개인정보 처리 안내</a></p>
  </div>
</footer>
<nav class="k1-dock" aria-label="빠른 연결"><a class="k1-dock__tel" href="tel:${TEL}">전화</a><a class="k1-dock__go" href="#apply"><b>${price}</b> 설치 상담 신청</a></nav>
</body>
</html>
`;
}
