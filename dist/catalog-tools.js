export const categories=[['all','전체'],['main','주키'],['auxiliary','보조키'],['glass','유리문'],['sash','샷시문'],['sliding','미닫이문'],['wood','목문'],['locker','락카키'],['hotel','호텔락'],['room','목문·락커'],['accessory','부자재']];
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
export function filterProducts(items,{category='all',brand='all',query=''}={}){
  const terms=query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return items.filter(p=>(category==='all'||p.category===category)&&(brand==='all'||p.brandKey===brand)&&terms.every(t=>normalize([p.name,p.brand,p.model,p.type,...p.tags,...(p.aliases||[])].join(' ')).includes(t)));
}
export function paginate(items,page=1,size=12){
  size=Math.max(1,Math.floor(size)||12);const pages=Math.ceil(items.length/size);
  page=Math.max(1,Math.min(pages||1,Math.floor(page)||1));
  return {items:items.slice((page-1)*size,page*size),page,pages,total:items.length};
}
export function videoEmbedUrl(id){if(!/^[\w-]{11}$/.test(id))throw Error('Invalid YouTube video ID');return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;}
export function carouselStops(offsets,max){
  const end=Math.max(0,Math.round(max)),origin=offsets[0]||0;
  return [...new Set([0,...offsets.map(x=>Math.min(end,Math.max(0,Math.round(x-origin)))),end])].sort((a,b)=>a-b);
}
export function productArt(product){
  const label=escapeHtml(product.model),brand=escapeHtml(product.brandLatin||product.brand);
  return `<div class="product-art product-photo-pending"><span class="art-brand">${brand}</span><strong>${label}</strong><span class="art-caption">제품 외관은 상세창의 공식 사진으로 확인</span></div>`;
}
export const fitLabel=p=>{const label=(categories.find(([id])=>id===p.category)||[])[1];return label?`설치 구분 · ${label}`:'';};
// One card for the catalog grid (server render and the browser's own re-render). The second argument is kept for older callers.
export function renderProductCard(p,options={}){
  const e=escapeHtml,photo=p.images?.[0];
  const media=photo?`<img src="${e(photo.src)}" width="${photo.width||1000}" height="${photo.height||1000}" loading="lazy" decoding="async" alt="${e(photo.alt)}">`:productArt(p);
  const note=photo&&p.imageNotice?`<span class="catalog-photo-note">${e(p.imageNoticeShort||p.imageNotice)}</span>`:'';
  return `<article class="catalog-grid-item span-2"><a class="product-tile tile" href="#products" data-product-detail="${e(p.id)}" data-catalog-name="${e(p.name)}" aria-label="${e(p.name)} 상세 설명과 사진 보기"><div class="tile__media catalog-image">${media}</div><div class="catalog-copy"><span class="catalog-brand">${e(p.brand)} · ${e(p.type)}</span><h3>${e(p.name)}</h3><p class="catalog-tags">${p.tags.slice(0,3).map(t=>e(t)).join(' · ')}</p>${note}</div></a><button type="button" class="price-chat-card link" data-price-chat="${e(p.id)}" data-price-chat-name="${e(p.name)}" aria-label="${e(p.name)} 가격문의 채팅 열기">가격문의</button></article>`;
}
