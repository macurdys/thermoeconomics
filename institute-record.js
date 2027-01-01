// Draws donations.html and governance.html, and their PDFs, from institute-data.js. Nothing to edit here.
(()=>{
const $=i=>document.getElementById(i),el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e},safe=u=>/^https:\/\//.test(u||''),EMAIL='team@thermoeconomics.info',D=window.INSTITUTE||{donations:[],statements:[]};
const usd=n=>'$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:0}),day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}),amt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:8});
if(document.body.dataset.record==='donations'){
const B58='[1-9A-HJ-NP-Za-km-z]',B32='[02-9ac-hj-np-z]';
const LOOKS={BTC:`([13]${B58}{25,34}|bc1${B32}{39,59})`,QUAI:'0x[0-9a-fA-F]{40}',QI:'0x[0-9a-fA-F]{40}',ETC:'0x[0-9a-fA-F]{40}',LTC:`([LM3]${B58}{25,34}|ltc1${B32}{39,59})`,BCH:`((bitcoincash:)?[qp]${B32}{41}|[13]${B58}{25,34})`,DOGE:`[DA9]${B58}{25,34}`,XMR:`[48]${B58}{94}(${B58}{11})?`,ZEC:`(t[13]${B58}{33}|zs1${B32}{75}|u1${B32}{50,500})`,KAS:`kaspa:${B32}{61,63}`};
let live=0;
for(const a of D.addresses){
 const v=(a.address||'').trim(),good=v&&(!LOOKS[a.symbol]||new RegExp('^'+LOOKS[a.symbol]+'$').test(v));if(v&&!good)console.warn(a.coin+' address does not look right, so it is not shown: '+v);if(good)live++;
 const b=el('button',{type:'button',className:'btn2 sm',textContent:'Copy'});b.setAttribute('aria-label','Copy '+a.coin+' address');b.onclick=async()=>{try{await navigator.clipboard.writeText(v);b.textContent='Copied'}catch{b.textContent='Select it'}setTimeout(()=>{b.textContent='Copy'},1600)};
 $('addr').tBodies[0].append(el('tr',{},el('th',{scope:'row'},a.coin,el('small',{textContent:a.symbol})),el('td',{className:good?'mono':'soon',textContent:good?v:'Address coming soon'}),el('td',{},...(good?[b]:[]))));
}
$('cryptoIntro').textContent='Crypto donations are the lifeblood of the Institute. '+(live?'They can’t be reversed, so check the first and last characters of the address before you send, and send only the coin named beside it.':'These are the coins we plan to accept. Please wait for an address to appear here before you send anything.');
}
const gifts=[...D.donations].sort((a,b)=>a.date<b.date?1:-1),total=gifts.reduce((s,g)=>s+Number(g.usd||0),0),coins=new Set(gifts.map(g=>g.symbol)).size,stats=[[usd(total),'received, valued on the day it arrived'],[String(gifts.length),gifts.length===1?'donation':'donations'],[String(coins),coins===1?'coin':'coins']];
const GOV=document.body.dataset.record==='governance',recorded='Recorded through '+(D.asOf?day(D.asOf):'today')+'.';
$('asOf').textContent=GOV?recorded:'Recorded through '+(D.asOf?day(D.asOf):'today')+'. These figures are kept by the Institute and have not been audited.';
if(!GOV)$('stats').append(...stats.map(([a,b])=>el('div',{},el('b',{textContent:a}),b)));
if(GOV);else if(!gifts.length)$('gifts').append(el('p',{className:'muted',textContent:'No donations recorded yet. Each one will be listed here with its date, coin and value.'}));
else $('gifts').append(el('table',{className:'plain'},el('thead',{},el('tr',{},...['Date','From','Amount','Value'].map(h=>el('th',{scope:'col',textContent:h})))),el('tbody',{},...gifts.map(g=>el('tr',{},el('td',{textContent:day(g.date)}),el('td',{textContent:g.name||'Anonymous'}),el('td',{},safe(g.tx)?el('a',{href:g.tx,target:'_blank',rel:'noopener',textContent:amt(g.amount)+' '+g.symbol}):amt(g.amount)+' '+g.symbol),el('td',{textContent:usd(g.usd||0)}))))));
const okFile=f=>/^[\w./ -]+\.pdf$/i.test(f||'');
if(GOV)$('docs').tBodies[0].append(...D.statements.map(x=>el('tr',{},el('th',{scope:'row',textContent:x.name}),el('td',{},okFile(x.file)?el('a',{href:x.file,target:'_blank',textContent:'Open PDF'}):x.status))));
$('pdf').onclick=async()=>{
 const tab=window.open('','_blank'),btn=$('pdf');btn.disabled=true;$('pdfMsg').textContent='';
 try{
  if(!window.jspdf)await new Promise((y,n)=>{const s=el('script',{src:'/jspdf.umd.min.js',onload:y,onerror:n});document.head.append(s)});
  const d=new window.jspdf.jsPDF({unit:'pt',format:'letter'}),L=54,W=612-108,clean=t=>String(t).replace(/[’‘]/g,"'").replace(/[^\x20-\xff]/g,'?');let y=0;
  const T=(t,x,yy,o={})=>{d.setFont('helvetica',o.b?'bold':'normal');d.setFontSize(o.s||11);d.setTextColor(...(o.c||[10,10,10]));d.text(clean(t),x,yy,{align:o.a||'left',maxWidth:o.w})};
  const room=h=>{if(y+h>730){d.addPage();y=64}},rule=()=>{d.setDrawColor(215);d.setLineWidth(.6);d.line(L,y,L+W,y)},head=t=>{room(70);y+=34;T(t,L,y,{b:1,s:15});y+=12;rule()};
  d.setFillColor(10,10,10);d.rect(0,0,612,112,'F');d.setFillColor(57,255,20);d.rect(0,112,612,4,'F');
  T('The Institute of Thermoeconomics',L,52,{b:1,s:20,c:[255,255,255]});T(GOV?'Governance':'Donation history',L,76,{s:13,c:[205,210,204]});
  y=146;T('Recorded through '+(D.asOf?day(D.asOf):'today')+(GOV?'.':'. Unaudited.'),L,y,{c:[80,86,80]});y+=40;
  if(!GOV){stats.forEach(([a,b],i)=>{const x=L+[0,215,345][i];T(a,x,y,{b:1,s:26});T(b,x,y+17,{s:10,c:[80,86,80],w:185})});y+=36;
  head('Donations received');
  if(!gifts.length){y+=22;T('No donations recorded yet.',L,y,{c:[80,86,80]})}
  else{y+=18;[['Date',0],['From',110],['Amount',270]].forEach(([t,x])=>T(t,L+x,y,{b:1,s:10}));T('Value',L+W,y,{b:1,s:10,a:'right'});y+=8;
   for(const g of gifts){room(22);y+=14;T(day(g.date),L,y,{s:10.5});T((g.name||'Anonymous').slice(0,28),L+110,y,{s:10.5});T(amt(g.amount)+' '+g.symbol,L+270,y,{s:10.5});T(usd(g.usd||0),L+W,y,{s:10.5,a:'right'});y+=7;rule()}
   y+=18;T('Total',L,y,{b:1});T(usd(total),L+W,y,{b:1,a:'right'})}
  }else{y-=34;for(const x of document.querySelectorAll('#legal dl>div')){const t=clean(x.querySelector('dd').textContent);d.setFont('helvetica','normal');d.setFontSize(11);const ls=d.splitTextToSize(t,W);room(44+ls.length*15);y+=30;T(x.querySelector('dt').textContent,L,y,{b:1,s:13});y+=18;ls.forEach(l=>{T(l,L,y);y+=15})}
  head('Corporate statements');for(const x of D.statements){room(24);y+=17;T(x.name,L,y);T(okFile(x.file)?'Published':x.status,L+W,y,{a:'right',c:[80,86,80]});y+=8;rule()}}
  room(90);y+=34;if(!GOV){T('The Institute is in formation and is seeking 501(c)(6) legal status in 2027. It does not have this status yet.',L,y,{s:10,w:W});y+=18}
  T('Contributions or gifts to the Institute of Thermoeconomics are not deductible as charitable contributions for federal income tax purposes.',L,y,{b:1,s:10,w:W});
  const n=d.getNumberOfPages();for(let p=1;p<=n;p++){d.setPage(p);T(EMAIL,L,764,{s:9,c:[100,106,100]});T('Page '+p+' of '+n,L+W,764,{s:9,c:[100,106,100],a:'right'})}
  d.setProperties({title:'Institute of Thermoeconomics: '+(GOV?'governance':'donation history')});
  if(tab)tab.location=d.output('bloburl');else d.save(GOV?'Institute-Governance.pdf':'Institute-Donation-History.pdf');
 }catch(e){tab?.close();$('pdfMsg').textContent='The report could not be created. Reload the page and try again.'}
 btn.disabled=false;
};
})();
