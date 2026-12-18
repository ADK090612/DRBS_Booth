import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const script=id=>page.split('<!-- assets/'+id+'.js -->')[1].split('<script>')[1].split('</script>')[0];
assert(!page.includes('data-channel="email"'));
assert(page.includes('id="visitPhone"')&&page.includes('id="pushOK"'));
assert(!/id="(boardMode|numberOnly|showMasked)"/.test(page));
const handlers={},shown=[],receipts=[];
const scope='https://example.invalid/DRBS_Booth/';
const self={addEventListener:(k,v)=>handlers[k]=v,registration:{scope,
  async showNotification(title,options){shown.push({title,...options})}
}};
new Script(sw).runInNewContext({self,URL,fetch:async(url,init)=>{assert(url.endsWith('/push-shown'));receipts.push(JSON.parse(init.body))}});
let pending;
const waitUntil=p=>{pending=p};
const payload={message:'입장 준비',key:'d'.repeat(40),at:Date.now()};
handlers.push({data:{json:()=>payload},waitUntil});await pending;
assert.equal(shown[0].body,payload.message);assert.deepEqual(receipts[0],{key:payload.key,fallback:false});
const fallback=(note,url=scope)=>handlers.message({source:{url},data:{...note,type:'drbs-fallback'},waitUntil});
fallback(payload);await pending;assert.equal(shown.length,1);
const second={...payload,key:'a'.repeat(40)};
fallback(second,'https://elsewhere.invalid/');await pending;assert.equal(shown.length,1);
fallback(second);await pending;assert.equal(shown.length,2);assert(receipts[1].fallback);
assert.notEqual(shown[0].tag,shown[1].tag);

const nodes=new Map();
function $(id){
  if(!nodes.has(id))nodes.set(id,{id,value:'',children:[],dataset:{},hidden:false,checked:false,
    querySelector:()=>({dataset:{}}),querySelectorAll:()=>[],addEventListener(){},add(){},focus(){},blur(){},
    reset(){},matches:()=>false,closest:()=>({hidden:false}),setAttribute(k,v){this[k]=v},
    showModal(){this.open=true},click(){return this.onclick()}});
  return nodes.get(id);
}
for(const [id,list] of [['channels',['none','sms']],['roles',['기타']]]){
  $(id).children=list.map(label=>Object.assign($(label),{dataset:{channel:label,type:label}}));
  $(id).firstElementChild=$(id).children[0];
}
$('pushRow').dataset.mobile='true';
let sent,allow=false;
const sub={endpoint:'https://example.invalid/subscribe',toJSON(){return {endpoint:this.endpoint,keys:{}}}};
const reg={active:{},pushManager:{getSubscription:async()=>allow?sub:null,subscribe:async()=>sub}};
const Notification={permission:'default',requestPermission:async()=>Notification.permission=allow?'granted':'denied'};
const ctx={$,txt:(id,val)=>$(id).textContent=val,request:null,state:{channels:['email']},role:null,channel:null,lastTouch:0,
  schoolPicker:{reset(){}},songPicker:{value:{brand:'tj',no:'83945'},start(){},reset(){},confirm(){}},choices:{sync(){}},
  document:{querySelectorAll:()=>[],getElementById:$},window:{Notification,PushManager:{},addEventListener(){}},
  Notification,registrationDevice:()=>'1'.repeat(64),submitRegistration:async body=>{sent=body},showReceipt(){},
  navigator:{userAgent:'fixture',serviceWorker:{register:async()=>reg,ready:Promise.resolve(reg)}},
  Option:class{},crypto,location:{hash:''},api:async()=>({key:'AAAA'}),toast(){},atob,setTimeout(){},clearTimeout(){}};
new Script(script('registration')+'\n'+script('guide')).runInNewContext(ctx);
ctx.openRegistration();$('기타').click();$('name').value='테스트';$('group').value='테스트';
const step=()=>$('visit').onsubmit({preventDefault(){}});
await step();await step();
assert($('channels').hidden&&$('delivery').hidden);
$('visitPhone').value='010-0000-0000';await step();assert($('termsStep').hidden);
await $('optPush').click();await step();assert($('termsStep').hidden&&!sent);
Notification.permission='default';allow=true;
await $('optPush').click();await step();assert(!$('termsStep').hidden);
$('allOK').checked=true;$('allOK').onchange();assert($('pushOK').checked&&$('pushOK').required);
allow=false;await step();assert(!$('notify').hidden&&!sent);
allow=true;await $('optPush').click();await step();$('allOK').checked=true;$('allOK').onchange();
await step();assert(sent.permission.push&&sent.permission.phone&&sent.push);assert.equal(sent.channel,'none');assert.equal(sent.contact,'');
assert(sent.permission.board&&sent.permission.boardConfirmed);assert.match($('boardText').textContent,/가린 이름과 휴대폰 끝 네 자리/);
console.log('Verified required mobile notifications, permission denial, stale subscription, consent, device display and fallback de-duplication.');
