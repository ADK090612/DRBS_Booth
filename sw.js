'use strict';
// Neither QR tickets nor personal records are stored here.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
const showing=new Map();
async function present(data,key,fallback){
  const tag=key?'drbs-queue-'+key:'drbs-queue';
  const body=typeof data.message==='string'&&data.message?data.message:'부스에서 대기 순서를 확인해 주세요.';
  let old=[];
  if(fallback&&self.registration.getNotifications)old=await self.registration.getNotifications({tag}).catch(()=>[]);
  if(!old.length||!key){
    try{
      await self.registration.showNotification('부스 대기 안내',{body,tag,lang:'ko',
        icon:new URL('app.png',self.registration.scope).href,timestamp:data.at||Date.now()});
    }catch{
      await self.registration.showNotification('부스 대기 안내',{body,tag});
    }
  }
  if(!key)return;
  await fetch('https://drhs-adk-kiosk.giftedwolf16.chatgpt.site/push-shown',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,fallback}),
    credentials:'omit',redirect:'error',cache:'no-store'
  }).catch(()=>{});
}
function deliver(data,fallback=false){
  const key=/^[0-9a-f]{40}$/.test(data?.key)?data.key:'';
  if(!key)return present(data||{},'');
  if(!showing.has(key)){
    if(showing.size>=40)showing.delete(showing.keys().next().value);
    showing.set(key,present(data,key,fallback).catch(e=>{showing.delete(key);throw e}));
  }
  return showing.get(key);
}
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data.json()}catch{}
  event.waitUntil(deliver(data));
});
self.addEventListener('message',event=>{
  if(!event.source?.url?.startsWith(self.registration.scope)||event.data?.type!=='drbs-fallback'||!/^[0-9a-f]{40}$/.test(event.data.key))return;
  event.waitUntil(deliver(event.data,true));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const scope=self.registration.scope;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const open=windows.find(win=>win.url.startsWith(scope));
    return open?open.focus():self.clients.openWindow(scope);
  })());
});
