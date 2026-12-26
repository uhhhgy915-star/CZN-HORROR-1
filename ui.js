/* UI — ภาพพื้นหลัง, ภาพตัวละคร, การเลือกตัวละคร, ปุ่มล้างข้อมูลทั้งหมด */
const BGIMG={
  school:'images/cg-assembly.webp',
  hall:'images/bg-canteen.webp',
  ghost:'images/bg-ghost.webp',
  home:'images/bg-home-sung.webp',
  room:'images/bg-home-sung.webp',
  mansion:'images/bg-mansion.webp',
  old:'images/bg-old.webp'
};
const PORT={'ซุง':'char-sung-normal.webp','เอเนีย':'char-aenia.webp','แม่':'char-mom-normal.webp','หัวหน้าหน้ากาก':'char-boss.webp'};
const MOM_CREEPY=['A8','A9','A10','A11','A12'];

/* ---------- portrait element ---------- */
const portraitBox=$('#portrait');
portraitBox.style.cssText='position:absolute;left:0;right:0;top:4%;bottom:38%;z-index:1;pointer-events:none;display:none;justify-content:center';
portraitBox.querySelector('.sil').style.display='none';
portraitBox.querySelector('.nm').style.display='none';
const pImg=document.createElement('img');
pImg.id='pImg';
pImg.alt='';
pImg.style.cssText='height:100%;max-width:100%;object-fit:contain;object-position:bottom;transition:opacity .3s,filter .3s';
portraitBox.appendChild(pImg);

function portraitFor(line){
  if(!line)return;
  const sp=line[0];
  if(!sp){portraitBox.style.display='none';return}      /* บรรยาย: ซ่อนภาพ ไม่ให้ค้างจากฉากก่อน */
  let f=PORT[sp];
  if(sp==='แม่'&&st&&MOM_CREEPY.includes(st.currentScene))f='char-mom-creepy.webp';
  if(!f){portraitBox.style.display='none';return}
  pImg.src='images/'+f;
  pImg.style.opacity='1';
  portraitBox.style.display='flex';
}

/* ---------- background image per location ---------- */
const _goUI=go;
go=function(id){
  portraitBox.style.display='none';
  _goUI(id);
  const s=SCN[id];
  const b=$('#bg');
  const img=s&&BGIMG[s.bg];
  b.style.backgroundImage=img?'url('+img+')':'';
  b.style.backgroundSize='cover';
  b.style.backgroundPosition='center';
  if(!s||!(s.L&&s.L.length))portraitBox.style.display='none';
};

/* update portrait when each line starts */
const _nextLineUI=nextLine;
nextLine=function(){_nextLineUI();if(qi>0)portraitFor(queue[qi-1])};

/* ---------- character select ---------- */
const _openSlotsUI=openSlots;
openSlots=function(m,fromPlay){_openSlotsUI(m,fromPlay);buildChars(m)};
function buildChars(m){
  const box=$('#charSel');
  if(m!=='new'){box.style.display='none';return}
  box.style.display='flex';
  box.innerHTML=
   '<div class="card char-card" id="cSung" style="flex-direction:row;align-items:center;gap:12px;cursor:pointer;border-color:var(--red)">'+
     '<img src="images/char-sung-normal.webp" alt="ซุง" style="width:84px;height:112px;object-fit:cover;border-radius:4px;border:1px solid #333;flex:none">'+
     '<div style="flex:1"><h4>ซุง</h4><div class="meta">นักเรียนมัธยมปลาย · เรียนเก่ง<br>ชอบทำตัวลึกลับ · เล่นได้</div></div>'+
     '<span class="tag" style="border-color:var(--red);color:var(--red)">เลือกแล้ว</span>'+
   '</div>'+
   '<div class="card char-card lock" id="cAenia" style="flex-direction:row;align-items:center;gap:12px;cursor:pointer">'+
     '<img src="images/char-aenia.webp" alt="เอเนีย" style="width:84px;height:112px;object-fit:cover;border-radius:4px;border:1px solid #333;flex:none;filter:grayscale(.85) brightness(.6)">'+
     '<div style="flex:1"><h4>เอเนีย</h4><div class="meta">เก่งชีววิทยา · ยังไม่เปิดให้เล่น</div></div>'+
     '<span class="tag">COMING SOON</span>'+
   '</div>'+
   '<p style="color:var(--mute);font-size:12px;margin:0;text-align:center">เลือกช่องบันทึกด้านล่างเพื่อเริ่มเกม</p>';
  $('#cAenia').onclick=()=>ask('COMING SOON','เอเนียยังไม่เปิดให้เล่นในตอนนี้ เลือกซุงเพื่อเริ่มเรื่องได้เลย',null,'ตกลง');
}

/* ---------- thumbnails in save slots ---------- */
const _renderSlotsUI=renderSlots;
renderSlots=async function(){
  await _renderSlotsUI();
  const all=await dbAll();
  document.querySelectorAll('#slotList .card').forEach((c,i)=>{
    const d=all[i];if(!d)return;
    const s=SCN[d.currentScene]||{};
    const img=BGIMG[s.bg];
    const t=c.querySelector('.thumb');
    if(t&&img){t.style.backgroundImage='url('+img+')';t.style.backgroundSize='cover';t.style.backgroundPosition='center'}
  });
};

/* ---------- ตัวเลือก: ยกกล่องข้อความขึ้นให้พ้นปุ่ม + พับเก็บได้ ---------- */
function liftBox(px){$('#box').style.bottom='';$('#choices').style.bottom=px?$('#box').offsetHeight+'px':''}
$('#box').style.height='32%';
$('#box').style.minHeight='190px';
portraitBox.style.bottom='34%';
portraitBox.style.left='12%';
portraitBox.style.right='12%';
pImg.style.maxWidth='100%';
const _showChoicesUI2=showChoices;
showChoices=function(list){
  _showChoicesUI2(list);
  const box=$('#choices');
  box.dataset.hid='';
  const tg=document.createElement('button');
  tg.className='btn sm';tg.id='chToggle';tg.textContent='ซ่อนตัวเลือก';
  tg.style.alignSelf='flex-end';
  tg.onclick=(e)=>{
    e.stopPropagation();
    const hide=!box.dataset.hid;
    box.dataset.hid=hide?'1':'';
    [...box.children].forEach(el=>{if(el!==tg)el.style.display=hide?'none':''});
    tg.textContent=hide?'แสดงตัวเลือก':'ซ่อนตัวเลือก';
    box.style.background=hide?'transparent':'';
    liftBox(hide?tg.offsetHeight+16:box.offsetHeight);
  };
  box.insertBefore(tg,box.firstChild);
  requestAnimationFrame(()=>liftBox(box.offsetHeight));
};
/* สไตล์ตัวเลือกใหม่: หัวข้อ + ปุ่มมีแถบสีแดง ไม่มีปุ่มซ่อน */
const _showChoicesUI3=showChoices;
showChoices=function(list){
  _showChoicesUI3(list);
  const box=$('#choices');
  const old=$('#chToggle');if(old)old.remove();
  box.style.background='linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.94) 16%)';
  box.style.gap='8px';
  const head=document.createElement('div');
  head.textContent='เลือกคำตอบ';
  head.style.cssText='font-size:12px;letter-spacing:.35em;color:var(--gold);text-align:center;margin-bottom:2px';
  box.insertBefore(head,box.firstChild);
  box.querySelectorAll('.btn').forEach(b=>{
    b.style.textAlign='left';
    b.style.padding='13px 16px 13px 18px';
    b.style.fontSize='15px';
    b.style.lineHeight='1.5';
    b.style.borderLeft='3px solid var(--red)';
    b.style.background='linear-gradient(90deg,rgba(90,10,23,.55),rgba(12,12,16,.92))';
  });
};
const _pickUI=pick;
pick=function(c){liftBox(0);_pickUI(c)};

/* ---------- reset all saves (ล้างข้อมูลทั้งหมด) ---------- */
const resetBtn=document.createElement('button');
resetBtn.className='btn';
resetBtn.textContent='ล้างข้อมูลเซฟทั้งหมด';
resetBtn.style.borderColor='#6b1020';
resetBtn.onclick=()=>ask('ล้างข้อมูลทั้งหมด?','ข้อมูลเซฟทั้ง 3 ช่องจะถูกลบถาวรและกู้คืนไม่ได้',async()=>{
  await dbDel(1);await dbDel(2);await dbDel(3);
  st=null;
  alert_('ล้างข้อมูลทั้งหมดแล้ว');
},'ล้างทั้งหมด');
$('#settings .card').appendChild(resetBtn);
