import './style.css';

const body = document.body;
const make = body.dataset.vehicleMake || 'BMW';
const model = body.dataset.vehicleModel || 'M Series';
const source = body.dataset.galleryUrl || 'https://ouranos.xg-y.workers.dev/wheel-trends/';
const count = body.dataset.galleryCount || '30 curated references';
const imageUrl = body.dataset.heroImage || '';
const grid = document.querySelector('#wheel-trends-grid');
const hero = document.querySelector('.wheel-trends-hero');
if (hero && imageUrl) hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.62),rgba(0,0,0,.08)),url(\"' + imageUrl + '\")';
const hero = document.querySelector('.wheel-trends-hero');
if (hero && imageUrl) hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.68),rgba(0,0,0,.12)),url("' + imageUrl + '")';

const sourceCard = document.createElement('article');
sourceCard.className = 'wheel-trends-card';
const imageLink = document.createElement('a');
imageLink.className = 'wheel-trends-card__image';
imageLink.href = source; imageLink.target = '_blank'; imageLink.rel = 'noopener noreferrer';
if (imageUrl) {
  const image = document.createElement('img');
  image.src = imageUrl; image.alt = make + ' ' + model + ' real-world aftermarket wheel installation';
  image.loading = 'eager'; image.decoding = 'async'; image.referrerPolicy = 'no-referrer';
  image.addEventListener('error', () => imageLink.classList.add('is-unavailable'));
  imageLink.append(image);
} else {
  imageLink.classList.add('is-unavailable');
}
const meta = document.createElement('div'); meta.className = 'wheel-trends-card__meta';
const category = document.createElement('span'); category.textContent = 'REAL-WORLD BUILDS';
const total = document.createElement('span'); total.textContent = count.toUpperCase();
meta.append(category,total);
const title = document.createElement('h3'); title.textContent = make + ' ' + model + ' wheel gallery';
const note = document.createElement('p'); note.textContent = 'Open the documented source collection to explore individual vehicles, wheel designs and available build specifications.';
const link = document.createElement('a'); link.className = 'wheel-trends-card__source'; link.href = source; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Explore original build references';
sourceCard.append(imageLink,meta,title,note,link); grid.append(sourceCard);

const detail = document.createElement('p');
detail.className = 'wheel-trends-disclaimer';
detail.textContent = 'This hub currently links to the source gallery rather than presenting individual source images as OURANOS-curated cards. Source build counts vary by model and are not a statement of verified OURANOS fitment.';
grid.after(detail);
