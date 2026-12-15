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
const items=[
  ['Cove 14',1190,14,15,1.25,'work business office lightweight travel slim portable laptop notebook long battery'],
  ['Summit Pro 16',1890,16,9,2.2,'creative video editing graphics gaming performance laptop notebook'],
  ['Trail 13',890,13,12,1.18,'travel compact slim lightweight portable laptop notebook office long battery'],
  ['Mesa 15',1380,15,8,2.05,'gaming graphics laptop notebook performance'],
  ['Field 14',730,14,8,1.58,'office student business budget laptop notebook work']
];
function matchCatalog(value){
  const q=value.trim().toLowerCase().replace(/(\d),(?=\d{3})/g,'$1');
  const cap=q.match(/(under|below|less than|up to|max(?:imum)?|budget(?: of)?|within|<=?)\s*\$?\s*(\d+)/);
  const price=cap?Number(cap[2]):Number(q.match(/\$(\d+)/)?.[1]||Infinity);
  const hours=Number(q.match(/(\d+)\+?\s*(?:h|hour)/)?.[1]||0);
  const inches=Number(q.match(/(\d+)[ -]?(?:inch|")/)?.[1]||0);
  const words=q.replace(/light[ -]?weight|\blight\b/g,'lightweight').replace(/travell?ing|flights?|commute/g,'travel').replace(/games?|gamer/g,'gaming').replace(/college|university/g,'student').replace(/laptops|notebooks/g,'laptop').match(/[a-z]+/g)||[];
  const terms=[...new Set(words.filter(w=>items.some(([name,,,,,tags])=>(name.toLowerCase()+' '+tags).split(' ').includes(w))))];
  if(!terms.length && !hours && !inches && price===Infinity)return [];
  return items.filter(([name,cost,size,life,,tags])=>{
    const tagsList=(name.toLowerCase()+' '+tags).split(' ');
    return (cap&&['under','below','less than','<'].includes(cap[1])?cost<price:cost<=price) && life>=hours && (!inches||size===inches) && terms.every(w=>tagsList.includes(w));
  }).sort((a,b)=>a[1]-b[1]);
}
function searchDemo(){
  canvas.innerHTML='<form id="query"><label for="words">Search five sample laptops</label><div class="row input-row"><input type="search" id="words" required value="Travel laptop under $1,200" maxlength="140"><button class="pill primary">Search</button></div></form><div class="chips"><button>Gaming under $1500</button><button>14 inch, 12h battery</button><button>Travel under $1200</button></div><div class="output" aria-live="polite"></div>';
  function show(){
    const result=matchCatalog($('#words').value);
    $('.output').innerHTML=result.length?result.map(([name,cost,size,life,weight])=>'<div class="row"><div>'+name+'<small>'+size+'″ display · '+life+'h battery · '+weight+' kg</small></div><strong>$'+cost.toLocaleString('en-US')+'</strong></div>').join(''):'No matches. Try travel, gaming, screen size, battery hours or a different budget.';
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

function createBrief() {
  if (!task.value.trim()) {
    task.setAttribute('aria-invalid', 'true');
    taskError.textContent = 'Describe the task in a few words to create your brief.';
    task.focus();
    task.scrollIntoView({block:'center', behavior:'instant'});
    return;
  }
  clearTaskError();
  preview.textContent=['Traceloft / Project brief',$('#interest').value,'','Current task',$('#task').value.trim(),'','Tools and data sources',$('#systems').value.trim()||'To be discussed','','Success criteria',$('#metric').value.trim()||'To be agreed during discovery','','For the first conversation','Bring a redacted example, an exception and the name of the person who approves the result.'].join('\n');
  const download = $('#download');
  // Keep the download inside the modal and directly tied to the user's tap.
  if (download.hasAttribute('href')) URL.revokeObjectURL(download.href);
  showBriefStep(true);
  download.href = URL.createObjectURL(new Blob([preview.textContent], {type:'text/plain;charset=utf-8'}));
}

task.addEventListener('input', () => { if (task.value.trim()) clearTaskError(); });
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
