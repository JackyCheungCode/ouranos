import { castProducts } from './demo-products.js';
let catalogueProducts = castProducts;
import { attachProductPagination } from '../../components/product-pagination.js';
import { attachFilterDrawer } from '../../components/filter-drawer.js';
import './style.css';
import { getActiveVehicle, productMatchesVehicle, subscribeToVehicleChanges } from '../../features/vehicle-fitment/vehicle-context.js';

const grid=document.querySelector('#wheels-grid');
const count=document.querySelector('#product-count');
const empty=document.querySelector('#wheels-empty');
const modelFilter=document.querySelector('#filter-model');
const diameterFilter=document.querySelector('#filter-diameter');
const sortSelect=document.querySelector('#sort-products');
const pagination=attachProductPagination(grid,{pageSize:12,label:'Cast wheel products'});

function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function card(product){
  const stockStatus=product.stock_status||(Number(product.stock)>0?'in_stock':'out_of_stock');
  const minimumOrder=product.minimum_order_qty||(stockStatus==='in_stock'?1:100);
  const specs=product.preview.map(([label,value])=>'<div class="wheel-card__spec"><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>').join('');
  return '<article class="wheels-product-card" data-product="'+escapeHtml(product.id)+'">'
    +'<div class="wheel-card__image"><img src="'+escapeHtml(product.image)+'" alt="'+escapeHtml(product.brand||'BBS')+' '+escapeHtml(product.model)+' cast wheel" width="900" height="900" loading="lazy" decoding="async"></div>'
    +'<div class="wheel-card__body"><div><p class="wheel-card__eyebrow">'+escapeHtml(product.family)+'</p><h3 class="wheel-card__title">'+escapeHtml(product.model)+' <span>'+escapeHtml(product.part)+'</span></h3><p class="wheel-card__design">'+escapeHtml(product.finish)+'</p></div>'
    +'<div class="wheel-card__specs">'+specs+'</div>'
    +'<div class="wheel-card__stock"><div class="wheel-card__stock-main"><span>Availability</span><strong>'+(stockStatus==='in_stock'?'In stock · '+escapeHtml(product.stock)+' pcs':stockStatus==='made_to_order'?'Made to order':'Out of stock')+'</strong></div><small class="wheel-card__minimum-order">Minimum order · '+escapeHtml(minimumOrder)+' pcs</small></div>'
    +'<div class="wheel-card__actions"><p-button href="/wheel-product/?type=cast&id='+encodeURIComponent(product.id)+'" variant="primary">DISCOVER</p-button><p-button href="/wheel-enquiry/?type=cast&id='+encodeURIComponent(product.id)+'&model='+encodeURIComponent(product.part)+'&stock='+encodeURIComponent(product.stock)+'" variant="secondary">ENQUIRE</p-button></div></div></article>';
}
function render(){
  const model=modelFilter.value || 'all';
  const diameter=diameterFilter.value || 'all';
  const sort=sortSelect.value || 'featured';
  const activeVehicle = getActiveVehicle();
  let items=catalogueProducts.filter(p=>(model==='all'||p.model===model)&&(diameter==='all'||p.diameter===diameter||(p.specs||[]).some(spec=>String(spec.diameter_in)===diameter))&&productMatchesVehicle(p, activeVehicle));
  const vehicleStatus = document.querySelector('#cast-vehicle-status');
  if (vehicleStatus) {
    vehicleStatus.hidden = !activeVehicle;
    vehicleStatus.textContent = activeVehicle
      ? 'Vehicle filter: ' + [activeVehicle.yearName, activeVehicle.makeName, activeVehicle.modelName].filter(Boolean).join(' ') + ' · matching available factory diameter / PCD references'
      : '';
  }
  if(sort==='az')items.sort((a,b)=>(a.model+' '+a.part).localeCompare(b.model+' '+b.part));
  if(sort==='stock')items.sort((a,b)=>b.stock-a.stock);
  grid.innerHTML=items.map(card).join('');
  grid.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.src='/images/wheel-placeholder.svg';},{once:true}));
  count.textContent=items.length+' products';
  empty.hidden=items.length>0;
  grid.hidden=items.length===0;
  pagination.refresh({ resetPage: true });
}
const filterDrawer = attachFilterDrawer({
  content: document.querySelector('.wheels-filters'),
  controls: [modelFilter, diameterFilter],
  mount: document.querySelector('.wheels-catalogue__meta'),
  defaults: { 'filter-model': 'all', 'filter-diameter': 'all' },
  onApply: render,
});
sortSelect.addEventListener('change', render);
async function loadPublishedCatalogue(){
  try{
    const response=await fetch('/api/products?type=cast&limit=100',{cache:'no-store'});
    if(!response.ok)return;
    const data=await response.json();
    if(!Array.isArray(data.products)||!data.products.length)return;
    catalogueProducts=data.products.map(product=>{
      const specs=product.specs||[];
      const first=specs[0]||{};
      const preview=[
        first.diameter_in?['Diameter',String(first.diameter_in)+'″']:null,
        first.width_in?['Width',String(first.width_in)+'J']:null,
        first.pcd_holes&&first.pcd_mm?['Bolt pattern',String(first.pcd_holes)+' × '+String(first.pcd_mm)]:null,
        first.offset_mm!==null&&first.offset_mm!==undefined?['Offset','ET'+String(first.offset_mm)]:null,
        first.center_bore_mm?['Centre bore',String(first.center_bore_mm)+' mm']:null,
      ].filter(Boolean);
      return {
        ...product,
        brand:'OURANOS',
        part:first.sku||product.model,
        family:product.design||'Cast alloy',
        finish:product.finish||first.finish_code||'Finish to be confirmed',
        image:product.image_url||'/images/wheel-placeholder.svg',
        diameter:first.diameter_in?String(first.diameter_in):'',
        preview,
        stock:Number(product.stock_quantity||0),
      };
    });
    const models=[...new Set(catalogueProducts.map(product=>product.model).filter(Boolean))];
    const diameters=[...new Set(catalogueProducts.flatMap(product=>(product.specs||[]).map(spec=>spec.diameter_in).filter(Boolean).map(String)))].sort((a,b)=>Number(a)-Number(b));
    const fillOptions=(control,values,label)=>{
      control.replaceChildren();
      const all=document.createElement('p-select-option');
      all.value='all';all.textContent=label;control.append(all);
      values.forEach(value=>{const option=document.createElement('p-select-option');option.value=value;option.textContent=value;control.append(option);});
      control.value='all';
    };
    fillOptions(modelFilter,models,'All models');
    fillOptions(diameterFilter,diameters, 'All sizes');
    filterDrawer.refresh();
    render();
  }catch{
    // Keep the existing reference catalogue visible if the public catalogue API is unavailable.
  }
}
render();
loadPublishedCatalogue();
subscribeToVehicleChanges(() => render());
document.documentElement.dataset.castCatalogueReady='true';
