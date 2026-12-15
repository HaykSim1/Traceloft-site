'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const menu = $('#menu'), burger = $('.burger');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => {if(!burger.contains(e.target)) setMenu(false)});
document.addEventListener('keydown', e => {if(e.key==='Escape' && menu.classList.contains('open')){setMenu(false);burger.focus()}});

for(let i=0;i<8;i++){
  $('#agent').innerHTML += '<ellipse cx="30" cy="30" rx="25" ry="12" transform="rotate('+i*22.5+' 30 30)"/>';
  $('#search').innerHTML += '<ellipse cx="'+(22+1.45*i)+'" cy="'+(22+1.45*i)+'" rx="15" ry="20" transform="rotate(45 '+(22+1.45*i)+' '+(22+1.45*i)+')"/>';
  $('#flow').innerHTML += '<path d="M4 '+(16+4*i)+' l26 -12 26 12 -26 12Z"/>';
}
$('#search').innerHTML+='<path d="M42 45L54 57 57 54 45 42"/>';
const info=[
  ['AI agents','Give an agent a specific job and a clear set of permissions. For example, it can look up orders, check eligibility and prepare a response while your team controls refunds.',['Connect to your CRM, order history and support inbox.','Define when to ask for approval or escalate.','Review the records behind each recommendation.']],
  ['Intelligent search','Make product catalogs and internal knowledge searchable in everyday language. Combine meaning with exact identifiers and hard constraints like budget or stock.',['Connect product feeds, documents or knowledge bases.','Preserve access rules and link answers to sources.','Evaluate search quality against real customer queries.']],
  ['Workflow automation','Connect steps that currently require someone to copy data between tools. Use AI to interpret unstructured inputs and explicit rules to check the result.',['Extract key fields from emails and documents.','Validate quantities, dates and totals against your records.','Route exceptions for review with the relevant context.']]
];
const detail=$('#detail'), brief=$('#brief');
let current = 0;
$$('[data-service]').forEach((b,i)=>b.onclick=()=>{
  current=i;
  const [name,copy,items]=info[i];
  $('#detail-title').textContent=name; $('#detail-copy').textContent=copy;
  $('#points').innerHTML=items.map(x=>'<li>'+x+'</li>').join('');
  detail.showModal();
});
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
});
$('#open-demo').onclick=()=>{detail.close();demo(current);$('#demos').scrollIntoView();$$('[data-case]')[current].focus({preventScroll:true})};
$('#service-brief').onclick=()=>{detail.close();$('#interest').selectedIndex=current;editBrief();brief.showModal()};
$$('[data-start]').forEach(b=>b.onclick=()=>brief.showModal());

const canvas=$('#canvas');
function agentDemo(){
  canvas.innerHTML='<label>Customer request<select id="order"><option>Unopened · 1042</option><option>Late return · 1043</option><option>Damaged · 1044</option></select></label><div class="output" aria-live="polite"></div>';
  const orders=[
    ['12 days since delivery · Unopened','Within the 30-day window','Your order qualifies for a return. Would you like a prepaid shipping label?'],
    ['46 days since delivery · Unopened','Outside the 30-day window','The standard return window has closed. I can forward your request to our team for an exception review.'],
    ['3 days since delivery · Damaged','Damage claim requires review','I’m sorry the item arrived damaged. Please share a photo of the packaging so our team can review your options.']
  ];
  function show(){
    const [facts,reason,draft]=orders[$('#order').selectedIndex];
    $('.output').innerHTML='<small>'+facts+'</small><strong>'+reason+'</strong><p>“'+draft+'”</p><button class="pill light">Approve draft</button>';
    $('.output button').onclick=()=>{$('.output button').replaceWith(Object.assign(document.createElement('p'),{textContent:'Draft approved in this demo. No message was sent.'}))};
  }
  $('#order').onchange=show;show();
}
const homes=[
  ['Bright flat by the canal','Kreuzberg','Berlin',2,55,1250,6,['balcony','pets']],
  ['Altbau near Mauerpark','Prenzlauer Berg','Berlin',2,62,1390,4,['balcony']],
  ['Studio by the station','Friedrichshain','Berlin',1,34,890,2,['furnished','elevator']],
  ['Family home with garden','Pankow','Berlin',4,105,2150,14,['garden','parking','pets']],
  ['Furnished one-room','Maxvorstadt','Munich',1,38,1150,3,['furnished']],
  ['Quiet two-room in Schwabing','Schwabing','Munich',2,58,1680,5,['balcony','elevator']],
  ['Three rooms with terrace','Sendling','Munich',3,82,2290,8,['balcony','elevator','parking']],
  ['Two rooms in Eimsbüttel','Eimsbüttel','Hamburg',2,52,1190,9,['pets']],
  ['Harbour view loft','HafenCity','Hamburg',2,70,1790,7,['balcony','elevator','parking']],
  ['Garden flat in Ottensen','Ottensen','Hamburg',3,76,1640,12,['garden','pets']]
];
const homeFeatures={balcony:[/balcon|terrace|loggia|balkon/,'balcony'],pets:[/\bpets?\b|\bdogs?\b|\bcats?\b|pet[ -]friendly/,'pets allowed'],furnished:[/furnished|möbliert/,'furnished'],elevator:[/elevator|\blift\b/,'elevator'],parking:[/parking|garage/,'parking'],garden:[/garden|\byard\b/,'garden']};
const euro=n=>'€'+n.toLocaleString('en-US');
const roomText=n=>n===1?'1 room':n+' rooms';
function parseHome(value){
  const numbers={one:1,two:2,three:3,four:4,five:5};
  const q=value.toLowerCase().replace(/(\d)[,.](?=\d{3}\b)/g,'$1').replace(/\b(one|two|three|four|five)\b/g,w=>numbers[w]);
  const want={};
  const rooms=q.match(/(at least|min(?:imum)?|from)?\s*(\d)\s*(\+)?\s*-?\s*(?:rooms?|bedrooms?|zimmer|zi\b)/);
  if(rooms){want.rooms=Number(rooms[2]);want.atLeast=Boolean(rooms[1]||rooms[3])}
  else if(/studio|single room/.test(q)){want.rooms=1}
  const cap=q.match(/(?:under|below|less than|up to|max(?:imum)?|budget(?: of)?|within|no more than|<=?)\s*(?:€|eur(?:os?)?)?\s*(\d{3,5})/)||q.match(/€\s*(\d{3,5})|(\d{3,5})\s*(?:€|eur)/);
  if(cap)want.price=Number(cap[1]||cap[2]);
  const size=q.match(/(\d{2,3})\s*\+?\s*(?:m2|m²|sqm|sq m|square met)/);
  if(size)want.size=Number(size[1]);
  const city=q.match(/berlin|munich|münchen|muenchen|hamburg/);
  if(city)want.city={'münchen':'Munich',muenchen:'Munich'}[city[0]]||city[0][0].toUpperCase()+city[0].slice(1);
  const area=homes.map(h=>h[1]).find(a=>q.includes(a.toLowerCase()));
  if(area)want.area=area;
  if(/metro|u-?bahn|s-?bahn|subway|underground|tube|station|public transport|transit/.test(q))want.transit=true;
  want.features=Object.keys(homeFeatures).filter(k=>homeFeatures[k][0].test(q));
  return want;
}
function matchHomes(value){
  const want=parseHome(value);
  const asked=[];
  if(want.rooms)asked.push((want.atLeast?'at least ':'')+roomText(want.rooms));
  if(want.size)asked.push('from '+want.size+' m²');
  if(want.area)asked.push(want.area);else if(want.city)asked.push(want.city);
  want.features.forEach(k=>asked.push(homeFeatures[k][1]));
  if(want.transit)asked.push('near the <span class="nw">U-Bahn</span>');
  if(want.price)asked.push('up to '+euro(want.price));
  const found=asked.length?homes.filter(([,area,city,rooms,size,price,walk,tags])=>
    (!want.rooms||(want.atLeast?rooms>=want.rooms:rooms===want.rooms)) && (!want.size||size>=want.size) &&
    (!want.city||city===want.city) && (!want.area||area===want.area) && (!want.price||price<=want.price) &&
    (!want.transit||walk<=10) && want.features.every(k=>tags.includes(k))
  ).sort((a,b)=>a[5]-b[5]):[];
  return {asked,found,want};
}
function searchDemo(){
  canvas.innerHTML='<form id="query"><label for="words">Describe a home. We search ten sample rentals in Berlin, Munich and Hamburg.</label><div class="row input-row"><input type="search" id="words" required value="2 rooms in Berlin with a balcony, near the U-Bahn, up to €1,400" maxlength="160"><button class="pill primary">Search</button></div></form><div class="chips"><button>Furnished studio in Munich</button><button>3 rooms with a garden, pets allowed</button><button>Hamburg flat under €1,500</button></div><div class="output" aria-live="polite"></div>';
  function show(){
    const {asked,found,want}=matchHomes($('#words').value);
    if(!asked.length){$('.output').textContent='No matches. Try rooms, a budget, a city, or features like a balcony, pets or the U-Bahn.';return}
    const head='<p class="understood">Understood: '+asked.join(' · ')+'</p>';
    if(!found.length){$('.output').innerHTML=head+'<p>No sample listing matches all of these. Try a higher budget or fewer features.</p>';return}
    $('.output').innerHTML=head+'<strong>'+found.length+' of '+homes.length+' listings match</strong>'+found.map(([name,area,city,rooms,size,price,walk])=>{
      const why=[];
      if(want.rooms)why.push(roomText(rooms));
      if(want.size)why.push(size+' m²');
      if(want.area||want.city)why.push(area+', '+city);
      want.features.forEach(k=>why.push(homeFeatures[k][1]));
      if(want.transit)why.push('<span class="nw">U-Bahn '+walk+' min</span> on foot');
      if(want.price)why.push(price<want.price?euro(want.price-price)+' under budget':'within budget');
      return '<div class="row"><div>'+name+'<small>'+area+', '+city+' · '+roomText(rooms)+' · '+size+' m² · <span class="nw">U-Bahn '+walk+' min</span></small><small class="why">Matches: '+why.join(', ')+'</small></div><strong>'+euro(price)+'<small>per month</small></strong></div>';
    }).join('');
  }
  $('#query').onsubmit=e=>{e.preventDefault();show()};
  $$('.chips button').forEach(b=>b.onclick=()=>{$('#words').value=b.textContent;show()});
  show();
}
function invoiceDemo(){
  canvas.innerHTML='<label>Purchase order PO-781 · 40 units at $25 each<select id="invoice"><option>Invoice 218 · $1,125</option><option>Invoice 219 · $1,000</option><option>Invoice 220 · $950</option></select></label><div class="output" aria-live="polite"></div>';
  function show(){
    const qty=[45,40,38][$('#invoice').selectedIndex],gap=(qty-40)*25;
    $('.output').innerHTML='<div class="row"><span>Expected total</span><span>$1,000</span></div><div class="row"><span>Invoiced quantity</span><span>'+qty+' units</span></div><div class="row"><span>Difference</span><span>'+(gap<0?'−':gap>0?'+':'')+'$'+Math.abs(gap)+'</span></div><strong>'+(gap?'Route to purchasing for review':'Ready for finance approval')+'</strong><p>'+(gap?'The invoice lists '+Math.abs(qty-40)+(gap>0?' more':' fewer')+' units than the order. Confirm the delivery before posting.':'The quantity and unit price match the purchase order. Finance can review the payment.')+'</p>';
  }
  $('#invoice').onchange=show;show();
}
function demo(i){
  $$('[data-case]').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
  $('#sim-name').textContent=info[i][0];
  [agentDemo,searchDemo,invoiceDemo][i]();
}
$$('[data-case]').forEach((b,i)=>b.onclick=()=>demo(i));
demo(0);
const form = $('#brief-form'), ready = $('#ready'), preview = $('#ready pre');
const task = $('#task'), taskError = $('#task-error'), briefTitle = $('#brief-title');

function clearTaskError() {
  task.removeAttribute('aria-invalid');
  taskError.textContent = '';
}

function showBriefStep(completed) {
  form.hidden = completed;
  ready.hidden = !completed;
  briefTitle.textContent = completed ? 'Your brief is ready' : 'Your project brief';
  $('#copied').textContent = '';
  preview.scrollTop = 0;
  if (brief.open) briefTitle.focus({preventScroll:true});
  brief.scrollTop = 0;
}

function editBrief() {
  clearTaskError();
  showBriefStep(false);
}

const email = $('#email'), emailError = $('#email-error'), sendBtn = $('#send-brief'), sendStatus = $('#send-status');
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
function clearEmailError() {
  email.removeAttribute('aria-invalid');
  emailError.textContent = '';
}
function resetSend() {
  sendBtn.disabled = false;
  sendBtn.textContent = 'Send to Traceloft';
  sendStatus.textContent = '';
  sendStatus.className = '';
}

function createBrief() {
  const em = email.value.trim();
  if (!emailOk(em)) {
    email.setAttribute('aria-invalid', 'true');
    emailError.textContent = em ? 'Enter a valid email address, like you@company.com.' : 'Add your email so we can reply to your brief.';
  } else clearEmailError();
  if (!task.value.trim()) {
    task.setAttribute('aria-invalid', 'true');
    taskError.textContent = 'Describe the task in a few words to create your brief.';
  } else clearTaskError();
  const bad = !emailOk(em) ? email : !task.value.trim() ? task : null;
  if (bad) {
    bad.focus();
    bad.scrollIntoView({block:'center', behavior:'instant'});
    return;
  }
  resetSend();
  const name = $('#name').value.trim();
  preview.textContent=['Traceloft / Project brief',$('#interest').value,'','Contact',(name ? name + ' · ' : '') + em,'','Current task',$('#task').value.trim(),'','Tools and data sources',$('#systems').value.trim()||'To be discussed','','Success criteria',$('#metric').value.trim()||'To be agreed during discovery','','For the first conversation','Bring a redacted example, an exception and the name of the person who approves the result.'].join('\n');
  const download = $('#download');
  // Keep the download inside the modal and directly tied to the user's tap.
  if (download.hasAttribute('href')) URL.revokeObjectURL(download.href);
  showBriefStep(true);
  download.href = URL.createObjectURL(new Blob([preview.textContent], {type:'text/plain;charset=utf-8'}));
}

task.addEventListener('input', () => { if (task.value.trim()) clearTaskError(); });
email.addEventListener('input', () => { if (emailOk(email.value.trim())) clearEmailError(); });
sendBtn.addEventListener('click', async () => {
  if (sendBtn.disabled) return;
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending…';
  sendStatus.className = '';
  sendStatus.textContent = '';
  const body = {
    name: $('#name').value.trim(), email: email.value.trim(), interest: $('#interest').value,
    task: task.value.trim(), systems: $('#systems').value.trim(), metric: $('#metric').value.trim(),
    website: $('#website').value
  };
  try {
    const r = await fetch('/api/brief', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    if (!r.ok) throw new Error(String(r.status));
    sendBtn.textContent = 'Brief sent';
    sendStatus.textContent = 'Thank you. Your brief is with the Traceloft team, and we will reply to ' + body.email + '.';
  } catch {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send to Traceloft';
    sendStatus.className = 'err';
    sendStatus.textContent = 'We could not send your brief just now. Please try again in a moment, or download it and keep a copy.';
  }
});
$('#edit').addEventListener('click', editBrief);
$('#create-brief').addEventListener('click', createBrief);
form.addEventListener('submit', e => {
  e.preventDefault();
  createBrief();
});
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing && e.target.tagName === 'INPUT') {
    e.preventDefault();
    createBrief();
  }
});
$('#copy-brief').onclick=async()=>{
  try{await navigator.clipboard.writeText(preview.textContent);$('#copied').textContent='Brief copied.'}
  catch{const range=document.createRange();range.selectNodeContents(preview);window.getSelection().removeAllRanges();window.getSelection().addRange(range);$('#copied').textContent='Text selected. Use your device’s Copy command.'}
};
