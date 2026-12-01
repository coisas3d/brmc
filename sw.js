/* Black Rock MC - The Game | modo offline (service worker) */
const VERSAO = 'brmc-v6.6';
const ARQUIVOS = ['./', 'index.html', 'manifest.json', 'dados.js', 'som.js', 'arte.js', 'info.js', 'jogo.js', 'hd/car_front.png', 'hd/car_rear.png', 'hd/carreta_rear.png', 'hd/emblema_128.png', 'hd/icone_192.png', 'hd/icone_512.png', 'hd/icone_512_mask.png', 'hd/icone_apple.png', 'hd/coisas3d_64.png', 'hd/coisas3d_256.png', 'hd/emblema_192.png', 'hd/emblema_64.png', 'hd/foto_gs1300.png', 'hd/foto_gs850.png', 'hd/foto_versys.png', 'hd/moto_front.png', 'hd/moto_rear.png', 'hd/piloto.png', 'hd/piloto_gs1300.png', 'hd/piloto_leosao.png', 'hd/pine.png', 'hd/qr_jogo.png', 'hd/piloto_lucas.png', 'hd/piloto_fabinho.png', 'hd/foto_gs1300l.png', 'hd/foto_gs1300r.png', 'hd/retrato_lucas.png', 'hd/retrato_fabinho.png', 'hd/piloto_pescoco.png', 'hd/foto_gs1300p.png', 'hd/retrato_pescoco.png', 'hd/piloto_henrique.png', 'hd/foto_tiger.png', 'hd/retrato_henrique.png', 'hd/foto_gs1300a.png', 'hd/piloto_cezar.png', 'hd/piloto_cleimar.png', 'hd/foto_adv_prata.png', 'hd/foto_adv_preto.png', 'hd/retrato_cezar.png', 'hd/retrato_cleimar.png', 'hd/piloto_mazinho.png', 'hd/foto_adv40.png', 'hd/retrato_mazinho.png', 'hd/piloto_samuca.png', 'hd/foto_gs1200.png', 'hd/retrato_samuca.png', 'hd/piloto_alan.png', 'hd/foto_f750.png', 'hd/retrato_alan.png', 'hd/piloto_ramon.png', 'hd/foto_transalp.png', 'hd/retrato_ramon.png', 'hd/piloto_adriano.png', 'hd/foto_mt09.png', 'hd/retrato_adriano.png', 'hd/piloto_samuel.png', 'hd/foto_gs1300adv.png', 'hd/retrato_samuel.png', 'hd/retrato_jefao.png', 'hd/retrato_jellison.png', 'hd/retrato_leosao.png', 'hd/rock.png', 'hd/truck_front.png', 'hd/truck_rear.png'];
const EXTERNOS = ['https://unpkg.com/peerjs@1.5.1/dist/peerjs.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap'];
// instalação: baixa tudo direto do servidor (cache: 'reload'), sem pegar arquivo velho guardado pelo navegador
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))).then(() => Promise.all(EXTERNOS.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('brmc-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const guardar = (c, r, resp) => { if (resp && (resp.ok || resp.type === 'opaque')) c.put(r, resp.clone()); return resp; };
// página e código do jogo (html, js, json): REDE PRIMEIRO. Com internet, sempre a versão nova; sem internet (ou rede muito lenta), a cópia guardada
async function redePrimeiro(r) {
  const c = await caches.open(VERSAO);
  const rede = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(resp => guardar(c, r, resp));
  try { const resp = await Promise.race([rede, new Promise(ok => setTimeout(ok, 4000, null))]); if (resp) return resp; } catch (x) {}
  return (await c.match(r, { ignoreSearch: true })) || rede;
}
// imagens, fontes e bibliotecas externas: CACHE PRIMEIRO (mudam pouco) e atualiza em segundo plano
async function cachePrimeiro(r, mesma) {
  const c = await caches.open(VERSAO), hit = await c.match(r, { ignoreSearch: mesma });
  const rede = fetch(r).then(resp => guardar(c, r, resp)).catch(() => hit);
  return hit || rede;
}
// ranking online e conexão dos 2 jogadores: sempre direto na rede (o service worker nem entra)
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.pathname.includes('/rest/v1/') || u.pathname.endsWith('ranking.json') || u.hostname.endsWith('workers.dev') || u.hostname.endsWith('peerjs.com')) return;
  const mesma = u.origin === location.origin;
  e.respondWith(mesma && (r.mode === 'navigate' || /(\.(html|js|json)|\/)$/.test(u.pathname)) ? redePrimeiro(r) : cachePrimeiro(r, mesma));
});
