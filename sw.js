// Service worker for Português Drill - registered by the app itself (see
// syncServiceWorkerRegistration() in core/core.js).
//
// Strategy: network-first, cache-fallback, for every GET request. Online
// users always get the freshest version; the cache is only used when the
// network request actually fails, i.e. genuinely offline.
//
// CACHE_VERSION changes with every release, so old cached files get cleared
// out: publish.sh fills in the version below from pt/VERSION (30 Nov 2026) -
// nothing to bump here.
//
// The prefix is 'pt-drill-' (not the Japanese apps' 'jp-drill-') on purpose:
// on activate this deletes every OTHER cache with its own prefix, and apps
// published under the same github.io address share one cache store - a
// shared prefix would let this app wipe the Japanese apps' offline copies.
const CACHE_VERSION = 'pt-drill-v261212-009';

const PRECACHE_URLS = [
  './',
  './index.html',
  './vocab.js',
  './grammar.js',
  './ui/en.js',
  './pt/text-en.js',
  './core/text.js',
  './pt/app.js',
  './pt/starter.js',
  './core/core.js',
  './core/playthrough.js',
  './core/starter.js',
  './core/questions.js',
  './core/pictures.js',
  './pt/pictures.js',
  './pt/sounds.js',
  './pt/verbs.js',
  './pt/grammar-screen.js',
  './pt/numbers.js',
  './pt/greeting.js',
  './pt/sentences.js',
  './pt/desk-sheets.js',
  './core/builder.js',
  './pt/builder.js',
  './pt/reading.js',
  './core/start.js',
  './lang/pt.js',
  './instructions.html',
  './changelog.html',
  './manifest-pt.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './images/adjectives/amazing.webp',
  './images/adjectives/bad.webp',
  './images/adjectives/big.webp',
  './images/adjectives/black.webp',
  './images/adjectives/blue.webp',
  './images/adjectives/boring.webp',
  './images/adjectives/brown.webp',
  './images/adjectives/cheap.webp',
  './images/adjectives/clean.webp',
  './images/adjectives/cold-to-touch.webp',
  './images/adjectives/cold-weather.webp',
  './images/adjectives/cool.webp',
  './images/adjectives/cute.webp',
  './images/adjectives/dark.webp',
  './images/adjectives/delicious.webp',
  './images/adjectives/different.webp',
  './images/adjectives/difficult.webp',
  './images/adjectives/dirty.webp',
  './images/adjectives/dry.webp',
  './images/adjectives/easy.webp',
  './images/adjectives/empty.webp',
  './images/adjectives/expensive.webp',
  './images/adjectives/far.webp',
  './images/adjectives/fast.webp',
  './images/adjectives/free-time.webp',
  './images/adjectives/full.webp',
  './images/adjectives/good.webp',
  './images/adjectives/green.webp',
  './images/adjectives/grey.webp',
  './images/adjectives/happy.webp',
  './images/adjectives/hate.webp',
  './images/adjectives/heavy.webp',
  './images/adjectives/hot-to-touch.webp',
  './images/adjectives/hot-weather.webp',
  './images/adjectives/interesting.webp',
  './images/adjectives/kind.webp',
  './images/adjectives/light-weight.webp',
  './images/adjectives/like.webp',
  './images/adjectives/long.webp',
  './images/adjectives/love.webp',
  './images/adjectives/lovely.webp',
  './images/adjectives/low.webp',
  './images/adjectives/narrow.webp',
  './images/adjectives/near.webp',
  './images/adjectives/new.webp',
  './images/adjectives/noisy.webp',
  './images/adjectives/old.webp',
  './images/adjectives/orange.webp',
  './images/adjectives/pink.webp',
  './images/adjectives/purple.webp',
  './images/adjectives/quiet.webp',
  './images/adjectives/red.webp',
  './images/adjectives/sad.webp',
  './images/adjectives/salty.webp',
  './images/adjectives/same.webp',
  './images/adjectives/short.webp',
  './images/adjectives/slow.webp',
  './images/adjectives/small.webp',
  './images/adjectives/strong.webp',
  './images/adjectives/sweet.webp',
  './images/adjectives/tall.webp',
  './images/adjectives/tired.webp',
  './images/adjectives/weak.webp',
  './images/adjectives/wet.webp',
  './images/adjectives/white.webp',
  './images/adjectives/yellow.webp',
  './images/animals/cat.webp',
  './images/animals/dog.webp',
  './images/body/arm.webp',
  './images/body/back.webp',
  './images/body/ear.webp',
  './images/body/eye.webp',
  './images/body/face.webp',
  './images/body/foot.webp',
  './images/body/head.webp',
  './images/body/knee.webp',
  './images/body/leg.webp',
  './images/body/mouth.webp',
  './images/body/nose.webp',
  './images/body/stomach.webp',
  './images/body/throat.webp',
  './images/body/tongue.webp',
  './images/body/tooth.webp',
  './images/body/tummy.webp',
  './images/events/birthday.webp',
  './images/events/christmas.webp',
  './images/events/christmas-lights.webp',
  './images/events/christmas-market.webp',
  './images/events/easter.webp',
  './images/events/fireworks.webp',
  './images/events/sao-martinho.webp',
  './images/food/apple.webp',
  './images/food/beef.webp',
  './images/food/beer.webp',
  './images/food/bica.webp',
  './images/food/black-tea.webp',
  './images/food/bread.webp',
  './images/food/butter.webp',
  './images/food/cafe-breakfast.webp',
  './images/food/cake.webp',
  './images/food/cheese.webp',
  './images/food/chicken.webp',
  './images/food/coffee.webp',
  './images/food/couvert.webp',
  './images/food/cured-ham.webp',
  './images/food/custard-tart.webp',
  './images/food/dessert.webp',
  './images/food/draught-beer.webp',
  './images/food/egg.webp',
  './images/food/evening-meal.webp',
  './images/food/fish.webp',
  './images/food/francesinha.webp',
  './images/food/french-fries.webp',
  './images/food/fruit.webp',
  './images/food/galao.webp',
  './images/food/garlic.webp',
  './images/food/ham.webp',
  './images/food/ice-cream.webp',
  './images/food/juice.webp',
  './images/food/kale-soup.webp',
  './images/food/lunch-plate.webp',
  './images/food/meat.webp',
  './images/food/milk.webp',
  './images/food/octopus.webp',
  './images/food/olive-oil.webp',
  './images/food/onion.webp',
  './images/food/orange.webp',
  './images/food/pepper.webp',
  './images/food/pork.webp',
  './images/food/pork-sandwich.webp',
  './images/food/potatoes.webp',
  './images/food/red-wine.webp',
  './images/food/rice.webp',
  './images/food/roast-chestnuts.webp',
  './images/food/salad.webp',
  './images/food/salt.webp',
  './images/food/salt-cod.webp',
  './images/food/sardines.webp',
  './images/food/seafood.webp',
  './images/food/soup.webp',
  './images/food/sparkling-water.webp',
  './images/food/steak-sandwich.webp',
  './images/food/still-water.webp',
  './images/food/sugar.webp',
  './images/food/toast.webp',
  './images/food/toastie.webp',
  './images/food/tomato.webp',
  './images/food/vegetables.webp',
  './images/food/water.webp',
  './images/food/white-coffee.webp',
  './images/food/white-wine.webp',
  './images/food/wine.webp',
  './images/hobbies/football.webp',
  './images/hobbies/market.webp',
  './images/hobbies/theatre-building.webp',
  './images/hobbies/travel.webp',
  './images/items/air-conditioner.webp',
  './images/items/bed.webp',
  './images/items/boarding-pass.webp',
  './images/items/change.webp',
  './images/items/letter.webp',
  './images/items/menu.webp',
  './images/items/passport.webp',
  './images/items/phone-message.webp',
  './images/items/pillow.webp',
  './images/items/postcard.webp',
  './images/items/prescription.webp',
  './images/items/price-tag.webp',
  './images/items/receipt.webp',
  './images/items/shower.webp',
  './images/items/sick.webp',
  './images/items/souvenirs.webp',
  './images/items/stamp.webp',
  './images/items/takeaway.webp',
  './images/items/the-bill.webp',
  './images/items/ticket.webp',
  './images/items/tip.webp',
  './images/items/window.webp',
  './images/jobs/doctor.webp',
  './images/jobs/engineer.webp',
  './images/jobs/lawyer.webp',
  './images/jobs/nurse.webp',
  './images/jobs/police-officer.webp',
  './images/jobs/student.webp',
  './images/jobs/teacher.webp',
  './images/jobs/waiter.webp',
  './images/leisure/cooking.webp',
  './images/leisure/music.webp',
  './images/leisure/party.webp',
  './images/leisure/sports.webp',
  './images/leisure/walk.webp',
  './images/life/a-cold.webp',
  './images/life/cough.webp',
  './images/life/fever.webp',
  './images/life/headache.webp',
  './images/life/queue.webp',
  './images/life/trying-on.webp',
  './images/life/vegetarian.webp',
  './images/nature/cloud.webp',
  './images/nature/fog.webp',
  './images/nature/rain.webp',
  './images/nature/river.webp',
  './images/nature/sea.webp',
  './images/nature/storm.webp',
  './images/nature/sun.webp',
  './images/nature/wind.webp',
  './images/objects/backpack.webp',
  './images/objects/bag.webp',
  './images/objects/battery.webp',
  './images/objects/bed-sheet.webp',
  './images/objects/book.webp',
  './images/objects/candle.webp',
  './images/objects/card.webp',
  './images/objects/charger.webp',
  './images/objects/clothes.webp',
  './images/objects/coat.webp',
  './images/objects/computer.webp',
  './images/objects/cough-syrup.webp',
  './images/objects/cup.webp',
  './images/objects/door.webp',
  './images/objects/euro-cents.webp',
  './images/objects/euros.webp',
  './images/objects/fork.webp',
  './images/objects/glass-bottle.webp',
  './images/objects/glasses.webp',
  './images/objects/hand-luggage.webp',
  './images/objects/headphones.webp',
  './images/objects/ice.webp',
  './images/objects/jumper.webp',
  './images/objects/key.webp',
  './images/objects/knife.webp',
  './images/objects/luggage.webp',
  './images/objects/map.webp',
  './images/objects/medicine.webp',
  './images/objects/mobile-phone.webp',
  './images/objects/napkin.webp',
  './images/objects/pills.webp',
  './images/objects/plaster.webp',
  './images/objects/plastic-bag.webp',
  './images/objects/plate.webp',
  './images/objects/plug.webp',
  './images/objects/safe.webp',
  './images/objects/shirt.webp',
  './images/objects/shoes.webp',
  './images/objects/socket.webp',
  './images/objects/spoon.webp',
  './images/objects/suncream.webp',
  './images/objects/sunglasses.webp',
  './images/objects/table.webp',
  './images/objects/television.webp',
  './images/objects/toothbrush.webp',
  './images/objects/toothpaste.webp',
  './images/objects/towel.webp',
  './images/objects/traffic-lights.webp',
  './images/objects/tumbler.webp',
  './images/objects/umbrella.webp',
  './images/objects/wallet.webp',
  './images/objects/watch.webp',
  './images/people/boy.webp',
  './images/people/family.webp',
  './images/people/hand.webp',
  './images/people/man.webp',
  './images/places/airport.webp',
  './images/places/apartment-block.webp',
  './images/places/bakery.webp',
  './images/places/balcony.webp',
  './images/places/bank.webp',
  './images/places/bedroom.webp',
  './images/places/bookshop.webp',
  './images/places/bridge.webp',
  './images/places/bus-stop.webp',
  './images/places/butchers.webp',
  './images/places/cafe-terrace.webp',
  './images/places/cash-machine.webp',
  './images/places/castle.webp',
  './images/places/checkout.webp',
  './images/places/church.webp',
  './images/places/cinema.webp',
  './images/places/clothes-shop.webp',
  './images/places/entrance.webp',
  './images/places/exit.webp',
  './images/places/fishmongers.webp',
  './images/places/garden.webp',
  './images/places/grocers.webp',
  './images/places/gym.webp',
  './images/places/hairdressers.webp',
  './images/places/hospital.webp',
  './images/places/hotel.webp',
  './images/places/house.webp',
  './images/places/kiosk.webp',
  './images/places/kitchen.webp',
  './images/places/launderette.webp',
  './images/places/library.webp',
  './images/places/lift.webp',
  './images/places/museum.webp',
  './images/places/newsagent.webp',
  './images/places/office.webp',
  './images/places/office-building.webp',
  './images/places/park.webp',
  './images/places/pastry-shop.webp',
  './images/places/petrol-station.webp',
  './images/places/pharmacy.webp',
  './images/places/police-station.webp',
  './images/places/post-office.webp',
  './images/places/reception.webp',
  './images/places/restaurant.webp',
  './images/places/sale.webp',
  './images/places/school.webp',
  './images/places/shoe-shop.webp',
  './images/places/shopping-centre.webp',
  './images/places/square.webp',
  './images/places/station.webp',
  './images/places/stationers.webp',
  './images/places/street.webp',
  './images/places/supermarket.webp',
  './images/places/ticket-office.webp',
  './images/places/toilet.webp',
  './images/places/toll.webp',
  './images/places/tourist-office.webp',
  './images/places/town.webp',
  './images/places/university.webp',
  './images/places/viewpoint.webp',
  './images/places/wine-shop.webp',
  './images/seasons/autumn.webp',
  './images/seasons/spring.webp',
  './images/seasons/summer.webp',
  './images/seasons/winter.webp',
  './images/transport/ambulance.webp',
  './images/transport/bicycle.webp',
  './images/transport/bus.webp',
  './images/transport/car.webp',
  './images/transport/european-train.webp',
  './images/transport/plane.webp',
  './images/transport/ship.webp',
  './images/transport/taxi.webp',
  './images/transport/tram.webp',
  './images/transport/underground-train.webp',
  './images/verbs/buy.webp',
  './images/verbs/climb.webp',
  './images/verbs/close-window.webp',
  './images/verbs/come.webp',
  './images/verbs/cross.webp',
  './images/verbs/drink.webp',
  './images/verbs/drive.webp',
  './images/verbs/eat.webp',
  './images/verbs/enter.webp',
  './images/verbs/finish.webp',
  './images/verbs/forget.webp',
  './images/verbs/get-up.webp',
  './images/verbs/give.webp',
  './images/verbs/go.webp',
  './images/verbs/help.webp',
  './images/verbs/learn.webp',
  './images/verbs/listen.webp',
  './images/verbs/live.webp',
  './images/verbs/look-for.webp',
  './images/verbs/meet.webp',
  './images/verbs/open.webp',
  './images/verbs/order.webp',
  './images/verbs/pay.webp',
  './images/verbs/read.webp',
  './images/verbs/receive.webp',
  './images/verbs/sleep.webp',
  './images/verbs/speak.webp',
  './images/verbs/swim.webp',
  './images/verbs/switch-on.webp',
  './images/verbs/take-photo.webp',
  './images/verbs/understand.webp',
  './images/verbs/wait.webp',
  './images/verbs/wake-up.webp',
  './images/verbs/watch.webp',
  './images/verbs/work.webp',
  './images/verbs/write.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      // One at a time, so a single missing asset can't stop the rest caching.
      Promise.all(
        // cache: 'reload' (2026-10-24) - fetch past the browser's own HTTP
        // cache. GitHub Pages lets browsers keep files for 10 minutes, so a
        // plain add() straight after a release could store the OLD files
        // under the new version's name.
        PRECACHE_URLS.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {}))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith('pt-drill-') && name !== CACHE_VERSION)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-first still means "wait for the network" by default, and a
// connection that's merely slow/lossy (weak signal on a train, one bar in a
// station) rather than cleanly offline can leave a plain fetch() hanging for
// a long time before the browser's own timeout gives up and lets the catch()
// below run. Racing every fetch against a short timeout means a bad-but-not-
// dead connection still falls back to the cached version quickly, instead of
// the app just sitting there loading.
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Our own files are always checked with GitHub (cache: 'no-cache',
  // 2026-10-24): GitHub Pages lets the browser reuse a file for 10 minutes
  // without asking, which kept an old version showing after a release.
  // When nothing has changed the check is a tiny "not modified" reply.
  const sameOrigin = new URL(event.request.url).origin === self.location.origin;
  const networkFetch = (sameOrigin ? fetch(event.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(event.request)).then((response) => {
    // Only cache genuinely successful responses. Opaque cross-origin
    // responses (status 0) are also cached best-effort - the Google
    // Font request falls in this category on some browsers - since a
    // stale font is a much smaller problem than a missing one offline.
    if (response && (response.ok || response.type === 'opaque')) {
      const copy = response.clone();
      caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy)).catch(() => {});
    }
    return response;
  });
  // If the timeout below wins the race, this fetch is still left running in
  // the background (not cancelled) so a slow-but-eventually-successful
  // response still updates the cache for next time. That means it can go on
  // to reject on its own after the race is already settled - swallow that
  // here so it doesn't show up as an unhandled rejection; the user's already
  // been served from cache by then.
  networkFetch.catch(() => {});

  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('network-timeout')), NETWORK_TIMEOUT_MS);
  });

  event.respondWith(
    Promise.race([networkFetch, timeout]).catch(() => caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      // No exact match cached - if this was a page navigation (not an
      // image/font/etc.), fall back to the cached app shell rather than
      // showing the browser's own offline error page.
      if (event.request.mode === 'navigate') return caches.match('./index.html').then((shell) => shell || networkFetch);
      // Nothing cached for it (2026-10-25): keep waiting for the network
      // rather than failing - a slow connection used to give "the word list
      // didn't load" when the network was fine, just slower than 3 seconds.
      return networkFetch;
    }))
  );
});
