'use strict';
// Notifications only. Tickets and application responses never enter a service worker cache.
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data.json()}catch{}
  event.waitUntil(self.registration.showNotification('부스 대기 안내',{
    body:data.message||'부스 대기 순서를 확인해 주세요.',
    icon:'./app.png',tag:'drbs-queue',renotify:true,lang:'ko',timestamp:data.at||Date.now()
  }));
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
