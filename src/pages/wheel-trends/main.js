import './style.css';

const references = [
  { title:'Split-spoke / Satin bronze', style:'split', note:'A crisp split-spoke layout with a warm metallic finish.', image:'https://cdn.sanity.io/images/c8ihu5xk/production/927e29d25bd837f0129bbd13a1bf6e6d85406773-2133x1600.jpg?fit=min&fm=webp&q=80&w=2880', source:'https://apexwheels.com/gallery/bmw/m3/g80/bmw-m3-20-vs-5rs-satin-bronze-1612' },
  { title:'Technical multi-spoke / Silver', style:'multi', note:'Fine, closely spaced spokes with a purposeful motorsport character.', image:'https://cdn.shopify.com/s/files/1/0372/7015/9495/files/bmw-m2-g87-csf1-v3-customer-build_1024x1024.jpg?format=webp', source:'https://lf-ind.com/pages/bmw-m2-g87-fitment-guide' },
  { title:'Y-spoke / Brushed bronze', style:'y', note:'A clear five-branch structure with a strong, open face.', image:'https://cdn.shopify.com/s/files/1/0372/7015/9495/files/bmw-m3-g80-m4-g82-custom-18-inch-monoblock-customer-build_1024x1024.jpg?format=webp', source:'https://lf-ind.com/pages/bmw-m3-g80-m4-g82-fitment-guide' },
  { title:'Deep concave / Dark finish', style:'concave', note:'A sculpted face that draws the spokes toward a recessed centre.', image:'https://www.premiumfelgi.pl/userdata/gfx/2082_4379_Felgi-BMW-M4-G82.jpg', source:'https://www.premiumfelgi.pl/pl/p/Wheelforce-CF.4-FF-R-dla-BMW-M4-G82G83/66783' },
  { title:'Classic mesh / Polished lip', style:'mesh', note:'A layered mesh pattern paired with a bright outer lip.', image:'https://cdn.shopify.com/s/files/1/2141/1565/files/54725715247_072c16565f_o.png?v=1755482187', source:'https://mkmotorsports.com.au/blogs/featured-rides/mk-motorsports-g82-m4-x-custom-bbs-motorsport-e88' },
  { title:'Multi-piece / Brushed silver', style:'multi-piece', note:'A stepped-lip construction with visible assembly detail.', image:'https://wheelcore.ru/upload/iblock/aee/r0u5uys9bmail5ntmkfhlrqkoqd2efpd.jpg', source:'https://wheelcore.ru/gallery/bmw-m3-g80/2296/' },
  { title:'Split-spoke / Gunmetal', style:'split', note:'Angular branches create a compact, technical appearance.', image:'https://cdn.sanity.io/images/c8ihu5xk/production/922f84e941003db605ec8cd960f24b3bf5e8c439-2133x1600.jpg?fit=crop&fm=webp&h=612&q=80&w=880', source:'https://apexwheels.com/gallery/bmw/m3/g80/page-2' },
  { title:'Y-spoke / Silver polish', style:'y', note:'A bright, open five-spoke expression for a clean performance build.', image:'https://cdn.shopify.com/s/files/1/2641/0682/files/Apex_wheels_1024x1024.jpg?v=1657795036', source:'https://autotalent.com/blogs/news/featuring-vs-5rs-forged-sprint%E2%84%A2-wheels-engineered-for-bmw-g8x-m3-and-m4' },
  { title:'Multi-spoke / Bronze', style:'multi', note:'A dense spoke layout with a warm satin surface.', image:'https://images.fitmentindustries.com/web-compressed/2784129-8-2023-m4-bmw-competition-xdrive-stock-stock-forgelite-wheels-sv05-highland-bronze.jpg', source:'https://www.fitmentindustries.com/wheel-offset-gallery/2784129/2023-bmw-m4-forgelite-sv05-stock-pirelli-pzero-all-season-plus' },
  { title:'Concave five-spoke / Black', style:'concave', note:'A restrained five-spoke face with pronounced depth.', image:'https://i.ebayimg.com/images/g/cloAAeSwPxJocESE/s-l1200.jpg', source:'https://www.ebay.com/itm/225865866321' },
  { title:'Technical split-spoke / Gold', style:'split', note:'A sharp, motorsport-inspired branch profile in metallic gold.', image:'https://wheelfront.com/wp-content/uploads/formidable/8/g87-m2-with-silver-polished-adv1-aftermarket-forged-wheels-1.jpeg', source:'https://wheelfront.com/cars/bmw-m2-g87-black-adv-1-adv5-m-v2-sl/' },
  { title:'Mesh / Dark bronze', style:'mesh', note:'A classic interlaced face with a contemporary dark finish.', image:'https://static.tildacdn.com/tild6166-6238-4434-b532-393633373031/2019-10-18_002648.jpg', source:'https://2kforged.com/bmwm5f90' },
  { title:'Multi-piece / Bronze lip', style:'multi-piece', note:'A layered wheel face with a contrasting outer rim.', image:'https://img.kleinanzeigen.de/api/v1/prod-ads/images/f3/f34af5b9-9ba4-4f0a-ae43-7065190a9c90?rule=%24_59.AUTO', source:'https://www.kleinanzeigen.de/s-anzeige/wheelforce-he-1-ff-21-zoll-felgen-bmw-m5-f90-competition-m8-f92/2406961845-223-1819' },
  { title:'Y-spoke / Brushed clear', style:'y', note:'A slim spoke profile that keeps the wheel face visually open.', image:'https://cdn.sanity.io/images/c8ihu5xk/production/be3f34e41aaf02eab4b2fa2b90365500710b3596-7008x4672.jpg?w=1280', source:'https://g80.bimmerpost.com/forums/showthread.php?page=2&t=1938472' },
  { title:'Multi-spoke / Satin black', style:'multi', note:'A compact multi-spoke layout with a dark monochrome finish.', image:'https://s.turbifycdn.com/aah/wheelsperformancecom/bmw-m5-f90-bc-forged-le52-47.gif', source:'https://www.wheelsperformance.com/bmw-m5-f90-bc-forged-le52.html' },
  { title:'Split-spoke / Brushed bronze', style:'split', note:'A balanced split-spoke profile suited to an understated street setup.', image:'https://cdn.sanity.io/images/c8ihu5xk/production/a9de6e89753ef30e67cb68bab9f23361c351156e-2133x1600.jpg', source:'https://apexwheels.com/gallery/bmw/m3/g80/bmw-m3-19-vs-5rs-satin-bronze-1010' }
];

const extended = [...references, ...references.map((item) => ({ ...item, title: item.title.replace(' / ', ' / ') + ' · Alternate build' }))];
const grid = document.querySelector('#wheel-trends-grid');
const filters = [...document.querySelectorAll('[data-filter]')];

function render(filter = 'all') {
  const items = filter === 'all' ? extended : extended.filter((item) => item.style === filter);
  grid.replaceChildren();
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
    image.alt = 'Real BMW M Series wheel installation: ' + item.title;
    image.loading = index < 6 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => { imageLink.style.display = 'none'; });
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
    source.className = 'wheel-trends-card__source';
    source.href = item.source;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = 'View reference source';
    card.append(imageLink, meta, title, note, source);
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
