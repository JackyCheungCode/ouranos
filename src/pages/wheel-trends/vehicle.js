import './style.css';

const body = document.body;
const make = body.dataset.vehicleMake || 'BMW';
const model = body.dataset.vehicleModel || 'M Series';
const source = body.dataset.galleryUrl || '';
const imageUrl = body.dataset.heroImage || '';
const grid = document.querySelector('#wheel-trends-grid');
const hero = document.querySelector('.wheel-trends-hero');

if (hero && imageUrl) {
  hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.68),rgba(0,0,0,.12)),url("' + imageUrl + '")';
}

const sourceCard = document.createElement('article');
sourceCard.className = 'wheel-trends-card';
const imageLink = document.createElement('a');
imageLink.className = 'wheel-trends-card__image';
imageLink.href = source || '#';
imageLink.target = '_blank';
imageLink.rel = 'noopener noreferrer';

if (imageUrl) {
  const image = document.createElement('img');
  image.src = imageUrl;
  image.alt = make + ' ' + model + ' representative vehicle';
  image.loading = 'eager';
  image.decoding = 'async';
  image.referrerPolicy = 'no-referrer';
  image.addEventListener('error', () => imageLink.classList.add('is-unavailable'));
  imageLink.append(image);
} else {
  imageLink.classList.add('is-unavailable');
}

const meta = document.createElement('div');
meta.className = 'wheel-trends-card__meta';
const category = document.createElement('span');
category.textContent = 'SOURCE BUILD GALLERY';
const total = document.createElement('span');
total.textContent = 'CASE COUNT NOT YET VERIFIED';
meta.append(category, total);

const title = document.createElement('h3');
title.textContent = make + ' ' + model + ' documented wheel installations';
const note = document.createElement('p');
note.textContent = 'The source gallery contains real vehicle installations. Individual wheel models must be deduplicated and each build verified before being counted toward the 30-model recommendation requirement.';
const link = document.createElement('a');
link.className = 'wheel-trends-card__source';
link.href = source || '#';
link.target = '_blank';
link.rel = 'noopener noreferrer';
link.textContent = 'Open original build references';

sourceCard.append(imageLink, meta, title, note, link);
if (grid) grid.append(sourceCard);

const detail = document.createElement('p');
detail.className = 'wheel-trends-disclaimer';
detail.textContent = 'This page is being prepared from documented real-world installations. No wheel model is counted until its distinct model identity and original vehicle build evidence have been checked. Gallery counts are not equivalent to unique wheel-model counts.';
if (grid) grid.after(detail);
