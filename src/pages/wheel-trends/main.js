import './style.css';

const references = [
  { title:'Split-spoke · Brushed bronze', style:'split', note:'A crisp split-spoke face with a warm metallic finish.', image:'https://incurvewheels.com/wp-content/uploads/2025/06/g80-m3-competition-forged-wheels-incurve-at1-y50-1-piece-bmw-pic-5.webp', source:'https://incurvewheels.com/portfolio-item/g80-m3-competition-forged-wheels-incurve-at1-y50-1-piece-bmw/' },
  { title:'Technical multi-spoke · Satin black', style:'multi', note:'Fine spokes and a compact motorsport profile.', image:'https://europeanautosource.com/cdn/shop/articles/EAS02091.jpg?v=1738283035&width=1920', source:'https://europeanautosource.com/blogs/news/mv-forged-mvf-5-rotary-forged-wheel-bmw-g87-m2' },
  { title:'Split-spoke · Brushed silver', style:'split', note:'A lightweight visual language with open spoke windows.', image:'https://cdn.shopify.com/s/files/1/0372/7015/9495/files/body-9996-f90-m5c-with-csf1-v3.jpg?v=1783357489', source:'https://lf-ind.com/pages/bmw-m5-e60-f10-f90-fitment-guide' },
  { title:'Concave multi-spoke · Bronze', style:'concave', note:'A sculpted centre profile with a strong concave transition.', image:'https://cdn.shopify.com/s/files/1/0372/7015/9495/files/254e6f998db2948c13cecab136cd4bc5_1024x1024.png?format=webp', source:'https://lf-ind.com/pages/bmw-m3-g80-m4-g82-fitment-guide' },
  { title:'Mesh · Bright silver', style:'mesh', note:'A fine mesh pattern with a restrained polished finish.', image:'https://i.imgur.com/OpfdI4X.jpg', source:'https://g80.bimmerpost.com/forums/showthread.php?t=2145563' },
  { title:'Classic mesh · Polished lip', style:'mesh', note:'A layered mesh face paired with a bright outer lip.', image:'https://cdn.shopify.com/s/files/1/2141/1565/files/54725715247_072c16565f_o.png?v=1755482187', source:'https://mkmotorsports.com.au/blogs/featured-rides/mk-motorsports-g82-m4-x-custom-bbs-motorsport-e88' },
  { title:'Y-spoke · Motorsport gold', style:'y', note:'Five strong branches create an open, purposeful face.', image:'https://rk-online2020.net/cdn/shop/files/98baf15b-dd97-4001-9f97-134100036aca_2.jpg?v=1773161792&width=1920', source:'https://rk-online2020.net/' },
  { title:'Multi-spoke · Bronze', style:'multi', note:'A dense spoke layout with a warm satin surface.', image:'https://img.kleinanzeigen.de/api/v1/prod-ads/images/f3/f34af5b9-9ba4-4f0a-ae43-7065190a9c90?rule=%24_59.AUTO', source:'https://www.kleinanzeigen.de/s-anzeige/wheelforce-he-1-ff-21-zoll-felgen-bmw-m5-f90-competition-m8-f92/2406961845-223-1819' },
  { title:'Multi-spoke · Gloss black', style:'multi', note:'A monochrome multi-spoke design for a low-key street setup.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/green-bmw-m5-f90-vossen-hf2-gloss-black-wheels-37.gif', source:'https://www.wheelsperformance.com/green-bmw-m5-f90-vossen-hf2-gloss-black-wheels.html' },
  { title:'Y-spoke · Brushed clear', style:'y', note:'A clean five-spoke arrangement with a machined surface.', image:'https://bcforged-na.com/wp-content/uploads/2023/08/bc-forged-na-carls-bmw-g80-m3-20-hca165S-5449.jpg', source:'https://bcforged-na.com/project/carls-bmw-g80-m3-20-hca165s/' },
  { title:'Split five-spoke · Gold', style:'split', note:'A compact split-five layout with side-milled spoke details.', image:'https://m3-parts.com/cdn/shop/files/gold_wheels_G80_bmw_g80_m3_apex_wheels_vs-5rs_jpg.webp?v=1741470155', source:'https://m3-parts.com/products/bmw-20-inch-apex-wheels-vs-5rs-5x112' },
  { title:'Deep concave · Satin black', style:'concave', note:'A five-spoke face with pronounced depth and a dark finish.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/bmw-m3-g80-vossen-hf-5-satin-black-2.gif', source:'https://www.wheelsperformance.com/bmw-m3-g80-vossen-hf-5-gloss-black.html' },
  { title:'Modular multi-spoke · Gold', style:'multi-piece', note:'A layered construction with visible perimeter hardware.', image:'https://wheelfront.com/wp-content/uploads/formidable/8/bmw-g82-m4-with-gold-bc-forged-hcs21s-wheels-2-1.jpeg', source:'https://wheelfront.com/cars/bmw-m4-g82-tanzanite-blue-bc-forged-hcs21s/' },
  { title:'Split-spoke · Satin black', style:'split', note:'A precise split-spoke layout with a dark technical finish.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/bmw-m3-g80-vossen-hf-7-satin-black-1.gif', source:'https://www.wheelsperformance.com/bmw-m3-g80-vossen-hf-7-satin-black.html' },
  { title:'Y-spoke · Gloss black', style:'y', note:'A direct, motorsport-inspired spoke structure.', image:'https://tagmotorsports.com/media/gallery/photocache/w750x/Import/BMW/G80_M3_HRE_P101_KW_HAS/BMW_M3_Comp_G80_HRE_KW_NEW_03.jpg', source:'https://tagmotorsports.com/gallery/g80-bmw-m3-on-kw-has-suspension-hre-p101.html' },
  { title:'Technical multi-spoke · Anthracite', style:'multi', note:'A lightweight multi-spoke face in a dark metallic finish.', image:'https://cdn.sanity.io/images/c8ihu5xk/production/fbe60138d089c2db95f144f26500e6912edf4e17-6720x4480.jpg?fit=min&fm=webp&q=80&w=2880', source:'https://apexwheels.com/gallery/bmw/m3/g80/bmw-m3-19-vs-5rs-anthracite-1761' },
  { title:'Classic mesh · Brushed silver', style:'mesh', note:'An intricate mesh face with a polished outer edge.', image:'https://cdn.shopify.com/s/files/1/0562/3450/8468/files/EAS08739.jpg?v=1758668630', source:'https://europeanautosource.com/blogs/news/bmw-e92-m3-bbs-wheels-nitron-suspension' },
  { title:'Split-spoke · Graphite', style:'split', note:'A compact, angular spoke design for track-oriented builds.', image:'https://wheelfront.com/wp-content/uploads/formidable/8/BMW-F80-M3-Forgeline-GS1R-wheels-2.jpg', source:'https://wheelfront.com/cars/bmw-m3-f80-red-forgeline-gs1r/' },
  { title:'Technical multi-spoke · Polished', style:'multi', note:'A close-spaced multi-spoke design with a bright machined face.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/bmw-m3-g80-hre-s104sc-forged-wheels-42.gif', source:'https://www.wheelsperformance.com/bmw-m3-g80-hre-s104sc-forged-wheels.html' },
  { title:'Split-spoke · Satin clear', style:'split', note:'A sharp, modern split-spoke face with a subtle clear finish.', image:'https://wheelcore.ru/upload/iblock/85a/p5y8vt6rsh17pre2m4jhzfgtozguu3y1.jpg', source:'https://wheelcore.ru/gallery/bmw-g80-m3/6187/' },
  { title:'Multi-spoke · Bronze clear', style:'multi', note:'A refined multi-spoke profile with a warm metallic tone.', image:'https://cimg5.ibsrv.net/gimg/www.6speedonline.com-vbulletin/1024x684/20550061018_b8411097c3_b_8ff4f6ebd4e824f0ac501868626a57ec831c90a9.jpg', source:'https://www.6speedonline.com/forums/bmw-m/371930-full-bmw-f80-m3-build-velosdesignwerks.html' },
  { title:'Mesh · Polished silver', style:'mesh', note:'A classic mesh structure with a bright machined finish.', image:'https://live.staticflickr.com/65535/48910223667_87063e52dd_b.jpg', source:'https://www.flickr.com/photos/europeanautosource/48910223667/' },
  { title:'Classic multi-spoke · Bronze', style:'multi', note:'A heritage-inspired multi-spoke face in a warm finish.', image:'https://cdn.shopify.com/s/files/1/0030/9284/0494/articles/454E8DA0-5F6D-4A80-BFF0-F27662676EE0.jpg?v=1653111329', source:'https://www.hkptuning.com/blogs/news/fire-orange-bmw-g80-m3-on-hre-classic-300-s-hotter-than-arizona-summers' },
  { title:'Technical mesh · Silver', style:'mesh', note:'A precise, tightly woven mesh layout.', image:'https://wheelcore.ru/upload/iblock/858/2wntusgp3zoqmivysfqkv8y2dx0k9v48.jpg', source:'https://wheelcore.ru/gallery/bmw-m3-g80-competition/4487/' },
  { title:'Classic multi-spoke · Brushed clear', style:'multi', note:'A polished multi-spoke face with a deep, sculpted centre.', image:'https://wheelsboutique.com/wp-content/uploads/2023/11/53336643613.jpg', source:'https://wheelsboutique.com/gallery/bmw-g80-m3-competition-on-hre-classic-300' },
  { title:'Split-spoke · Gloss black', style:'split', note:'A sharp, open split-spoke design with a dark finish.', image:'https://autobahn-thailand-prod.s3.ap-southeast-1.amazonaws.com/tiny_editor/fsb75iTB2VDsqeW6ZP52VSeaYdiLN0wANF0H3ypc.jpg', source:'https://autobahnthailand.com/article/bmw-m4-g82-x-brixton-forged-cm5-rs/' },
  { title:'Classic mesh · Bright silver', style:'mesh', note:'A bright, multi-piece mesh layout with a polished lip.', image:'https://cdn.shopify.com/s/files/1/2141/1565/files/54948997121_ba76c69582_o.png?v=1764888970', source:'https://mkmotorsports.com.au/ja/blogs/featured-rides/bbs-lm-r-x-g82-m4' },
  { title:'Deep concave · Royal gold', style:'concave', note:'A deep concave face with a bold metallic finish.', image:'https://bcforged.com.tw/zh-tw/upload_image/gallery/gallery_41132.jpg', source:'https://bcforged.com.tw/zh-tw/gallery.php?c=2' },
  { title:'Multi-spoke · Satin black', style:'multi', note:'A modern multi-spoke layout with restrained dark detailing.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/bmw-m3-g80-hre-300-classic-1.gif', source:'https://www.wheelsperformance.com/bmw-m3-g80-hre-300-classic.html' },
  { title:'Classic mesh · Polished', style:'mesh', note:'A timeless mesh arrangement with a bright outer rim.', image:'https://armotorwerkzshop.com/cdn/shop/files/DSC3444_750x.jpg?v=1737598357', source:'https://armotorwerkzshop.com/products/20-ar-signature-bbs-lm-for-bmw-g87-m2' },
];

const grid = document.querySelector('#wheel-trends-grid');
const hero = document.querySelector('.wheel-trends-hero');
const heroImage = document.body.dataset.heroImage;
if (hero && heroImage) hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.56),rgba(0,0,0,.08)),url(\"' + heroImage + '\")';
const filters = [...document.querySelectorAll('[data-filter]')];
const resultLabel = document.querySelector('#wheel-trends-result-label');
const resultCount = document.querySelector('#wheel-trends-result-count');
const styleNames = { split:'SPLIT-SPOKE', multi:'MULTI-SPOKE', y:'Y-SPOKE', mesh:'MESH', concave:'DEEP CONCAVE', 'multi-piece':'MULTI-PIECE' };
filters.forEach((button) => {
  const key = button.dataset.filter;
  const sample = key === 'all' ? references[0] : references.find((item) => item.style === key);
  const image = button.querySelector('.wheel-trends-filter__image');
  if (image && sample) image.style.backgroundImage = 'url("' + sample.image + '")';
  const count = references.filter((item) => key === 'all' || item.style === key).length;
  const countLabel = button.querySelector('.wheel-trends-filter__count');
  if (countLabel) countLabel.textContent = String(count).padStart(2, '0') + ' REFERENCES';
});

function render(filter = 'all') {
  const items = filter === 'all' ? references : references.filter((item) => item.style === filter);
  grid.replaceChildren();
  if (resultLabel) resultLabel.textContent = filter === 'all' ? 'ALL DESIGN REFERENCES' : (styleNames[filter] || filter.toUpperCase()) + ' REFERENCES';
  if (resultCount) resultCount.textContent = String(items.length).padStart(2, '0') + ' BUILDS';
  items.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'wheel-trends-card';
    const imageLink = document.createElement('a');
    imageLink.className = 'wheel-trends-card__image';
    imageLink.href = item.source;
    imageLink.target = '_blank';
    imageLink.rel = 'noopener noreferrer';
    imageLink.setAttribute('aria-label', 'Open original real-world wheel reference');
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = 'BMW M Series aftermarket wheel setup: ' + item.title;
    image.loading = index < 6 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => {
      imageLink.classList.add('is-unavailable');
      imageLink.replaceChildren();
      imageLink.setAttribute('aria-label', 'Reference image unavailable; open source case');
    });
    imageLink.append(image);
    const meta = document.createElement('div');
    meta.className = 'wheel-trends-card__meta';
    const style = document.createElement('span');
    style.textContent = item.style.replace('-', ' ').toUpperCase();
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    meta.append(style, number);
    const title = document.createElement('h3');
    title.textContent = item.title;
    const note = document.createElement('p');
    note.textContent = item.note;
    const source = document.createElement('a');
    source.className = 'wheel-trends-card__source wheel-trends-card__customise';
    const customisation = new URLSearchParams({
      vehicleMake: 'BMW',
      vehicleModel: 'M Series',
      referenceStyle: item.title,
      referenceCategory: item.style,
      referenceImage: item.image,
      referenceSource: item.source
    });
    source.href = '/customize/?' + customisation.toString();
    source.textContent = 'Start OURANOS Customisation';
    const body = document.createElement('div');
    body.className = 'wheel-trends-card__body';
    const actions = document.createElement('div');
    actions.className = 'wheel-trends-card__actions';
    const sourceLabel = document.createElement('a');
    sourceLabel.className = 'wheel-trends-card__source';
    sourceLabel.href = item.source;
    sourceLabel.target = '_blank';
    sourceLabel.rel = 'noopener noreferrer';
    sourceLabel.textContent = 'View original build';
    actions.append(sourceLabel, source);
    body.append(meta, title, note, actions);
    card.append(imageLink, body);
    grid.append(card);
  });
}

filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => {
    const active = item === button;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  render(button.dataset.filter);
}));

render();
