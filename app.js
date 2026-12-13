'use strict';
const el=id=>document.getElementById(id),form=el('form'),nick=el('nick');
const provinces=new Set('湖南 湖北 广东 广西 四川 河南 河北 江苏 浙江 山东 山西 云南 贵州 青海 陕西 甘肃 新疆 西藏 辽宁 黑龙江 吉林 福建 江西 海南 内蒙古 宁夏 安徽 台湾'.split(' '));
let problem='',jumping=false;
const UA=navigator.userAgent||'';
const IS_WECHAT=/MicroMessenger/i.test(UA);
const IS_QQ=!IS_WECHAT&&/(?:^|\s)QQ\/\d/i.test(UA);
function update(){
 const role=form.elements.role.value,grad=role==='毕业';
 el('classField').hidden=el('class').disabled=grad;
 el('cityField').hidden=el('city').disabled=!grad;
 el('class').required=!grad;el('city').required=grad;
 const clean=v=>v.trim().replace(/\s+/g,'').replace(/[-_－—–｜|]/g,'·');
 const name=clean(el('name').value),place=clean(el(grad?'city':'class').value);
 problem='';
 if(!name||!place)problem='请先填完上面的信息。';
 else if(/[<>:"/\\?*\x00-\x1f]/.test(name+place))problem='请去掉特殊符号后再试。';
 else if(grad&&(provinces.has(place)||/(省|自治区)$/.test(place)||place.length<2||/[0-9班]|街道|小区|门牌/.test(place)))problem='请填写照片或视频拍摄地，精确到市即可，例如邵阳市。';
 else if(!grad&&!/[0-9一二三四五六七八九十班]/.test(place))problem='请填写班级，例如 2503 班。';
 const label=[role,name,place].join('-');
 if(label.length>50)problem='昵称过长，请精简姓名或班级、城市。';
 nick.value=problem?'':label;
 el('codeHint').textContent=problem?'':'填好昵称，点下面的按钮复制，再到下一个页面粘贴。';
 el('copy').disabled=!!problem;el('copy').textContent='复制';
 el('problem').textContent='';el('go').textContent='复制昵称，去上传作品';
 el('steps').hidden=true;jumping=false;
}
function selectNick(){nick.focus();nick.select();nick.setSelectionRange(0,nick.value.length)}
function showSteps(msg,manual){
 el('steps').hidden=false;
 el('steps').classList.toggle('warn',!!manual);
 el('stepsDone').textContent=msg;
 el('stepsManual').hidden=!manual;
 el('stepsAuto').hidden=!!manual;
}
function openNext(manual){
 el('next').hidden=false;
 el('next').classList.toggle('warn',!!manual);
 el('nextTitle').textContent=manual?'昵称需要你手动复制':'✓ 昵称已复制';
 el('nextBody').innerHTML=manual
  ? '浏览器没让你自动复制。请长按上面框里的昵称，选「全选 → 复制」，再粘到下一个页面的昵称框里。'
  : '<b>下一步就一件事：</b>打开的页面上有个框，写着「请输入自定义昵称（必填）」，<b>把昵称粘进这个框</b>，再选照片或视频上传。空着或随便填，作品就认不到你。';
 if(IS_QQ&&!manual)el('nextBody').innerHTML+='<span class="warnline">在 QQ 里传<b>视频</b>容易失败。先点右上角「⋯ → 在浏览器打开」，用手机浏览器上传更稳。</span>';
 el('nextNick').textContent=nick.value;
 el('nextNick').hidden=!nick.value;
}
async function copy(go){
 if(jumping)return;
 if(problem){el('problem').textContent=problem;return}
 const v=nick.value;
 let ok=false;
 try{await navigator.clipboard.writeText(v);ok=true}catch{
  try{selectNick();ok=document.execCommand('copy')}catch{}
 }
 if(nick.value!==v)return;
 el('copy').textContent=ok?'已复制':'复制';
 if(!ok)selectNick();
 if(go){
  jumping=true;
  el('go').textContent='已复制，去下一页粘贴';
  openNext(!ok);
  return;
 }
 showSteps(ok?'昵称已复制':'需要你手动复制昵称',!ok);
}
el('help').onclick=()=>el('rules').showModal();
el('close').onclick=()=>el('rules').close();
el('nextClose').onclick=()=>{el('next').hidden=true};
el('nextGo').onclick=()=>{el('next').hidden=true;showSteps('昵称已复制',false)};
el('nextAgain').onclick=()=>copy(false);
form.addEventListener('input',update);
form.addEventListener('change',e=>{if(e.target.name==='role')update()});
el('copy').onclick=()=>copy(false);
el('again').onclick=()=>copy(false);
nick.onclick=selectNick;
form.onsubmit=e=>{e.preventDefault();copy(true)};
if(IS_QQ)el('qqbar').hidden=false;
el('copylink').onclick=async()=>{
 const u=location.href;
 let ok=false;
 try{await navigator.clipboard.writeText(u);ok=true}catch{}
 if(!ok){
  const t=document.createElement('textarea');
  t.value=u;t.setAttribute('readonly','');
  t.style.position='fixed';t.style.opacity='0';
  document.body.appendChild(t);t.select();
  try{ok=document.execCommand('copy')}catch{}
  t.remove();
 }
 el('copylink').textContent=ok?'已复制，粘到浏览器地址栏':'请手动复制地址栏网址';
};;
window.addEventListener('pageshow',e=>{if(e.persisted)update()});
update()
