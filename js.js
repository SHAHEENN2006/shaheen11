
const SUBJECTS = [
  { code:"ENG",  name:"اللغة الإنجليزية", doctor:"د/ مبروك إسماعيل",
    pdfs:[ {title:"المحاضرة 1 (Drive مثال)", url:"https://drive.google.com/file/d/1YXmuqAsZ4yDU8LuRMDDZwRZPiI2BnONp/preview"} ] },
  { code:"PHYS", name:"فيزياء", doctor:"د/ جمال عبد الحكيم",
    pdfs:[ {title:"Mathematics 2026", url:"./فيزياء/Mathematics%202026.pdf"} ] },
  { code:"ICS",  name:"مقدمة في علوم الحاسب", doctor:"د/ مجدي عبد البر", pdfs:[] },
  { code:"MIS",  name:"مقدمة في نظم المعلومات", doctor:"د/ أحمد أمين", pdfs:[] },
  { code:"CALC", name:"تفاضل وتكامل", doctor:"د/ حسن صلاح", pdfs:[] },
  { code:"MATH0",name:"Math 0",  doctor:"د/ جمال عبد الحكيم", pdfs:[] },
];


const SCHEDULE = {
  "السبت":[
    { title:"محاضرة لغة إنجليزية", teacher:"د/ مبروك إسماعيل", room:"ق 406", time:"8:30 – 10:30" },
    { title:"محاضرة مقدمة في علوم الحاسب", teacher:"د/ مجدي عبد البر", room:"ق 406", time:"10:30 – 12:30" },
    { title:"سكشن مقدمة في علوم الحاسب", teacher:"م/ طاهر أبو زيد", room:"معمل 506", time:"12:30" },
    { title:"سكشن مقدمة في علوم الحاسب", teacher:"م/ حسين البطران", room:"ق 405", time:"12:30" },
    { title:"سكشن فيزياء", teacher:"م/ فاطمة إسماعيل", room:"ق 408", time:"2:00" },
  ],
  "الاثنين":[
    { title:"محاضرة فيزياء", teacher:"د/ جمال عبد الحكيم", room:"ق 301", time:"8:30 – 10:30" },
    { title:"محاضرة مقدمة في نظم المعلومات", teacher:"د/ أحمد أمين", room:"", time:"10:30 – 12:30" },
    { title:"سكشن نظم المعلومات", teacher:"م/ طاهر أبو زيد", room:"معمل 506", time:"12:30" },
    { title:"سكشن علوم حاسب", teacher:"م/ حسين البطران", room:"ق 405", time:"12:30" },
  ],
  "الأربعاء":[
    { title:"محاضرة تفاضل وتكامل", teacher:"د/ حسن صلاح", room:"ق 101", time:"8:30 – 10:30" },
    { title:"سكشن تفاضل وتكامل", teacher:"م/ طارق عصام", room:"ق 503", time:"10:30" },
  ],
  "الخميس":[
    { title:"Math 0", teacher:"د/ جمال عبد الحكيم", room:"", time:"8:30" },
    { title:"سكشن تفاضل وتكامل", teacher:"م/ طارق عصام", room:"ق 206", time:"—" },
    { title:"سكشن إنجليزي", teacher:"م/ هبة أشرف أحمد", room:"ق 406", time:"12:30" },
  ],
};

const $ = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));

function updateClock(){
  const n=new Date(); let h=n.getHours(), m=String(n.getMinutes()).padStart(2,'0');
  const ampm=h>=12?'PM':'AM'; h=h%12||12;
  $('#clock').textContent=`${String(h).padStart(2,'0')}:${m} ${ampm}`;
}
setInterval(updateClock,1000); updateClock();

/* ثيم */
const themeToggle=$('#theme-toggle');
function applyTheme(t){document.documentElement.setAttribute('data-theme',t);localStorage.setItem('shaheen-theme',t);themeToggle.checked=(t==='light');}
themeToggle.addEventListener('change',e=>applyTheme(e.target.checked?'light':'dark'));
applyTheme(localStorage.getItem('shaheen-theme')||'dark');

/* ======= تخزين محلي للينكات التي يضيفها المستخدم ======= */
const LS_KEY='shaheen-user-files'; // { [code]: [{title,url}], ... }
function readUserFiles(){ try{ return JSON.parse(localStorage.getItem(LS_KEY)||'{}'); }catch{ return {}; } }
function writeUserFiles(data){ localStorage.setItem(LS_KEY, JSON.stringify(data)); }

const loginScreen=$('#login-screen');
$('#login-form').addEventListener('submit',(e)=>{
  e.preventDefault();
  const name=$('#username').value.trim();
  if(!name) return alert('من فضلك اكتب اسمك');
  localStorage.setItem('shaheen-user',name);
  loginScreen.style.display='none';
  setWelcome(name);
});
const savedUser=localStorage.getItem('shaheen-user');
if(savedUser){loginScreen.style.display='none';setWelcome(savedUser);}
function setWelcome(name){$('#welcome-text').textContent=`أهلًا ${name}، بالتوفيق يا بشمهندس/ة `;}

/* ========= بطاقات المواد ========= */
const subjectsWrap=$('#subjects');
function renderSubjects(){
  subjectsWrap.innerHTML='';
  SUBJECTS.forEach(sub=>{
    const card=document.createElement('article');
    card.className='card';
    card.innerHTML=`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div class="badge">${sub.code}</div>
        <div class="doctor">${sub.doctor}</div>
      </div>
      <strong>${sub.name}</strong>
      <p class="muted" style="margin:0">اضغط لعرض/إضافة ملفات المادة</p>
    `;
    card.addEventListener('mousemove', (e)=>{
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    card.addEventListener('click',()=>openSheet(sub));
    subjectsWrap.appendChild(card);
  });
}
renderSubjects();

/* ========= Center Sheet ========= */
const backdrop=$('#backdrop'); const sheet=$('#sheet'); const filesGrid=$('#files-grid'); const sheetTitle=$('#sheet-title');
const addFileLinkBtn = $('#add-file-link'); const filePicker = $('#file-picker');
$('#sheet-close').addEventListener('click',closeSheet);
backdrop.addEventListener('click',e=>{ if(e.target===backdrop) closeSheet(); });
window.addEventListener('keydown',e=>{ if(e.key==='Escape') closeSheet(); });

let currentSub = null;

function openSheet(sub){
  currentSub = sub;
  sheetTitle.textContent=`${sub.name} — ${sub.code}`;
  renderFiles(sub);
  backdrop.classList.add('open');
  requestAnimationFrame(()=>sheet.classList.add('open'));
  document.body.style.overflow='hidden';
}
function closeSheet(){
  sheet.classList.remove('open');
  setTimeout(()=>{ backdrop.classList.remove('open'); document.body.style.overflow=''; }, 200);
  currentSub = null;
}

/* ====== إضافة لينك / اختيار ملف ====== */
addFileLinkBtn.addEventListener('click', ()=>{
  if(!currentSub) return;
  const title = prompt('عنوان الملف؟ (مثال: Lecture 1)');
  if(!title) return;
  const urlRaw = prompt('ضع رابط الـ PDF (لو Google Drive ما يهمكش الصيغة، هنتصرف)');
  if(!urlRaw) return;
  const url = toEmbeddable(urlRaw);
  addUserFile(currentSub.code, {title, url});
  renderFiles(currentSub);
});

filePicker.addEventListener('change', (e)=>{
  if(!currentSub) return;
  const file = e.target.files?.[0];
  if(!file) return;
  if(file.type!=='application/pdf'){ alert('اختر ملف PDF فقط'); return; }
  const blobUrl = URL.createObjectURL(file); // مؤقت للجلسة الحالية فقط
  const title = file.name.replace(/\.pdf$/i,'');
  addUserFile(currentSub.code, {title:`${title} (محلي)`, url: blobUrl});
  renderFiles(currentSub);
  filePicker.value = '';
});

/* تخزين لينكات المستخدم */
function addUserFile(code, file){
  const data = readUserFiles();
  if(!data[code]) data[code] = [];
  data[code].unshift({title:file.title, url:file.url});
  writeUserFiles(data);
}

/* دمج ملفات المادة + ملفات المستخدم */
function getAllFilesFor(sub){
  const user = readUserFiles()[sub.code] || [];
  const base = Array.isArray(sub.pdfs) ? sub.pdfs : [];
  return [...user, ...base];
}

function renderFiles(sub){
  filesGrid.innerHTML='';
  const list = getAllFilesFor(sub);
  if(!list.length){
    filesGrid.innerHTML = `<div class="muted">لا توجد ملفات بعد. استخدم "إضافة لينك" أو "اختر PDF".</div>`;
    return;
  }
  list.forEach(f=>filesGrid.appendChild(makeFileItem(f,sub)));
}

function makeFileItem(file,sub){
  const item=document.createElement('div'); item.className='file-item';
  const cleanTitle = file.title || 'ملف';
  const title=document.createElement('div'); title.className='file-title'; title.textContent=cleanTitle;
  const actions=document.createElement('div'); actions.style.display='flex'; actions.style.flexWrap='wrap'; actions.style.gap='8px';

  const openBtn=document.createElement('button'); openBtn.className='btn'; openBtn.textContent='Open';
  openBtn.addEventListener('click',()=>{
    const url = toEmbeddable(file.url);
    if(!url) return alert('الرابط غير صالح');
    openPdf(url, `${sub.code} — ${cleanTitle}`);
  });

  const dl=document.createElement('a'); dl.className='btn success'; dl.textContent='Download';
  dl.href = file.url || 'javascript:void(0)';
  if(file.url) dl.setAttribute('download','');

  actions.append(openBtn,dl); item.append(title,actions); return item;
}

const scheduleGrid=$('#schedule-grid');
function renderSchedule(){
  scheduleGrid.innerHTML='';
  Object.entries(SCHEDULE).forEach(([day,items])=>{
    const col=document.createElement('div'); col.className='day';
    const h=document.createElement('h4'); h.textContent=day; col.appendChild(h);
    items.forEach(it=>{
      const slot=document.createElement('div'); slot.className='slot';
      const metaParts = [it.teacher, it.room, it.time].filter(Boolean);
      slot.innerHTML=`<div class="title">${it.title}</div>
                      <div class="meta">${metaParts.join(' — ')}</div>`;
      col.appendChild(slot);
    });
    scheduleGrid.appendChild(col);
  });
}
renderSchedule();

/* ========= PDF Modal ========= */
const pdfModal=$('#pdf-modal'); const pdfTitle=$('#pdf-title'); const pdfFrame=$('#pdf-frame');
$('#pdf-close').addEventListener('click',()=>pdfModal.classList.remove('open'));
function openPdf(url,title){
  pdfTitle.textContent=title;
  pdfFrame.src=url;
  pdfModal.classList.add('open');
}

/* ========= تحويل الروابط لتكون قابلة للعرض ========= */
function toEmbeddable(raw){
  if(!raw) return '';
  let url = raw.trim();

  // Google Drive: /view -> /preview
  if(/https?:\/\/drive\.google\.com\/file\/d\/[^/]+\/view/.test(url)){
    url = url.replace('/view', '/preview');
  }
  // /file/d/ID -> /preview
  if(/https?:\/\/drive\.google\.com\/file\/d\/[^/]+$/.test(url)){
    url = url + '/preview';
  }
  // open?id=ID -> /file/d/ID/preview
  const m = url.match(/open\?id=([A-Za-z0-9_-]+)/);
  if(m){
    url = `https://drive.google.com/file/d/${m[1]}/preview`;
  }

  // ترميز المسارات المحلية (خاصة العربية/المسافات)
  if(url.startsWith('./') || url.startsWith('/')){
    try{
      const parts = url.split('/');
      const last = parts.pop();
      const encodedLast = encodeURIComponent(last || '');
      url = [...parts, encodedLast].join('/');
    }catch{}
  }
  return url;
}

/* ========= ضوء الماوس العام ========= */
const cursorGlow = document.getElementById('cursor-glow');
let rafGlow = null, gx = 0, gy = 0;
function onMouseMove(e){
  gx = e.clientX; gy = e.clientY;
  if(!rafGlow){
    rafGlow = requestAnimationFrame(()=>{
      cursorGlow.style.setProperty('--x', gx+'px');
      cursorGlow.style.setProperty('--y', gy+'px');
      cursorGlow.classList.add('active');
      rafGlow = null;
    });
  }
}
window.addEventListener('mousemove', onMouseMove);
window.addEventListener('mouseleave', ()=> cursorGlow.classList.remove('active'));
 