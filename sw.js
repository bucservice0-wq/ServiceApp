// ServiceApp — Service worker: ให้ติดตั้งเป็นแอปบนหน้าจอโฮมได้ + รับแจ้งเตือนบนมือถือ (Firebase Cloud Messaging)
// ไม่เก็บ Cache ใดๆ — ข้อมูลระบบโหลดจาก Google Apps Script ทุกครั้งเหมือนเดิม
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* ปล่อยให้เบราว์เซอร์โหลดตามปกติ */ });

// แจ้งเตือนมาจากระบบ (ผ่าน Firebase) → แสดงบนเครื่อง · เรื่องเดียวกัน (tag) แทนที่อันเดิม
self.addEventListener('push', function (e) {
  var d = {};
  try {
    var j = e.data ? e.data.json() : {};
    d = (j && (j.data || j.notification)) || j || {};
  } catch (err) {
    d = { title: 'ServiceApp', body: e.data ? e.data.text() : '' };
  }
  var opt = {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { view: d.view || '', id: d.id || '', hosp: d.hosp || '' }
  };
  if (d.tag) { opt.tag = d.tag; opt.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.title || 'ServiceApp', opt));
});

// แตะแจ้งเตือน → เปิดแอป (เปิดอยู่แล้ว = สลับไปที่แอป) แล้วไปหน้าเคส/งาน/อะไหล่นั้น
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if ('focus' in c) { c.postMessage({ mitOpen: d }); return c.focus(); }
    }
    var q = d.view ? '?open=' + encodeURIComponent([d.view, d.id || '', d.hosp || ''].join(':')) : '';
    return self.clients.openWindow('./' + q);
  }));
});
