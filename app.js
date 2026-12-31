// emri, popullsia (mln), PBB (mld $), ushtarë (mijë). Vlera të përafërta për lojë.
const C=[['Kosova',1.6,11,5],['Shqipëria',2.4,25,8],['Maqedonia e Veriut',1.8,16,8],['Mali i Zi',.6,8,2],['Serbia',6.6,85,28],['Kroacia',3.9,90,15],['Greqia',10.4,250,130],['Italia',59,2400,165],['Gjermania',84,4600,180],['Franca',68,3100,200],['Britania',69,3500,140],['Zvicra',9,900,20],['Turqia',86,1300,355],['SHBA',340,29000,1300],['Kina',1410,18500,2000],['Rusia',144,2100,1200],['Japonia',124,4100,230],['India',1440,3900,1450],['Brazili',212,2200,360],['Egjipti',115,390,440]];
const KEY='shteti-im-v1';
let S=null,tab=0,note='';
const $=id=>document.getElementById(id);
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const n=v=>v.toLocaleString('de-DE',{maximumFractionDigits:1});
const me=()=>S.all[S.i];
const power=c=>Math.round(Math.sqrt(c.gdp)*4+Math.sqrt(c.army*c.q)+Math.sqrt(c.pop)*2);
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function start(i){
 S={i,m:0,ap:3,tax:25,stab:65,happy:60,edu:50,tech:30,infra:40,over:'',
 all:C.map(c=>({name:c[0],pop:c[1],gdp:c[2],army:c[3],q:50,rel:50,trade:0,ally:0,war:0}))};
 S.cash=me().gdp*.05;note='Mirë se erdhe në krye të shtetit. Ke 3 veprime çdo muaj.';save();draw();
}
// [emri, përshkrimi, kosto si % e PBB-së, efekti]
const A=[
[['Investo në industri','PBB +1,5%',1,()=>me().gdp*=1.015],
 ['Ndërto infrastrukturë','Rrit ekonominë afatgjatë',1.2,()=>S.infra=clamp(S.infra+4)],
 ['Tërhiq investime të huaja','Varet nga stabiliteti',.3,()=>{me().gdp*=1+S.stab/6000}],
 ['Merr kredi','Arka +5% e PBB, stabiliteti -3',-5,()=>S.stab-=3]],
[['Rekruto ushtarë','Ushtria +8%',.5,()=>{me().army*=1.08;S.happy-=1}],
 ['Modernizo armatimin','Cilësia +5',1,()=>me().q=clamp(me().q+5+S.tech/30)],
 ['Stërvitje ushtarake','Cilësia +2, stabiliteti +2',.3,()=>{me().q=clamp(me().q+2);S.stab+=2}],
 ['Demobilizo','Ushtria -8%, kursen para',-.3,()=>me().army*=.92]],
[['Shëndetësi','Lumturia +6',1,()=>S.happy+=6],
 ['Arsim','Arsimi +5',.8,()=>S.edu=clamp(S.edu+5)],
 ['Shkencë dhe teknologji','Teknologjia +4',1,()=>S.tech=clamp(S.tech+3+S.edu/40)],
 ['Lufto korrupsionin','Stabiliteti +6',.4,()=>S.stab+=6]]];
const D=[
['Vizitë shtetërore','Marrëdhëniet +10',.1,t=>t.rel+=10],
['Marrëveshje tregtare','Kërkon marrëdhënie 60+',.2,t=>t.trade=1,t=>t.rel>=60&&!t.trade&&!t.war],
['Aleancë mbrojtëse','Kërkon marrëdhënie 80+',.3,t=>t.ally=1,t=>t.rel>=80&&!t.ally&&!t.war],
['Ndihmë financiare','Marrëdhëniet +20',1,t=>t.rel+=20],
['Sanksione','Marrëdhëniet -30, tregtia ndërpritet',.1,t=>{t.rel-=30;t.trade=0;t.ally=0}],
['Shpall luftë','Rrezik i madh për të dy palët',2,t=>{t.war=1;t.rel=0;t.trade=0;t.ally=0;S.stab-=15;S.happy-=15},t=>!t.war&&!t.ally],
['Ofro paqe','Mund të refuzohet',.2,t=>{if(Math.random()<.6){t.war=0;t.rel=25;note+=' Paqja u pranua.'}else note+=' Paqja u refuzua.'},t=>t.war]];
let target=0;
function act(a,t){
 const cost=me().gdp*a[2]/100;
 if(S.over||S.ap<1||cost>S.cash)return;
 S.ap--;S.cash-=cost;note=a[0]+' u krye.';a[3](t);
 S.all.forEach(c=>c.rel=clamp(c.rel));S.stab=clamp(S.stab);S.happy=clamp(S.happy);save();draw();
}
function next(){
 const p=me(),log=[];S.m++;S.ap=3;
 const trade=S.all.filter(c=>c.trade).length;
 const g=.001+S.infra/40000+S.tech/40000+trade*.0006-(S.tax-25)/8000;
 p.gdp*=1+g;p.pop*=1.0004;
 const income=p.gdp*S.tax/100/12, spend=p.gdp*(S.tax-3)/100/12+p.army*.004;
 S.cash+=income-spend+p.gdp*.001;
 S.happy=clamp(S.happy+(25-S.tax)/5-.5);
 S.stab=clamp(S.stab+(S.happy-55)/15);
 S.all.forEach((c,i)=>{if(i===S.i)return;c.gdp*=1+Math.random()*.004;c.army*=1+(Math.random()-.48)*.01;
  if(c.war){const us=power(p)+S.all.filter(x=>x.ally).reduce((s,x)=>s+power(x)*.3,0),win=Math.random()<us/(us+power(c));
   p.army*=win?.97:.92;c.army*=win?.92:.97;p.gdp*=win?.998:.985;S.stab=clamp(S.stab+(win?1:-5));S.happy=clamp(S.happy-2);
   c.war+=win?1:-1;log.push((win?'Fitore':'Humbje')+' kundër: '+c.name);
   if(c.war>=6){c.war=0;c.rel=20;p.gdp+=c.gdp*.03;S.cash+=c.gdp*.02;log.push(c.name+' u dorëzua dhe pagoi dëmshpërblim.')}
   else if(c.war<=-5){S.over='Humbe luftën me '+c.name+'.'}}
  else c.rel=clamp(c.rel+(c.ally?.5:(50-c.rel)*.03))});
 if(Math.random()<.3){const E=[['Vërshime dëmtojnë vendin',()=>S.cash-=p.gdp*.008],['Turizëm rekord',()=>S.cash+=p.gdp*.008],['Protesta në kryeqytet',()=>S.stab-=8],['Zbulim shkencor',()=>S.tech=clamp(S.tech+5)],['Krizë energjetike',()=>p.gdp*=.985],['Sukses sportiv',()=>S.happy+=6]];
  const e=E[Math.random()*E.length|0];e[1]();log.push(e[0])}
 S.stab=clamp(S.stab);S.happy=clamp(S.happy);
 if(S.cash<-p.gdp*.15)S.over='Shteti falimentoi.';
 if(S.stab<=0)S.over='Qeveria u rrëzua nga trazirat.';
 note=log.join('\n')||'Muaj i qetë.';save();draw();
}
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
function btn(a,k,ok=true){const cost=me().gdp*a[2]/100;
 return `<button data-k="${k}" ${!ok||S.ap<1||cost>S.cash||S.over?'disabled':''}>${a[0]}<small>${a[1]}. ${cost>0?'Kosto '+n(cost):'Fiton '+n(-cost)} mld $</small></button>`}
function draw(){
 const app=$('app'),nav=$('nav');
 if(!S){nav.hidden=true;app.innerHTML='<h2>Zgjidh shtetin</h2>'+C.map((c,i)=>`<button data-s="${i}">${c[0]}<small>${n(c[1])} mln banorë, PBB ${n(c[2])} mld $, ${n(c[3])} mijë ushtarë</small></button>`).join('');return}
 const p=me(),y=2027+(S.m/12|0);
 $('title').textContent=p.name;$('sub').textContent=`Muaji ${S.m%12+1}/${y}. Arka ${n(S.cash)} mld $. Veprime: ${S.ap}`;
 let h=S.over?`<div id="msg">Loja mbaroi. ${S.over}</div>`:`<div id="msg">${note}</div>`;
 if(tab===0){const rank=[...S.all].sort((a,b)=>power(b)-power(a));
  h+='<h2>Gjendja</h2>'+row('PBB',n(p.gdp)+' mld $')+row('Popullsia',n(p.pop)+' mln')+row('Ushtria',n(p.army)+' mijë')+row('Cilësia ushtarake',Math.round(p.q))+row('Stabiliteti',Math.round(S.stab)+'%')+row('Lumturia',Math.round(S.happy)+'%')+row('Arsimi',Math.round(S.edu))+row('Teknologjia',Math.round(S.tech))+row('Infrastruktura',S.infra)
  +'<h2>Renditja e fuqisë</h2>'+rank.map((c,i)=>row(`${i+1}. ${c===p?'<b>'+c.name+'</b>':c.name}`,power(c))).join('')
  +'<h2>Loja</h2><button data-r="1">Fillo lojë të re</button>'}
 else if(tab<4){if(tab===1)h+=`<h2>Tatimi: ${S.tax}%</h2><input id="tax" type="range" min="10" max="45" value="${S.tax}" style="width:100%">`;
  h+='<h2>Veprimet</h2>'+A[tab-1].map((a,j)=>btn(a,j)).join('')}
 else{if(target===S.i)target=S.i?0:1;const t=S.all[target];
  h+='<h2>Diplomacia</h2><select id="sel">'+S.all.map((c,i)=>i===S.i?'':`<option value="${i}" ${i===target?'selected':''}>${c.name}</option>`).join('')+'</select>'
  +row('Marrëdhëniet',Math.round(t.rel)+'/100')+row('Statusi',t.war?'Në luftë':t.ally?'Aleat':t.trade?'Partner tregtar':'Neutral')+row('Fuqia e tyre / jona',power(t)+' / '+power(p))+'<br>'
  +D.map((a,j)=>btn(a,j,!a[4]||a[4](t))).join('')}
 app.innerHTML=h;nav.hidden=false;
 nav.innerHTML='<button class="main" data-n="1">Kalo muajin</button><div>'+['Gjendja','Ekonomia','Ushtria','Shoqëria','Diplomacia'].map((x,i)=>`<button data-t="${i}" class="${i===tab?'on':''}">${x}</button>`).join('')+'</div>';
 nav.querySelector('.main').disabled=!!S.over;
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.s)start(+d.s);
 else if(d.t){tab=+d.t;draw();scrollTo(0,0)}
 else if(d.n)next();
 else if(d.k)tab<4?act(A[tab-1][d.k]):act(D[d.k],S.all[target]);
 else if(d.r){if(b.dataset.sure){try{localStorage.removeItem(KEY)}catch(x){}location.reload()}else{b.dataset.sure=1;b.textContent='Prek përsëri për ta fshirë lojën'}}
});
document.addEventListener('change',e=>{if(e.target.id==='tax'){S.tax=+e.target.value;save();draw()}if(e.target.id==='sel'){target=+e.target.value;draw()}});
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
draw();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
