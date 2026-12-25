'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const photo = name => 'assets/photos/' + name + '.jpg';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 999px)');
const number = n => String(n).padStart(2, '0');
let hu = false;
let currency = 1;
let category = 'body';
const tr = (en, magyar) => hu ? magyar : en;
const local = pair => pair[Number(hu)];
const minutes = n => n + tr(' min', ' perc');
$('#year').textContent = new Date().getFullYear();

// Respect a guest's choice even across visits. A browser may require a tap
// before it permits sound, so the control reflects actual playback.
const music = $('#spa-music');
const musicToggle = $('#music-toggle');
const musicKey = 'vaci10-music';
let musicEnabled = true;
try { musicEnabled = localStorage.getItem(musicKey) !== 'off' } catch {}
music.volume = 0.6;

function updateMusicControl() {
  musicToggle.setAttribute('aria-pressed', String(!music.paused));
  musicToggle.title = music.paused ? tr('Play spa music','Háttérzene indítása') : tr('Pause spa music','Háttérzene szüneteltetése');
}
function syncMusic() {
  if (!musicEnabled || document.hidden) {
    music.pause();
  } else if (music.paused) {
    music.play().catch(updateMusicControl);
  }
}
music.addEventListener('playing', updateMusicControl);
music.addEventListener('pause', updateMusicControl);
// Some WebKit players rewind at the loop boundary but remain paused.
music.addEventListener('seeked', () => {
  if (music.currentTime < 0.25 && music.paused) syncMusic();
});
musicToggle.onclick = () => {
  musicEnabled = music.paused;
  try { localStorage.setItem(musicKey, musicEnabled ? 'on' : 'off') } catch {}
  syncMusic();
};
document.addEventListener('click', event => {
  if (event.isTrusted && !musicToggle.contains(event.target) && musicEnabled && music.paused) syncMusic();
}, true);
document.addEventListener('visibilitychange', syncMusic);
syncMusic();

// Header and mobile navigation
function menu(open) {
  document.body.classList.toggle('menu-open', open);
  $('#nav-toggle').setAttribute('aria-expanded', String(open));
}
function languages(open) {
  $('#language-list').hidden = !open;
  $('#language').setAttribute('aria-expanded', String(open));
}
$('#nav-toggle').onclick = event => {
  const opening = !document.body.classList.contains('menu-open');
  menu(opening);
  if (opening && event.detail === 0) $('#navigation a').focus();
};
$('#language').onclick = () => languages($('#language-list').hidden);
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) menu(false);
  if (!event.target.closest('.languages')) languages(false);
});
document.addEventListener('click', e => {
  if (!e.target.closest('#nav-toggle')) menu(false);
  if (!e.target.closest('.languages')) languages(false);
});
small.addEventListener('change', () => menu(false));
const sections = $$('nav a[href^="#"]').map(link => [link, $(link.hash)]);
function updateHeader() {
  $('#header').classList.toggle('scrolled', scrollY > 35);
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(([,s]) => s.getBoundingClientRect().top <= 135).at(-1);
  for (const item of sections) item[0].classList.toggle('active', item === active);
}
addEventListener('scroll', updateHeader, {passive:true});
addEventListener('resize', updateHeader);
updateHeader();

function swipe(node, move) {
  let start;
  node.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  node.addEventListener('touchend', e => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    const dy = start.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)*1.6) move(Math.sign(dx));
    start = null;
  }, {passive:true});
}
function animate(node, keyframes, duration = 480) {
  if (!motion.matches) node.animate(keyframes, {duration, easing:'cubic-bezier(.21,.71,.22,1)'});
}

// Hero slideshow
const slides = [
  { title:[['Thai Massage','& Fish Pedicure'],['Thai masszázs','és halpedikűr']],
    label:['Budapest, Hungary','Budapest, Magyarország'],
    lead:['Traditional Thai massage, private rooms and a tropical garden spa in the heart of Budapest.','Tradicionális thai masszázs, privát szobák és trópusi kert Budapest szívében.'],
    action:['Explore treatments','Kezelések és árak'],target:'#treatments' },
  { title:[['A tropical','fish spa'],['Trópusi kert','és halpedikűr']],
    label:['The indoor garden','A belső kert'],
    lead:['Rest your feet in a pool of tiny fish beneath a canopy of rare leaves from Thailand.','Pihentesse lábát apró halak között, Thaiföldről származó ritka növények árnyékában.'],
    action:['Explore fish spa','Halpedikűr árak'],target:'#treatments',category:'fish' },
  { title:[['A room','for two'],['Pihenés','kettesben']],
    label:['Couples’ retreat','Páros élmény'],
    lead:['Enjoy a massage side by side in your own room with a private shower. Save 20% on your total bill.','Masszázs egymás mellett, saját zuhanyzós szobában. A végösszegből 20% kedvezményt adunk.'],
    action:['View offers','Ajánlatok'],target:'#offers' },
  { title:[['Rest your','feet awhile'],['Pihenés','a lábaknak']],
    label:['The massage lounge','Masszázsszalon'],
    lead:['After a day exploring Budapest, settle in for a foot massage that includes your back and shoulders.','Egy városnézéssel töltött nap után lazítson talpmasszázzsal, amely a hátat és a vállat is érinti.'],
    action:['Foot massage','Talpmasszázs'],target:'#treatments',category:'focus' },
  { title:[['A garden','on Váci Street'],['Kert a','Váci utcában']],
    label:['The garden','A kert'],
    lead:['Follow the stairs down from the courtyard to a quiet corner filled with tropical plants from Thailand.','Az udvarról lépcső vezet le a Thaiföldről érkezett trópusi növények közé.'],
    action:['Inside the spa','A szalonról'],target:'#spa' },
  { title:[['Your own','quiet space'],['Saját tér','a pihenéshez']],
    label:['Private rooms','Privát szobák'],
    lead:['Step inside a vaulted massage room with a private shower and choose a traditional Thai or oil massage.','Válasszon thai vagy olajos masszázst saját zuhanyzós, boltíves szobáinkban.'],
    action:['Massage menu','Masszázsok'],target:'#treatments' },
  { title:[['A moment','with friends'],['Pihenés','barátokkal']],
    label:['The fish pools','Halpedikűr'],
    lead:['Take a seat opposite a friend and dip your feet in the fish pool between the tropical leaves.','Foglaljanak helyet egymással szemben, és merítsék lábukat a halas medencébe a trópusi növények között.'],
    action:['Fish spa prices','Halpedikűr árak'],target:'#treatments',category:'fish' },
  { title:[['Bring your','friends'],['Közösen','a szalonban']],
    label:['Group visits','Csoportos látogatás'],
    lead:['Share an afternoon at the spa. Groups of four or more guests receive 15% off the total bill.','Töltsenek együtt egy délutánt nálunk. Négy vagy több vendég esetén 15% kedvezményt adunk a végösszegből.'],
    action:['Group offer','Csoportajánlat'],target:'#offers' }
];
let slide = 0;
const heroImages = $$('.hero-photo');
const photoFrame = $('.hero-pictures');
const thumbs = heroImages.map((image, index) => {
  const button = document.createElement('button');
  const thumb = new Image();
  thumb.alt = '';
  thumb.src = image.src;
  button.append(thumb);
  button.onclick = () => showSlide(index);
  $('.more-photos').before(button);
  return button;
});
const slideToggle = $('#toggle-slides');
const slideDelay = 6000;
let autoPlay = !motion.matches;
let heroVisible = true;
let slideTimer;

function scheduleSlide() {
  clearTimeout(slideTimer);
  if (!autoPlay || !heroVisible || document.hidden || $('dialog[open]')) return;
  slideTimer = setTimeout(() => {
    // Keep the current action stable while a visitor is about to select it.
    if ($('.hero-actions :focus-visible, body.menu-open, #language-list:not([hidden])') ||
        (matchMedia('(hover: hover)').matches && $('.hero-actions :hover'))) {
      scheduleSlide();
      return;
    }
    const next = (slide + 1) % slides.length;
    if (heroImages[next].complete && heroImages[next].naturalWidth) showSlide(next);
    else scheduleSlide();
  }, slideDelay);
}

function setAutoPlay(enabled) {
  autoPlay = enabled;
  slideToggle.setAttribute('aria-label', enabled
    ? tr('Pause slideshow','Diavetítés szüneteltetése')
    : tr('Play slideshow','Diavetítés indítása'));
  slideToggle.querySelector('use').setAttribute('href', enabled ? '#pause' : '#play');
  $('.hero-text').setAttribute('aria-live', enabled ? 'off' : 'polite');
  scheduleSlide();
}
slideToggle.onclick = () => setAutoPlay(!autoPlay);
motion.addEventListener('change', () => setAutoPlay(!motion.matches));
document.addEventListener('visibilitychange', scheduleSlide);
if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    scheduleSlide();
  });
  heroObserver.observe($('#home'));
}

function showSlide(index, change = true) {
  slide = (index + slides.length) % slides.length;
  const content = slides[slide];
  heroImages.forEach((img,i) => img.classList.toggle('current', i === slide));
  thumbs.forEach((button,i) => {
    button.setAttribute('aria-pressed', String(i === slide));
    button.setAttribute('aria-label', number(i+1)+' · '+local(slides[i].label));
  });
  photoFrame.dataset.photoOpen = heroImages[slide].src.split('/').pop().replace('.jpg','');
  photoFrame.setAttribute('aria-label', tr('Open full photo','Teljes kép megnyitása')+' · '+local(content.label));
  $('#kicker').textContent = local(content.label);
  const [first, second] = local(content.title);
  $('h1 span').textContent = first;
  $('h1 em').textContent = second;
  $('#lead').textContent = local(content.lead);
  $('#explore span').textContent = local(content.action);
  $('#explore').href = content.target;
  $('#current-slide').textContent = number(slide+1);
  $('.counter').style.setProperty('--pos', slide*100/slides.length + '%');
  if (change) {
    $('.hero-text').classList.add('changing');
    animate($('.hero-text'), [{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],680);
  }
  scheduleSlide();
}
$('#next-slide').onclick = () => showSlide(slide+1);
$('#prev-slide').onclick = () => showSlide(slide-1);
swipe($('.hero'), delta => showSlide(slide + delta));
$('#explore').onclick = () => chooseCategory(slides[slide].category || 'body');
if (!motion.matches) {
  for (let i=0;i<15;i++) {
    const dot = document.createElement('i');
    dot.style.cssText = 'left:'+Math.random()*65+'%;top:'+(30+Math.random()*68)+'%;animation-delay:-'+Math.random()*10+'s;animation-duration:'+(7+Math.random()*7)+'s';
    $('.dust').append(dot);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -5% 0px'});
    $$('[data-reveal]').forEach(el => {el.classList.add('waiting');observer.observe(el)});
  }
}

// Shared dialog controls
function openDialog(dialog) {
  menu(false);
  languages(false);
  dialog.showModal();
  scheduleSlide();
  dialog.scrollTop = 0;
}
document.addEventListener('close', scheduleSlide, true);
$$('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
}));
const film = $('#tour video');
$$('[data-tour]').forEach(button => button.onclick = () => {
  openDialog($('#tour'));
  if (!film.getAttribute('src')) film.src = 'assets/spa-tour.mp4';
  film.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
});
$('#tour').onclose = () => {film.pause();film.currentTime = 0};

// Photography supplied by the spa
// Image name, English and Hungarian captions, collection and native JPEG dimensions.
const gallery = [
  ['reading', 'A seat in the tropical garden', 'Pihenés a trópusi kertben', 'garden', 856, 1024],
  ['lotus', 'Room for two', 'Szoba két főre', 'rooms', 724, 1024],
  ['visit', 'Time together at the fish spa', 'Közös halpedikűr', 'fish', 846, 1024],
  ['garden', 'Our collection of tropical plants', 'Trópusi növénygyűjteményünk', 'garden', 1024, 768],
  ['foot', 'A foot massage by the pool', 'Talpmasszázs a medence mellett', 'rooms', 730, 1024],
  ['lounge', 'The foot massage lounge', 'Talpmasszázsra előkészített helyek', 'rooms', 1024, 768],
  ['group', 'A group visit to the spa', 'Csoportos látogatás a szalonban', 'guests', 1024, 718],
  ['portrait', 'A garden portrait', 'Kerti portré', 'garden', 768, 1024],
  ['couple', 'A shared afternoon', 'Egy közös délután', 'fish', 786, 1024],
  ['vault', 'The original brickwork', 'Az eredeti téglaboltozat', 'rooms', 636, 1024],
  ['fish', 'Fish pedicure up close', 'Halpedikűr közelről', 'fish', 1024, 686],
  ['guests', 'A photo before leaving', 'Egy fotó indulás előtt', 'guests', 782, 1024],
  ['plants', 'Leaves from Thailand', 'Thaiföldről hozott növények', 'garden', 1024, 776],
  ['ensuite', 'Private shower in the couples’ room', 'Saját zuhanyzó a páros szobában', 'rooms', 768, 1024],
  ['foot-room', 'The lounge and pools', 'A szalon és a medencék', 'rooms', 748, 1024],
  ['evening', 'Friends by the pool', 'Barátok a medence mellett', 'fish', 780, 1024],
  ['gathering', 'Together in the garden', 'Együtt a kertben', 'guests', 866, 1024],
  ['together', 'Couples’ massage room', 'Páros masszázsszoba', 'rooms', 1024, 788],
  ['tea', 'A seat among the plants', 'Ülőhely a növények között', 'garden', 804, 1024],
  ['lounge-detail', 'A quiet corner in the lounge', 'Csendes sarok a szalonban', 'rooms', 768, 1024],
  ['pool-lounge', 'Fish pedicure for two', 'Halpedikűr két főre', 'fish', 828, 1024],
  ['bouquet', 'Friends in the garden', 'Barátok a kertben', 'guests', 1024, 678],
  ['room', 'Our vaulted treatment room', 'Boltíves kezelőszobánk', 'rooms', 768, 1024],
  ['balm', 'Thai massage balm', 'Thai masszázsbalzsam', 'rooms', 682, 1024],
  ['pool', 'The pool among the leaves', 'Medence a növények között', 'garden', 720, 1024],
  ['welcome', 'Entering the massage room', 'A masszázsszoba bejárata', 'rooms', 768, 1024],
  ['smiles', 'Smiles in the garden', 'Mosolyok a kertben', 'guests', 882, 1024],
  ['chairs', 'A quiet pair of chairs', 'Két kényelmes fotel', 'rooms', 1024, 810],
  ['friends-portrait', 'A garden photo for two', 'Közös fotó a kertben', 'guests', 750, 1024],
  ['water', 'Our fish pool', 'Halpedikűrös medencénk', 'fish', 1024, 788],
  ['reclining', 'A break in the massage chairs', 'Pihenés a masszázsfotelekben', 'rooms', 768, 1024],
  ['family', 'A moment by the fish pool', 'Pihenés a halas medence mellett', 'fish', 820, 1024],
  ['shower', 'A private shower', 'Saját zuhanyzó', 'rooms', 744, 1024],
  ['lounge-group', 'The lounge under the brick arch', 'Szalon a téglaboltozat alatt', 'guests', 1024, 640],
  ['spa', 'Taking a break on Váci Street', 'Pihenés a Váci utcában', 'fish', 836, 1024],
  ['door', 'A glimpse into room two', 'Pillantás a második szobába', 'rooms', 768, 1024],
  ['chairs-side', 'Two foot massage chairs', 'Két talpmasszázsfotel', 'rooms', 1024, 768],
  ['foot-bath', 'A group at the fish pools', 'Csoport a halas medencéknél', 'fish', 642, 1024],
  ['rest', 'Resting in the lounge', 'Pihenés a szalonban', 'rooms', 1014, 1024],
  ['friends', 'An afternoon by the pools', 'Délután a medencéknél', 'fish', 678, 1024]
];
const directions = [
  ['gateway','Váci utca 10','Váci utca 10.'],
  ['street','The street entrance','Az utcai bejárat'],
  ['passage','Follow the covered passage','Sétáljon végig az átjárón'],
  ['courtyard','Enter the courtyard','Lépjen be az udvarba'],
  ['stairs','Walk down the stairs','Menjen le a lépcsőn']
];
let filtered = gallery, album = gallery, current = 0;
const viewer = $('#viewer');
const narrowGallery = matchMedia('(max-width: 620px)');
const grid = $('#gallery-grid');
function renderGallery() {
  const columns = narrowGallery.matches ? 2 : small.matches ? 3 : 4;
  const rows = [];
  // Give every image in a row the same height without cropping a single frame.
  for (let i = 0; i < filtered.length;) {
    const remaining = filtered.length - i;
    const count = remaining === columns + 1 && columns > 2 ? columns - 1 : columns;
    const row = document.createElement('div');
    row.className = 'gallery-row';
    for (const [name, en, magyar, , width, height] of filtered.slice(i, i + count)) {
      const button = document.createElement('button');
      button.className = 'photo';
      button.dataset.photoOpen = name;
      button.style.flexGrow = width / height;
      button.innerHTML = '<img loading="lazy" decoding="async" width="'+width+'" height="'+height+'" src="'+photo(name)+'" alt="'+tr(en,magyar)+'"><span>'+icon('expand')+'</span>';
      row.append(button);
    }
    rows.push(row);
    i += count;
  }
  grid.replaceChildren(...rows);
}
const filters = $$('[data-filter]');
$('.more-photos').onclick = () => {
  if (filtered !== gallery) $('[data-filter="all"]').click();
};
filters.forEach(button => button.onclick = () => {
  const kind = button.dataset.filter;
  filtered = kind === 'all' ? gallery : gallery.filter(item => item[3] === kind);
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderGallery();
  animate(grid, [{opacity:.35, transform:'translateY(8px)'},{opacity:1, transform:'none'}],360);
});
small.addEventListener('change', renderGallery);
narrowGallery.addEventListener('change', renderGallery);
function showPhoto(index) {
  current = (index + album.length) % album.length;
  const [name,en,magyar] = album[current];
  const img = $('#full-photo');
  img.src = photo(name);
  img.alt = tr(en,magyar);
  const position = album === directions ? number(Math.floor(current/2)+1) : number(current+1)+' / '+album.length;
  $('figcaption').textContent = position+'　·　'+img.alt;
  animate(img, [{opacity:.3,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}]);
}
document.addEventListener('click', e => {
  const target = e.target.closest('[data-photo-open]');
  if (!target) return;
  album = target.closest('.way') ? directions : grid.contains(target) ? filtered : gallery;
  showPhoto(album.findIndex(row => row[0] === target.dataset.photoOpen));
  openDialog(viewer);
});
$('#previous').onclick = () => showPhoto(current-1);
$('#next').onclick = () => showPhoto(current+1);
swipe(viewer, delta => showPhoto(current+delta));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('#language-list').hidden) $('#language').focus();
    if (document.body.classList.contains('menu-open')) $('#nav-toggle').focus();
    languages(false);
    menu(false);
  }
  if (!viewer.open) return;
  if (e.key === 'ArrowLeft') showPhoto(current-1);
  if (e.key === 'ArrowRight') showPhoto(current+1);
});

// Both the price accordion and the quote use the same printed price pairs.
const categoryPhotos = {body:'vault',focus:'foot',fish:'water',nails:'chairs'};
function priceText(row, upper, factor = 1) {
  if (!row) return tr('On request','Érdeklődjön');
  const format = n => new Intl.NumberFormat(hu?'hu-HU':'en-GB',{maximumFractionDigits:2}).format(n*factor);
  const value = format(row[currency]) + (upper ? '–'+format(upper[currency]) : '');
  return currency === 1 ? value+' Ft' : (hu ? value+' €' : '€'+value);
}
function renderPrices(openIndex) {
  const list = $('#price-list');
  list.replaceChildren();
  treatments.forEach((item,id) => {
    if (item.category !== category) return;
    const details = document.createElement('details');
    details.name = 'spa-menu';
    details.dataset.id = id;
    const rate = priceText(item.prices[0],item.upper);
    const starting = item.prices.length > 1 ? tr('from '+rate, rate+'-tól') : rate;
    details.innerHTML = '<summary><strong>'+local(item.name)+'</strong><span>'+starting+'</span>'+icon('plus')+'</summary>';
    const options = document.createElement('div');
    options.className = 'service-prices';
    if (item.note) options.innerHTML = '<p>'+local(item.note)+'</p>';
    (item.prices.length ? item.prices : [null]).forEach((row,i) => {
      const button = document.createElement('button');
      button.dataset.book = id;
      button.dataset.option = i;
      const label = row?.[0] ? minutes(row[0]) + ' · ' + priceText(row) : tr('Request appointment','Időpontkérés');
      button.innerHTML = label+icon('diagonal');
      button.setAttribute('aria-label',tr('Book ','Foglalás – ')+local(item.name)+' · '+label);
      options.append(button);
    });
    details.append(options);
    if (openIndex !== undefined ? Number(openIndex) === id : list.childElementCount === 0) details.open = true;
    list.append(details);
  });
}
function chooseCategory(next) {
  category = next;
  $$('[data-category]').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.category===next)));
  $('#menu-img').src = photo(categoryPhotos[category]);
  animate($('#menu-img'),[{opacity:.5,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],750);
  renderPrices();
}
$$('[data-category]').forEach(btn => btn.onclick = () => chooseCategory(btn.dataset.category));
$$('[data-currency]').forEach(btn => btn.onclick = () => {
  currency = btn.dataset.currency === 'HUF' ? 1 : 2;
  $$('[data-currency]').forEach(item => item.setAttribute('aria-pressed', String(item===btn)));
  renderPrices($('#price-list details[open]')?.dataset.id ?? -1);
});

// Local booking request. No information is sent until the guest sends the SMS.
const form = $('#request');
const service = $('#service'), duration = $('#duration'), guests = $('#guests');
const room = $('#couples-room'), day = $('#date'), time = $('#time');
const selected = () => treatments[service.value];
function budapestNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(new Date());
  const byName = Object.fromEntries(parts.map(({type,value}) => [type,value]));
  return {date:byName.year+'-'+byName.month+'-'+byName.day, minutes:60*Number(byName.hour)+Number(byName.minute)};
}
function fillDuration(index = 0) {
  const options = selected().prices;
  duration.replaceChildren(...options.map(([n],i) => new Option(n?minutes(n):tr('Ask spa','Egyeztetés'), i)));
  if (!options.length) duration.add(new Option(tr('Ask spa','Egyeztetés'),0));
  duration.disabled = options.length < 2;
  duration.value = String(index);
}
function fillTimes() {
  const now = budapestNow();
  const old = time.value;
  day.min = now.date;
  const length = selected().prices[duration.value]?.[0] || 1;
  const options = [];
  for (let min=9*60;min+length<=21*60;min+=15) {
    if (day.value === now.date && min <= now.minutes) continue;
    const value = number(Math.floor(min/60))+':'+number(min%60);
    options.push(new Option(value,value));
  }
  const prompt = options.length ? tr('Select time','Időpont') : tr('Pick a later day','Másik nap');
  time.replaceChildren(new Option(prompt,''), ...options);
  if (options.some(o=>o.value===old)) time.value = old;
}
function discount() {
  if (Number(guests.value)>=4) return 15;
  return Number(guests.value)===2 && room.checked ? 20 : 0;
}
function updateQuote() {
  const count = Number(guests.value);
  room.parentElement.hidden = count !== 2;
  if (count !== 2) room.checked = false;
  const off = discount();
  const item = selected();
  const rate = item.prices[duration.value];
  const value = guests.validity.valid ? priceText(rate,item.upper,count*(100-off)/100) : '—';
  const offer = off===20 ? tr('Couples’ room','Páros szoba') : tr('Group booking','Csoportos foglalás');
  const label = off ? offer+' (−'+off+'%)' : tr('Estimated total','Várható végösszeg');
  $('#estimate').innerHTML = '<span>'+label+'</span><strong>'+value+'</strong>';
  $('#feedback').hidden = true;
}
function book(id = 0, option = 0, offer) {
  form.reset();
  service.replaceChildren(...treatments.map((item,i) => new Option(local(item.name),i)));
  service.value = id;
  fillDuration(option);
  guests.value = offer==='couple' ? 2 : offer==='group' ? 4 : 1;
  room.checked = offer==='couple';
  day.value = budapestNow().date;
  fillTimes();
  if (time.options.length === 1) {
    day.stepUp();
    fillTimes();
  }
  updateQuote();
  openDialog($('#booking'));
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-book]');
  if (button) book(Number(button.dataset.book), Number(button.dataset.option || 0), button.dataset.offer);
});
form.oninput = event => {
  if (event.target === service) fillDuration();
  if ([service,duration,day].includes(event.target)) fillTimes();
  updateQuote();
};
function requestMessage() {
  const row = selected().prices[duration.value];
  const howLong = row?.[0] ? ', '+minutes(row[0]) : '';
  const when = day.value+' '+time.value;
  const count = Number(guests.value);
  const name = local(selected().name);
  const extra = discount() === 20 ? tr(' We would like a couples’ room (20% off).',' Páros szobát kérünk (20% kedvezmény).') :
                discount() === 15 ? tr(' We would like the group offer (15% off).',' A csoportos ajánlatot kérjük (15% kedvezmény).') : '';
  return tr('Hello! I’d like to book '+name+howLong+' for '+count+(count===1?' guest':' guests')+' on '+when+'.'+extra+' Could you confirm availability and the price?',
    'Jó napot! Időpontot szeretnék kérni '+count+' főre. '+name+howLong+', '+when+'.'+extra+' Kérem, erősítsék meg az időpontot és az árat!');
}
function validRequest() {
  const now = budapestNow();
  day.min = now.date;
  const [h,m] = time.value.split(':').map(Number);
  if (day.value===now.date && h*60+m<=now.minutes) {
    fillTimes();
    $('#feedback').textContent = tr('That time has passed. Please select a new time.','Ez az időpont már elmúlt. Kérjük, válasszon másikat.');
    $('#feedback').hidden = false;
    return false;
  }
  return form.reportValidity();
}
form.onsubmit = event => {
  event.preventDefault();
  if (!validRequest()) return;
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const message = requestMessage();
  $('#feedback').textContent = message;
  $('#feedback').hidden = false;
  location.href = 'sms:+36305510999'+(apple?'&':'?')+'body='+encodeURIComponent(message);
};
$('#copy').onclick = async () => {
  if (!validRequest()) return;
  const message = requestMessage();
  try {
    await navigator.clipboard.writeText(message);
    $('#feedback').textContent = tr('Request copied. Send it to +36 30 551 0999 to ask for confirmation.','A kérés másolva. Küldje el a +36 30 551 0999 számra visszaigazolásért.');
  } catch {
    $('#feedback').textContent = message;
  }
  $('#feedback').hidden = false;
};

// Keep the original English copy in the markup for search and no-script visitors.
const translations = [];
for (const [attribute, target] of [['data-hu','textContent'],['data-label','aria-label'],['data-alt','alt']]) {
  for (const element of $$('['+attribute+']')) {
    const en = target==='textContent' ? element.textContent : element.getAttribute(target);
    const magyar = element.getAttribute(attribute);
    translations.push(() => {
      if (target==='textContent') element.textContent = tr(en,magyar);
      else element.setAttribute(target,tr(en,magyar));
    });
  }
}
function setLanguage(language, initial = false) {
  hu = language==='hu';
  document.documentElement.lang = language;
  translations.forEach(apply => apply());
  updateMusicControl();
  $('#language span').textContent = language.toUpperCase();
  $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === language)));
  showSlide(slide, !initial);
  setAutoPlay(autoPlay);
  renderPrices($('#price-list details[open]')?.dataset.id);
  renderGallery();
  languages(false);
  if (!initial) {
    $('#language').focus({preventScroll:true});
    try {localStorage.setItem('vaci10-lang',language)} catch {}
  }
}
$$('[data-lang]').forEach(btn => btn.onclick = () => setLanguage(btn.dataset.lang));
let initialLanguage = 'en';
try { if (localStorage.getItem('vaci10-lang') === 'hu') initialLanguage='hu' } catch {}
setLanguage(initialLanguage, true);

// Offer only durations and prices printed for the treatment that fits the preference.
const finder = $('#finder');
let matchKey = 'thai', matchMinutes = 30;
function recommend(key, min) {
  const item = treatments.find(entry => entry.key === key);
  const option = item.prices.find(row => row[0] === min) || item.prices[0];
  matchKey = key;
  matchMinutes = option[0];
  $$('[data-match]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.match === key)));
  const choices = $('#match-times');
  if (choices.dataset.key !== key) {
    choices.dataset.key = key;
    choices.replaceChildren(...item.prices.map(([length]) => {
      const button = document.createElement('button');
      button.dataset.min = length;
      button.onclick = () => recommend(matchKey, length);
      return button;
    }));
  }
  $$('[data-min]').forEach(button => {
    button.textContent = minutes(button.dataset.min);
    button.setAttribute('aria-pressed', String(Number(button.dataset.min) === matchMinutes));
  });
  const result = $('#match');
  result.innerHTML = '<div><h3>'+local(item.name)+'</h3><strong>'+priceText(option)+'</strong></div><p>'+local(item.note)+'</p>';
  animate(result,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],350);
  $('#finder-book').onclick = () => {
    finder.close();
    book(treatments.indexOf(item), item.prices.indexOf(option));
  };
}
$$('[data-match]').forEach(button => button.onclick = () => recommend(button.dataset.match,matchMinutes));
$('#find-treatment').onclick = () => {
  recommend(matchKey,matchMinutes);
  openDialog(finder);
};
