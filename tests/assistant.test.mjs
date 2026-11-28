import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createWorker} from '../src/worker.mjs';
import {createLocalEnvironment} from '../scripts/local-adapters.mjs';
import {assistantSystemPrompt,assistantGuard,assistantMessages,aiMask,aiIsEmergency,AI_DEFAULT_MODEL} from '../src/assistant.mjs';
import {BUSINESS} from '../src/business.mjs';

const answer=(text,usage={input_tokens:5000,output_tokens:120})=>new Response(JSON.stringify({output:[{type:'reasoning'},{type:'message',content:[{type:'output_text',text}]}],usage}),{status:200,headers:{'Content-Type':'application/json'}});
const failure=(status,code)=>new Response(JSON.stringify({error:{code,message:code}}),{status,headers:{'Content-Type':'application/json'}});

async function site(t,extra={}){
  const directory=fileURLToPath(new URL(`../.sites-runtime/ai-${crypto.randomUUID()}/`,import.meta.url));await mkdir(directory,{recursive:true});
  const local=await createLocalEnvironment(directory,'https://example.test');t.after(()=>local.close());
  const sent=[];let next=()=>answer('출장 지역은 광주 북구, 광산구, 서구, 남구, 동구입니다.');
  Object.assign(local.env,{OPENAI_API_KEY:'sk-test-key',AI_FETCH:async(url,options)=>{sent.push({url,headers:options.headers,body:JSON.parse(options.body)});return next();},...extra});
  const worker=createWorker(async()=>new Response('page'));
  const call=(path,{method='GET',data,admin=false,origin='https://example.test',ip='203.0.113.5'}={})=>{
    const headers={Origin:origin,'CF-Connecting-IP':ip};if(data)headers['Content-Type']='application/json';if(admin)headers['oai-authenticated-user-id']='local-owner';
    return worker.fetch(new Request(`https://example.test${path}`,{method,headers,body:data?JSON.stringify(data):undefined}),local.env,{waitUntil:()=>{}});
  };
  const ask=async(text,options)=>{const response=await call('/api/assistant',{method:'POST',data:{messages:[{role:'user',content:text}]},...options});return {status:response.status,...await response.json()};};
  return {local,sent,call,ask,reply:fn=>{next=fn;}};
}

test('the assistant is told only confirmed facts and how to behave',()=>{
  const prompt=assistantSystemPrompt();
  for(const fact of [BUSINESS.phone,BUSINESS.address,...BUSINESS.serviceAreas,'담양·장성','베스틴','아카라'])assert.ok(prompt.includes(fact),fact);
  assert.match(prompt,/현재 확정된 가격이 없습니다/);
  assert.equal(/\d[\d,]*\s*(만\s*원|원)/.test(prompt),false,'No amount is in the prompt while no price is confirmed');
  for(const rule of ['담당자 확인이 필요하다','예약이나 접수가 되지 않습니다','잠긴 문을 여는 방법','AI라는 점을 숨기지 않습니다','2~4문장'])assert.ok(prompt.includes(rule),rule);
  assert.equal(AI_DEFAULT_MODEL,'gpt-6-luna');
});

test('answers are checked before they reach the visitor',()=>{
  assert.equal(assistantGuard('설치비는 25만원 정도입니다.').guarded,'price');
  assert.equal(assistantGuard('대략 250,000원입니다.').guarded,'price');
  assert.equal(assistantGuard('보통 20만 원대입니다.').guarded,'price');
  assert.equal(assistantGuard('예약이 완료되었습니다.').guarded,'booking');
  assert.equal(assistantGuard('접수되었습니다. 곧 연락드릴게요.').guarded,'booking');
  const fine='전화 상담은 24시간 가능하며, 가격은 문 사진 견적으로 안내해 드립니다. 접수는 견적 문의에서 직접 제출해 주세요.';
  assert.deepEqual(assistantGuard(fine),{reply:fine,guarded:''});
  assert.equal(/\d+\s*원/.test(assistantGuard('30만원입니다').reply),false);
});

test('conversations are validated, personal numbers are masked, lockouts are recognised',()=>{
  assert.equal(assistantMessages([{role:'user',content:' 안녕하세요 '}])[0].content,'안녕하세요');
  assert.equal(assistantMessages([{role:'assistant',content:'네'},{role:'user',content:'질문'}]).length,2);
  for(const bad of [[],[{role:'assistant',content:'x'}],[{role:'user',content:'x'.repeat(301)}],[{role:'user',content:'a'},{role:'user',content:'b'}],Array.from({length:11},(_,i)=>({role:i%2?'assistant':'user',content:'x'})),'x'])assert.throws(()=>assistantMessages(bad));
  assert.equal(aiMask('제 번호는 010-1234-5678 입니다'),'제 번호는 [전화번호] 입니다');
  assert.equal(aiMask('01012345678로 연락'),'[전화번호]로 연락');
  for(const text of ['문이 잠겼어요','현관문이 안 열려요','집에 못 들어가고 있어요','열쇠를 잃어버렸어요'])assert.equal(aiIsEmergency(text),true,text);
  for(const text of ['도어락 교체하고 싶어요','출장 지역이 어디인가요'])assert.equal(aiIsEmergency(text),false,text);
});

test('a normal question is answered by the AI with the key kept on the server',async t=>{
  const {sent,ask,call}=await site(t);
  const result=await ask('출장 지역이 어디인가요? 제 번호는 010-1234-5678');
  assert.equal(result.status,200);assert.equal(result.mode,'ai');assert.match(result.reply,/광주 북구/);
  assert.equal(sent.length,1);const request=sent[0];
  assert.equal(request.url,'https://api.openai.com/v1/responses');assert.equal(request.headers.Authorization,'Bearer sk-test-key');
  assert.equal(request.body.model,'gpt-6-luna');assert.equal(request.body.max_output_tokens,400);assert.equal(request.body.store,false);assert.deepEqual(request.body.reasoning,{effort:'none'});
  assert.equal(request.body.instructions,assistantSystemPrompt());
  assert.equal(JSON.stringify(request.body.input).includes('010-1234-5678'),false,'The phone number never leaves the site');
  assert.equal(JSON.stringify(result).includes('sk-test-key'),false);
  const usage=(await(await call('/api/admin/assistant',{admin:true})).json()).usage;
  assert.equal(usage.today.requests,1);assert.equal(usage.today.inputTokens,5000);assert.equal(usage.month.outputTokens,120);
});

test('the model can be changed in settings and an unsupported option is retried without it',async t=>{
  const {sent,ask,reply}=await site(t,{OPENAI_MODEL:'some-other-model'});
  let first=true;reply(()=>first?(first=false,new Response(JSON.stringify({error:{param:'reasoning.effort',message:'Unsupported parameter: reasoning.effort'}}),{status:400})):answer('네, 도와드리겠습니다.'));
  const result=await ask('제품 문의');
  assert.equal(result.mode,'ai');assert.equal(sent.length,2);assert.equal(sent[1].body.model,'some-other-model');assert.equal('reasoning' in sent[1].body,false);
});

test('a price the owner has not confirmed never reaches the visitor, however the model answers',async t=>{
  const {ask,reply}=await site(t);
  reply(()=>answer('보통 설치비 포함 30만원 정도입니다.'));
  const result=await ask('대충이라도 가격 알려주세요. 얼마예요?');
  assert.equal(result.mode,'guarded');assert.equal(/\d+\s*만?\s*원/.test(result.reply),false);assert.match(result.reply,/010-9284-5963/);
  reply(()=>answer('네, 내일 오후 2시로 예약되었습니다.'));
  const booked=await ask('내일 설치 예약해 주세요');
  assert.equal(booked.mode,'guarded');assert.match(booked.reply,/예약이나 접수가 되지 않습니다/);
});

test('a locked door goes straight to the phone without calling the AI',async t=>{
  const {sent,ask}=await site(t);
  const result=await ask('문이 잠겨서 못 들어가요');
  assert.equal(result.mode,'emergency');assert.match(result.reply,/010-9284-5963/);assert.equal(sent.length,0);
});

test('without a key, when switched off, or when the AI service fails, visitors are pointed to the phone and the quote form',async t=>{
  const noKey=await site(t,{OPENAI_API_KEY:''});
  assert.deepEqual(await(await noKey.call('/api/assistant')).json(),{available:false},'No key: the button stays hidden');
  let result=await noKey.ask('제품 문의');assert.equal(result.mode,'fallback');assert.match(result.reply,/010-9284-5963/);assert.match(result.reply,/견적 문의/);assert.equal(noKey.sent.length,0);

  // Answers the owner saves are given to the model as confirmed facts, and their amounts are allowed through.
  const saved=await site(t);
  assert.deepEqual((await(await saved.call('/api/admin/assistant',{admin:true})).json()).notes,[]);
  assert.equal((await saved.call('/api/admin/assistant',{method:'PUT',data:{notes:[{title:'환불 규정',body:'설치 전 취소는 전액 환불됩니다. 출장 후 취소는 출장비 20,000원이 듭니다.'}]}})).status,401,'Only the owner can save answers');
  assert.equal((await saved.call('/api/admin/assistant',{method:'PUT',data:{notes:[{title:'',body:'내용만'}]},admin:true})).status,400);
  const kept=await(await saved.call('/api/admin/assistant',{method:'PUT',data:{notes:[{title:'환불 규정',body:'설치 전 취소는 전액 환불됩니다. 출장 후 취소는 출장비 20,000원이 듭니다.'}]},admin:true})).json();
  assert.equal(kept.notes.length,1);
  saved.reply(()=>answer('출장 후 취소하시면 출장비 2만원이 듭니다.'));
  result=await saved.ask('환불 돼요?');assert.equal(result.mode,'ai','An amount from a saved answer is not replaced');
  assert.match(saved.sent.at(-1).body.instructions,/환불 규정: 설치 전 취소는 전액 환불됩니다/);
  saved.reply(()=>answer('출장비는 5만원입니다.'));
  result=await saved.ask('출장비는요?');assert.equal(result.mode,'guarded','Other amounts are still replaced');

  // The real server passes unset limits as empty strings; that must mean the defaults, not a zero budget.
  const blank=await site(t,{ASSISTANT_DAILY_USD:'',ASSISTANT_MONTHLY_USD:'',ASSISTANT_ENABLED:''});
  result=await blank.ask('제품 문의');assert.equal(result.mode,'ai','Empty limit settings do not block answers');

  const {ask,call,reply,sent}=await site(t);
  reply(()=>failure(429,'credit_balance_exhausted'));
  result=await ask('제품 문의');assert.equal(result.mode,'fallback');assert.equal(result.reason,'credit');assert.match(result.reply,/010-9284-5963/);
  assert.match((await(await call('/api/admin/assistant',{admin:true})).json()).lastError,/429 credit_balance_exhausted/);
  reply(()=>failure(500,'server_error'));assert.equal((await ask('제품 문의')).reason,'unavailable');
  reply(()=>{throw new Error('network down');});assert.equal((await ask('제품 문의')).reason,'unavailable');
  reply(()=>answer('   '));assert.equal((await ask('제품 문의')).mode,'fallback');

  const before=sent.length;
  assert.deepEqual(await(await call('/api/assistant')).json(),{available:true});
  assert.equal((await call('/api/admin/assistant',{method:'PUT',data:{enabled:false},admin:true})).status,200);
  assert.deepEqual(await(await call('/api/assistant')).json(),{available:false},'Switched off: the button disappears');
  result=await ask('제품 문의');assert.equal(result.reason,'off');assert.equal(sent.length,before,'Switched off: nothing is sent to the AI');
  await call('/api/admin/assistant',{method:'PUT',data:{enabled:true},admin:true});
  assert.equal((await ask('제품 문의')).mode,'fallback');// still the blank answer stub, but it was asked again
  assert.equal(sent.length,before+1);

  const envOff=await site(t,{ASSISTANT_ENABLED:'off'});
  assert.equal((await envOff.ask('제품 문의')).reason,'off');assert.equal(envOff.sent.length,0);
});

test('daily and monthly limits stop spending on the server, not just an alert',async t=>{
  const {ask,call,sent,reply}=await site(t);
  // 5,000,000 input tokens at $0.10 per million = $0.50
  reply(()=>answer('네.',{input_tokens:5000000,output_tokens:0}));
  assert.equal((await ask('첫 질문')).mode,'ai');
  assert.equal((await call('/api/admin/assistant',{method:'PUT',data:{dailyUsd:0.5},admin:true})).status,200);
  const blocked=await ask('둘째 질문');
  assert.equal(blocked.mode,'fallback');assert.equal(blocked.reason,'budget');assert.equal(sent.length,1,'Over the limit: the AI is not called');
  let state=await(await call('/api/admin/assistant',{admin:true})).json();
  assert.equal(state.usage.today.usd,0.5);assert.equal(state.usage.today.blocked,1);assert.equal(state.dailyUsd,0.5);
  await call('/api/admin/assistant',{method:'PUT',data:{dailyUsd:5,monthlyUsd:0.4},admin:true});
  assert.equal((await ask('셋째 질문')).reason,'budget','The monthly limit applies as well');
  await call('/api/admin/assistant',{method:'PUT',data:{monthlyUsd:20},admin:true});
  assert.equal((await ask('넷째 질문')).mode,'ai');
  for(const bad of [{dailyUsd:-1},{monthlyUsd:5000},{dailyUsd:'abc'}])assert.equal((await call('/api/admin/assistant',{method:'PUT',data:bad,admin:true})).status,400);
  assert.equal((await call('/api/admin/assistant')).status,401);
  assert.equal((await call('/api/admin/assistant',{method:'PUT',data:{enabled:false}})).status,401);
});

test('each visitor is limited, and malformed or cross-site requests are refused',async t=>{
  const {ask,call,sent}=await site(t);
  for(let i=0;i<20;i++)assert.equal((await ask(`질문 ${i}`)).mode,'ai');
  const limited=await ask('스물한 번째');assert.equal(limited.mode,'fallback');assert.equal(limited.reason,'visitor');assert.equal(sent.length,20);
  assert.equal((await ask('다른 방문객',{ip:'203.0.113.9'})).mode,'ai');
  assert.equal((await ask('x'.repeat(301),{ip:'203.0.113.10'})).status,400);
  assert.equal((await call('/api/assistant',{method:'POST',data:{messages:[]},ip:'203.0.113.10'})).status,400);
  assert.equal((await ask('질문',{origin:'https://evil.test',ip:'203.0.113.10'})).status,403);
});

test('the browser files carry the button but never a key',async()=>{
  const dist=new URL('../dist/',import.meta.url);
  const home=await readFile(new URL('index.html',dist),'utf8'), script=await readFile(new URL('assistant.js',dist),'utf8');
  assert.match(home,/<script src="assistant\.js" defer><\/script>/);assert.match(home,/href="assistant\.css"/);
  for(const text of ['AI 상담','AI가 답변합니다','도어락 교체','제품 문의','출장 지역','긴급 상담','견적 문의로 이어가기','tel:01092845963','아직 접수된 것이 아닙니다'])assert.ok(script.includes(text),text);
  for(const file of ['assistant.js','index.html','admin.js'])assert.equal(/sk-[A-Za-z0-9]|OPENAI_API_KEY|api\.openai\.com/.test(await readFile(new URL(file,dist),'utf8')),false,file);
  assert.match(await readFile(new URL('privacy.html',dist),'utf8'),/AI 서비스 제공업체\(OpenAI\)/);
});
