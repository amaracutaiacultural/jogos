/* só para mostrar o aviso de convite no celular; não guarda nem intercepta nada */
self.addEventListener('notificationclick',e=>{e.notification.close();const u=e.notification.data;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(u));return c?c.focus():clients.openWindow(u)}))});
