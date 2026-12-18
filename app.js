const home = document.querySelector('.home-view');
const detail = document.querySelector('#detail');
const content = document.querySelector('#detail-content');
const themeToggle = document.querySelector('.theme-toggle');
const sidebar = document.querySelector('.sidebar');
const sidebarBackdrop = document.querySelector('.sidebar-backdrop');
const sidebarTriggers = document.querySelectorAll('.sidebar-trigger');
function setSidebarOpen(open){
  sidebar.hidden = !open;
  sidebarBackdrop.hidden = !open;
  document.body.classList.toggle('sidebar-open', open);
  sidebarTriggers.forEach(button => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? '關閉側邊欄' : '開啟側邊欄');
    button.textContent = open ? '×' : '+';
  });
}
sidebarTriggers.forEach(button => button.addEventListener('click', () => setSidebarOpen(sidebar.hidden)));
document.querySelector('.sidebar-close').addEventListener('click', () => setSidebarOpen(false));
sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
document.addEventListener('keydown', event => { if(event.key === 'Escape' && !sidebar.hidden) setSidebarOpen(false); });
function updateThemeButton(){
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.innerHTML = `${dark ? 'Light mode' : 'Dark mode'} <span>↗</span>`;
  themeToggle.setAttribute('aria-label', dark ? '切換淺色模式' : '切換深色模式');
  themeToggle.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#151515' : '#ffffff';
}
updateThemeButton();
themeToggle.addEventListener('click', () => {
  document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('knsi-theme', document.documentElement.dataset.theme); } catch {}
  updateThemeButton();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  try { if (localStorage.getItem('knsi-theme')) return; } catch {}
  document.documentElement.dataset.theme = event.matches ? 'dark' : 'light';
  updateThemeButton();
});
const placeParents = {};
let currentRoute = '';
let materialsData;
let projectsData;
const infoEntries = {
  'info/kyoto': {group:'Info',name:'京都（きょうと）／Kyoto',no:'CITY INFO 01',title:'巷弄裡的香氣與日常。',lead:'這趟留給京都的，不只是經典寺社，而是街區的日常氣味、店舖與夜晚。',image:'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',alt:'京都街道',body:`<p>早晨去貴船神社（きふねじんじゃ）與今宮神社（いまみやじんじゃ），午後回到烏丸御池、二条、四条一帶，逛香水、線香、抹茶與生活選物。若時間合適，傍晚在鴨川（かもがわ）邊走走，晚上以梅湯（うめゆ）收尾。</p><h2>本次關鍵字</h2><p>香氣、街拍、店舖巡遊、錢湯。</p>`},
  'info/osaka': {group:'Info',name:'大阪（おおさか）／Osaka',no:'CITY INFO 02',title:'建築、展覽與高處的城市光線。',lead:'把白天留給中之島，傍晚後走進梅田、難波與天王寺。',image:'https://images.unsplash.com/photo-1590559899731-a382839e5549?auto=format&fit=crop&w=1600&q=80',alt:'大阪城市街景',body:`<p>大阪段聚焦安藤忠雄建築、大阪中之島美術館（おおさか なかのしま びじゅつかん）與こども本の森 中之島。購物只安排在梅田（うめだ）、難波（なんば）、天王寺（てんのうじ），並找一處登高看城市；晚餐用大阪燒體驗在地鐵板料理。</p><h2>本次關注</h2><p>中之島、城市高景、購物街區、大阪燒。</p>`},
  'info/kobe': {group:'Info',name:'神戶（こうべ）／Kobe',no:'CITY INFO 03',title:'海風、港邊與橋上的夕色。',lead:'從城市高處走向海岸，等明石海峽大橋被夕陽染色。',image:'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1600&q=80',alt:'港灣景色',body:`<p>神戶想看神戶大學（こうべだいがく）高處的景色、舞子海上プロムナード（まいこかいじょうプロムナード）與岸邊的明石海峡大橋（あかしかいきょうおおはし）夕照，也想逛átoa（アトア）水族館，最後在神戸港（こうべこう）看夜景。行程與大阪日互換，挑天氣較好的那天前往。</p><h2>本次關注</h2><p>高處眺望、明石海峽大橋、港邊夜色。</p>`}
};

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const routeLink = (route,label,extra='') => `<a href="#${esc(route)}" data-route="${esc(route)}" ${extra}>${label}</a>`;
const allMaterials = () => materialsData?.items || [];
const allProjects = () => projectsData?.projects || [];
const getMaterial = id => allMaterials().find(item => item.id === id);
const getProject = id => allProjects().find(item => item.id === id);
const getProjectRefs = materialId => allProjects().filter(project => project.sections.some(section => section.schedule.some(slot => slot.materialIds.includes(materialId))));
const groupName = group => ({Materials:'Materials',Projects:'Projects',Info:'Info'}[group] || group);
function listRows(items, routeBuilder, labelBuilder){
  return `<ul class="catalog-list">${items.map(item=>`<li>${routeLink(routeBuilder(item),`<strong>${labelBuilder(item)}</strong><i>→</i>`)}</li>`).join('')}</ul>`;
}
function materialCatalog(){
  return `<ul class="catalog-list">${materialsData.categories.map(category=>`<li>${routeLink(category.id==='places'?'materials/saved-places':`materials/category/${category.id}`,`<strong>${esc(category.name)}</strong><i>→</i>`)}</li>`).join('')}</ul>`;
}
function projectCatalog(){return listRows(allProjects(),project=>`projects/${project.id}`,project=>esc(project.title));}
function infoCatalog(){const cities=[['kyoto','京都（きょうと）／Kyoto'],['osaka','大阪（おおさか）／Osaka'],['kobe','神戶（こうべ）／Kobe']];return `<ul class="catalog-list">${cities.map(([id,name])=>`<li>${routeLink(`info/${id}`,`<strong>${name}</strong><i>→</i>`)}</li>`).join('')}</ul>`;}
function collectionEntry(route){
  if(route==='catalog/materials') return {group:'Materials',name:'旅程資料',no:'INDEX / MATERIALS',title:'Materials',lead:'組成每日行程的資料單元。選一個資料類別開始瀏覽。',body:materialCatalog()};
  if(route==='catalog/projects') return {group:'Projects',name:'每日行程',no:'INDEX / PROJECTS',title:'Projects',lead:'每一天由 Materials 中的單元組成；打開日程可連到對應資料。',body:projectCatalog()};
  if(route==='catalog/info') return {group:'Info',name:'城市介紹',no:'INDEX / INFO',title:'Info',lead:'近畿旅程的三個城市。',body:infoCatalog()};
  if(route==='materials/saved-places'){
    const areas=Object.entries(materialsData.areaLabels).filter(([id])=>allMaterials().some(item=>item.categoryId==='places'&&item.area===id));
    const types=Object.entries(materialsData.typeLabels).filter(([id])=>allMaterials().some(item=>item.categoryId==='places'&&item.type===id));
    return {group:'Materials',name:'收藏店家與景點',no:'MATERIALS / PLACES',title:'收藏店家與景點',lead:'先按地區或類型篩選，再進入單一資料；每筆資料也會標示出現在哪一天。',body:`<div class="facet-wrap"><section class="facet"><h2>依地區瀏覽 <small>BY AREA</small></h2><ul class="facet-links">${areas.map(([id,label])=>`<li>${routeLink(`materials/places/area/${id}`,`${esc(label)} <span>→</span>`)}</li>`).join('')}</ul></section><section class="facet"><h2>依類型瀏覽 <small>BY TYPE</small></h2><ul class="facet-links">${types.map(([id,label])=>`<li>${routeLink(`materials/places/type/${id}`,`${esc(label)} <span>→</span>`)}</li>`).join('')}</ul></section></div><p class="quiet-note">店家營業時間、景點預約方式與交通資訊，出發前再核對。</p>`};
  }
  const categoryMatch=route.match(/^materials\/category\/([^/]+)$/);
  if(categoryMatch){const category=materialsData.categories.find(item=>item.id===categoryMatch[1]);if(!category)return null;const items=allMaterials().filter(item=>item.categoryId===category.id);return {group:'Materials',name:category.name,no:`MATERIALS / ${category.id.toUpperCase()}`,title:category.name,lead:'選取資料查看內容與相關日程。',body:listRows(items,item=>`materials/item/${item.id}`,item=>esc(item.name)+(item.ja?`<small lang="ja">${esc(item.ja)}</small>`:''))};}
  const areaMatch=route.match(/^materials\/places\/area\/([^/]+)$/);
  if(areaMatch){const area=areaMatch[1];const items=allMaterials().filter(item=>item.categoryId==='places'&&item.area===area);if(!items.length)return null;return {group:'Materials',name:materialsData.areaLabels[area],no:`PLACES / AREA / ${area.toUpperCase()}`,title:materialsData.areaLabels[area],lead:'選取資料查看用途與連結的每日行程。',body:listRows(items,item=>`materials/item/${item.id}`,item=>esc(item.name)+(item.ja?`<small lang="ja">${esc(item.ja)}</small>`:''))};}
  const typeMatch=route.match(/^materials\/places\/type\/([^/]+)$/);
  if(typeMatch){const type=typeMatch[1];const items=allMaterials().filter(item=>item.categoryId==='places'&&item.type===type);if(!items.length)return null;return {group:'Materials',name:materialsData.typeLabels[type],no:`PLACES / TYPE / ${type.toUpperCase()}`,title:materialsData.typeLabels[type],lead:'選取資料查看用途與連結的每日行程。',body:listRows(items,item=>`materials/item/${item.id}`,item=>esc(item.name)+(item.ja?`<small lang="ja">${esc(item.ja)}</small>`:''))};}
  const itemMatch=route.match(/^materials\/item\/([^/]+)$/);
  if(itemMatch){const material=getMaterial(itemMatch[1]);if(!material)return null;const projects=getProjectRefs(material.id);const meta=`<div class="meta"><span>類別</span><span>${esc(materialsData.categories.find(c=>c.id===material.categoryId)?.name||'')}</span></div>${material.area?`<div class="meta"><span>地區</span><span>${esc(materialsData.areaLabels[material.area]||material.area)}</span></div>`:''}${material.type?`<div class="meta"><span>類型</span><span>${esc(materialsData.typeLabels[material.type]||material.type)}</span></div>`:''}${material.ja?`<div class="meta"><span lang="ja">日本語</span><span lang="ja">${esc(material.ja)}</span></div>`:''}`;const details=material.details?.length?`<h2>備註</h2><ul>${material.details.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`:'';const projectLinks=projects.length?`<h2>使用於 Projects</h2><ul class="related-projects">${projects.map(project=>`<li>${routeLink(`projects/${project.id}`,`${esc(project.title)} <span>→</span>`)}</li>`).join('')}</ul>`:`<p class="quiet-note">目前沒有連結到每日行程。</p>`;return {group:'Materials',name:material.name,no:`MATERIAL / ${material.id.toUpperCase()}`,title:material.name,lead:material.summary,body:`${meta}${details}${projectLinks}<p><a class="map-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(material.ja||material.name)}" target="_blank" rel="noopener">Google 地圖で見る　↗</a></p>`};}
  return null;
}
function projectEntry(route){
  const match=route.match(/^projects\/([^/]+)$/);if(!match)return null;
  const project=getProject(match[1]);if(!project)return null;
  const sections=project.sections.map(section=>`<section class="schedule-section"><h2>${esc(section.heading)}</h2><ul class="schedule-list">${section.schedule.map(slot=>`<li><span class="schedule-time">${esc(slot.time||'')}</span><div class="schedule-detail"><p>${esc(slot.note||'')}</p><div class="material-links">${slot.materialIds.map(id=>{const material=getMaterial(id);return material?routeLink(`materials/item/${id}`,`${esc(material.name)}${material.ja?` <small lang="ja">${esc(material.ja)}</small>`:''}`):`<span class="missing-ref">Missing material: ${esc(id)}</span>`;}).join('')}</div></div></li>`).join('')}</ul></section>`).join('');
  const notes=project.notes?.length?`<h2>行程備註</h2><ul>${project.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul>`:'';
  return {group:'Projects',name:project.title,no:`PROJECT / ${project.id.toUpperCase()} / ${project.weekday} · ${project.date}`,title:project.headline,lead:project.summary,image:project.image,alt:project.alt,body:`<p class="project-date">${esc(project.date)}　${esc(project.weekday)}</p>${sections}${notes}`};
}
function resolve(route){return collectionEntry(route)||projectEntry(route)||infoEntries[route]||null;}
function breadcrumbMarkup(route,item){
  const sep='<span>/</span>',index='<a href="#home" data-home>Index</a>';
  const catalog=route.match(/^catalog\/(materials|projects|info)$/);if(catalog)return `${index}${sep}<span>${catalog[1]}</span>`;
  if(route.startsWith('materials/')){
    const base=`<a href="#catalog/materials" data-route="catalog/materials">Materials</a>`;
    if(route==='materials/saved-places'||route.startsWith('materials/places/')||route.startsWith('materials/item/')){
      const saved=`<a href="#materials/saved-places" data-route="materials/saved-places">收藏店家與景點</a>`;
      if(route.startsWith('materials/item/')){
        const material=getMaterial(route.split('/').pop());
        const parent=placeParents[material?.id]||(material?.categoryId==='places'?'materials/saved-places':`materials/category/${material?.categoryId||'flights'}`);
        const parentMatch=parent.match(/^materials\/places\/(area|type)\/([^/]+)$/);
        const parentLabel=parentMatch?(parentMatch[1]==='area'?materialsData.areaLabels[parentMatch[2]]:materialsData.typeLabels[parentMatch[2]]):null;
        return `${index}${sep}${base}${sep}${saved}${parentLabel?`${sep}<a href="#${parent}" data-route="${parent}">${esc(parentLabel)}</a>`:''}${sep}<span>${esc(item.name)}</span>`;
      }
      if(route.startsWith('materials/places/'))return `${index}${sep}${base}${sep}${saved}${sep}<span>${esc(item.name)}</span>`;
      return `${index}${sep}${base}${sep}<span>${esc(item.name)}</span>`;
    }
    return `${index}${sep}${base}${sep}<span>${esc(item.name)}</span>`;
  }
  const groupRoute={Projects:'projects',Info:'info'}[item.group];
  return `${index}${sep}<a href="#catalog/${groupRoute}" data-route="catalog/${groupRoute}">${groupName(item.group)}</a>${sep}<span>${esc(item.name)}</span>`;
}
function getSiblingRoutes(route,item){
  if(route.startsWith('catalog/'))return [];
  if(route.startsWith('projects/'))return allProjects().map(p=>`projects/${p.id}`);
  if(route.startsWith('info/'))return Object.keys(infoEntries);
  if(route.startsWith('materials/places/area/'))return allMaterials().filter(m=>m.categoryId==='places'&&m.area===route.split('/').pop()).map(m=>`materials/item/${m.id}`);
  if(route.startsWith('materials/places/type/'))return allMaterials().filter(m=>m.categoryId==='places'&&m.type===route.split('/').pop()).map(m=>`materials/item/${m.id}`);
  if(route.startsWith('materials/category/'))return allMaterials().filter(m=>m.categoryId===route.split('/').pop()).map(m=>`materials/item/${m.id}`);
  if(route==='materials/saved-places')return ['materials/places/area/kyoto','materials/places/area/osaka','materials/places/area/kobe','materials/places/area/okayama','materials/places/type/sight','materials/places/type/photo','materials/places/type/restaurant','materials/places/type/shop'];
  return [];
}
function render(){
  setSidebarOpen(false);
  const key=decodeURIComponent(location.hash.slice(1));
  const item=resolve(key);
  if(!item){currentRoute='';home.hidden=false;detail.hidden=true;document.title='KNSI / 2027 — Kansai Field Notes';return;}
  currentRoute=key;home.hidden=true;detail.hidden=false;
  document.querySelector('#breadcrumbs').innerHTML=breadcrumbMarkup(key,item);
  document.querySelector('#entry-number').textContent=item.no;
  content.className='detail-article';
  content.innerHTML=`<p class="detail-kicker">${esc(item.no)}</p><h1>${esc(item.title)}</h1><p class="detail-lead">${esc(item.lead)}</p>${item.image?`<img class="detail-image" src="${esc(item.image)}" alt="${esc(item.alt||'')}">`:''}${item.body||''}`;
  const sequence=getSiblingRoutes(key,item),index=sequence.indexOf(key),previous=index>0?sequence[index-1]:null,next=index>=0&&index<sequence.length-1?sequence[index+1]:null;
  const prevLink=document.querySelector('#previous-entry'),nextLink=document.querySelector('#next-entry');prevLink.hidden=!previous;nextLink.hidden=!next;
  if(previous){prevLink.href=`#${previous}`;prevLink.onclick=e=>{e.preventDefault();location.hash=previous;};}
  if(next){nextLink.href=`#${next}`;nextLink.onclick=e=>{e.preventDefault();location.hash=next;};}
  document.title=`${item.name} — KNSI / 2027`;window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const link=event.target.closest('[data-route]');
  if(link){event.preventDefault();setSidebarOpen(false);const next=link.dataset.route;const itemMatch=next.match(/^materials\/item\/([^/]+)$/);if(itemMatch)placeParents[itemMatch[1]]=currentRoute;location.hash=next;}
  const homeLink=event.target.closest('[data-home]');if(homeLink){event.preventDefault();location.hash='home';}
});
window.addEventListener('hashchange',render);
async function start(){
  try{
    [materialsData,projectsData]=await Promise.all([fetch('./data/materials.json').then(response=>{if(!response.ok)throw new Error('Could not load materials.json');return response.json();}),fetch('./data/projects.json').then(response=>{if(!response.ok)throw new Error('Could not load projects.json');return response.json();})]);
    render();
  }catch(error){
    home.hidden=true;detail.hidden=false;document.querySelector('#breadcrumbs').textContent='Data error';content.innerHTML=`<article class="detail-article"><h1>資料載入失敗</h1><p class="detail-lead">${esc(error.message)}。請透過網站伺服器或 HTTPS 網址開啟此頁；直接開啟本機 HTML 檔案時，瀏覽器可能會阻擋 JSON 載入。</p></article>`;
  }
}
start();
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Service worker registration failed:',error)));
