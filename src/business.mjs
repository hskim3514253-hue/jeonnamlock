// 전남열쇠 사업 정보 — AI 상담이 답할 때 기준으로 삼는 내용입니다.
// 사장님이 바뀐 내용을 알려주면 이 파일만 고치면 됩니다. 가격은 src/prices.mjs, 제품 목록은 카탈로그에서 옵니다.
// 여기에 없는 내용은 AI가 "담당자 확인이 필요하다"고 안내합니다. 확인되지 않은 내용을 적지 마세요.
export const BUSINESS = {
  name: '전남열쇠',
  englishName: 'JEONNAM LOCK',
  site: 'https://jeonnamlock.com',
  phone: '010-9284-5963',
  phoneHours: '전화 상담 24시간',
  address: '광주광역시 북구 첨단연신로 284, 18층 1814호',
  // 출장 가능 지역. 목록에 없는 곳은 전화로 일정을 확인합니다.
  serviceAreas: ['광주 북구', '광주 광산구', '광주 서구', '광주 남구', '광주 동구'],
  nearbyAreas: '담양·장성 등 인근 전남 지역은 전화로 일정을 확인합니다.',
  // 하는 일
  services: [
    '디지털 도어락 새 설치',
    '기존 도어락 교체',
    '고장 난 도어락 상담',
    '이사·입주 때 도어락 교체',
    '인테리어·부동산·건설 현장의 여러 대 설치 상담',
  ],
  // 상담이 진행되는 순서 (홈페이지의 안내와 같습니다)
  process: ['상담 접수', '문 상태 확인', '제품·견적 안내', '일정 협의'],
  // 견적 안내 방식
  quote: '가격은 제품과 문 종류, 설치 조건에 따라 달라 전화나 문 사진 견적으로 안내합니다. 홈페이지의 견적 문의에서 문 사진을 올릴 수 있습니다.',
  // 사장님이 확인해 주지 않아 AI가 확답하면 안 되는 것들
  unconfirmed: ['가격과 할인', '재고', '방문·출동에 걸리는 시간', '설치 가능 여부', '보증·AS 기간과 조건', '결제 방법', '열쇠 복사·문 개방 같은 도어락 설치 외의 작업'],
};

export function businessFacts() {
  const b = BUSINESS;
  return [
    `- 상호: ${b.name} (${b.englishName}) · 홈페이지 ${b.site}`,
    `- 전화: ${b.phone} (${b.phoneHours})`,
    `- 주소: ${b.address}`,
    `- 출장 지역: ${b.serviceAreas.join(', ')}. ${b.nearbyAreas}`,
    `- 하는 일: ${b.services.join(', ')}`,
    `- 진행 순서: ${b.process.join(' → ')}`,
    `- 견적: ${b.quote}`,
    `- 확인되지 않아 확답하면 안 되는 것: ${b.unconfirmed.join(', ')}`,
  ];
}
