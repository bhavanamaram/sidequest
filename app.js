const $=s=>document.querySelector(s);
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const st=Object.assign({budget:0,log:{},saved:[]},JSON.parse(localStorage.getItem('berkeleyQuest')||'{}'));
const tabs=['Today','Explore','Friends','Journal','Profile'], icons=['☀','⌖','♧','▤','◎'];
const safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let filter='All',coords;
function save(){localStorage.setItem('berkeleyQuest',JSON.stringify(st))}
function pool(){const ids=quests.map((_,i)=>i).filter(i=>quests[i][3]<=st.budget);if(!coords)return ids;const dist=i=>(quests[i][5]-coords.latitude)**2+(.79*(quests[i][6]-coords.longitude))**2;return ids.sort((a,b)=>dist(a)-dist(b)).slice(0,3)}
function current(){const ids=pool();if(st.date!==day()||!ids.includes(st.pick)){st.pick=ids[Number(day().replaceAll('-',''))%ids.length];st.date=day();save()}return st.log[day()]?.id??st.pick}
function streak(){let d=new Date(),n=0;if(!st.log[day(d)])d.setDate(d.getDate()-1);while(st.log[day(d)]){n++;d.setDate(d.getDate()-1)}return n}
const tile=i=>'<a class="tile" href="#quest/'+i+'">'+poster(i)+'<div><small>'+quests[i][4]+' MIN · '+(quests[i][3]?'FOOD':'FREE')+'</small><h3>'+quests[i][0]+'</h3></div></a>';
function hero(i,actions){const q=quests[i];return '<section class="hero"><div class="copy"><small>'+q[1].toUpperCase()+'</small><h2>'+q[0]+'.</h2><p>'+q[2]+'</p><div class="stats"><span>'+q[4]+' minutes</span><span>'+(q[3]?'Check menu price':'Free outing')+'</span></div>'+actions+'</div><div class="visual">'+poster(i)+'</div></section>'}
const button=(label,action,primary=false)=>'<button data-action="'+action+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
function render(){
 const [page,arg]=(location.hash.slice(1)||'today').split('/'),id=current(),done=st.log[day()], detail=Number(arg),q=quests[detail];
 const active=({quest:'explore',recap:'today'})[page]||page;
 $('nav').innerHTML=tabs.map((t,i)=>'<a href="#'+t.toLowerCase()+'" '+(active===t.toLowerCase()?'aria-current="page"':'')+'><b>'+icons[i]+'</b>'+t+'</a>').join('');
 const title=(k,t)=>'<p class="eyebrow">'+k+'</p><h1>'+t+'</h1>';
 let html='';
 switch(page){
 case 'explore':{const list=quests.map((_,i)=>i).filter(i=>filter==='All'||(filter==='Saved'?st.saved.includes(i):quests[i][3]===0));html=title('Berkeley field guide','Explore the city.')+'<div class="filters">'+['All','Free','Saved'].map(f=>'<button data-filter="'+f+'" aria-pressed="'+(f===filter)+'">'+f+'</button>').join(' ')+'</div><div class="grid">'+(list.map(tile).join('')||'<p>Save a quest to find it here.</p>')+'</div>';break}
 case 'quest':if(!q){location.hash='explore';return}html=title('Field guide / Berkeley','Quest details.')+hero(detail,'<div>'+button(st.saved.includes(detail)?'Unsave':'Save idea','save')+' <a class="btn" target="_blank" rel="noopener" href="https://maps.google.com/?q='+q[5]+','+q[6]+'">Map ↗</a></div>');break;
 case 'recap':html=title(quests[id][1],'Record the day.')+'<form class="paper" id="entry"><h3>'+quests[id][0]+'</h3><p><label>FIELD NOTE<textarea id="note" maxlength="500" placeholder="What caught your eye?"></textarea></label></p><p><label>OPTIONAL PHOTO<input id="photo" type="file" accept="image/*"></label></p><button class="primary">Finish quest</button></form>';break;
 case 'journal':html=title(streak()+' day streak','Your journal.')+(Object.keys(st.log).length?Object.entries(st.log).reverse().map(([d,e])=>'<article class="paper"><small>'+d+'</small><h3>'+quests[e.id][0]+'</h3><p>'+safe(e.note)+'</p>'+(e.image?.startsWith('data:image/')?'<img alt="Quest photo" src="'+safe(e.image)+'"><p>'+button('Share photo','share/'+d)+'</p>':'')+'</article>').join(''):'<div class="paper"><h3>Your first field note</h3><p>Finish an outing to collect it here. A photo is optional.</p><a class="btn" href="#today">See today’s quest →</a></div>');break;
 case 'profile':html=title('Outing preferences','Your defaults.')+'<section class="panel"><label>DAILY SPENDING CAP <select id="budget">'+[0,5,10,20].map(n=>'<option value="'+n+'" '+(n===st.budget?'selected':'')+'>$'+n+'</option>').join('')+'</select></label>'+button('Use my location','loc')+'<p>'+Object.keys(st.log).length+' completed · '+st.saved.length+' saved · '+streak()+' day streak</p></section>';break;
 case 'friends':html=title('Shared outings','Friends.')+'<div class="paper"><h3>Send a friend your field photo</h3><p>Pick a completed outing in your journal to share its photo. The native app includes accounts and a friends feed.</p><a class="btn" href="#journal">Open journal →</a></div>';break;
 default:html=title(new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),'Today in Berkeley.')+hero(id,done?'<a class="btn primary" href="#journal">View your field note →</a>':'<div><a class="btn primary" href="#recap">Record this outing →</a> '+(st.skip===day()?'':button('Reroll ↻','reroll'))+'</div>')+'<div class="sectionhead"><h2>Around town</h2><a href="#explore">Explore all ↗</a></div><div class="grid">'+quests.map((_,i)=>i).filter(i=>i!==id).slice(0,3).map(tile).join('')+'</div>'
 }
 $('#view').innerHTML=html;document.title=(page[0].toUpperCase()+page.slice(1))+' · Sidequest';
 if($('#budget'))$('#budget').onchange=e=>{st.budget=+e.target.value;save();render()};
 if($('#entry'))$('#entry').onsubmit=async e=>{e.preventDefault();const entry={id,note:$('#note').value};try{const f=$('#photo').files[0];if(f){const b=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,700/Math.max(b.width,b.height));c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);entry.image=c.toDataURL('image/jpeg',.7)}if(!st.log[day()]){st.log[day()]=entry;try{save()}catch(err){delete st.log[day()];throw err}}location.hash='journal'}catch{message('Could not save. Try a smaller photo or a text entry.')}};
}
function message(s){$('#notice').textContent=s;setTimeout(()=>{if($('#notice').textContent===s)$('#notice').textContent=''},4000)}
document.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.filter){filter=b.dataset.filter;render();return}const a=b.dataset.action;if(!a)return;
 if(a==='save'){const i=+location.hash.split('/')[1];st.saved=st.saved.includes(i)?st.saved.filter(v=>v!==i):[...st.saved,i]}
 if(a==='reroll'){const p=pool();st.pick=p[(p.indexOf(current())+1)%p.length];st.skip=day()}
 if(a==='loc'){if(!navigator.geolocation)return message('Location unavailable');navigator.geolocation.getCurrentPosition(p=>{coords=p.coords;st.pick=null;render();message('Using nearby Berkeley spots')},()=>message('Location unavailable'));return}
 if(a.startsWith('share/')){const image=st.log[a.slice(6)]?.image;if(!image)return;try{const file=new File([await(await fetch(image)).blob()],'sidequest.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const link=document.createElement('a');link.href=image;link.download=file.name;link.click()}}catch{message('Sharing closed')}return}
 save();render()};
window.onhashchange=()=>{render();window.scrollTo(0,0)};render();
