'use strict';
const el=id=>document.getElementById(id),form=el('form'),nick=el('nick');
const provinces=new Set('湖南 湖北 广东 广西 四川 河南 河北 江苏 浙江 山东 山西 云南 贵州 青海 陕西 甘肃 新疆 西藏 辽宁 黑龙江 吉林 福建 江西 海南 内蒙古 宁夏 安徽 台湾'.split(' '));
let problem='',jumping=false;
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
 el('codeHint').textContent=problem?'':'点上面的按钮复制，再到绿联的「自定义昵称」里粘贴、选文件上传，就完成了。';
 el('copy').disabled=!!problem;el('copy').textContent='复制';
 el('problem').textContent='';el('manual').hidden=true;
}
function selectNick(){nick.focus();nick.select();nick.setSelectionRange(0,nick.value.length)}
async function copy(go){
 if(jumping)return;
 if(problem){el('problem').textContent=problem;return}
 const v=nick.value;
 let ok=false;
 try{await navigator.clipboard.writeText(v);ok=true}catch{
  try{selectNick();ok=document.execCommand('copy')}catch{}
 }
 if(nick.value!==v)return;
 if(ok){
  el('copy').textContent='已复制';
  if(go){jumping=true;el('go').textContent='已复制，请在绿联云粘贴';el('manual').hidden=false;el('manualText').textContent='若未自动跳转，请点下方链接。';location.assign(el('direct').href)}
 }else{
  el('manual').hidden=false;el('manualText').textContent='浏览器未允许自动复制。请长按或选中上方完整昵称，复制后再打开绿联云。';selectNick()
 }
}
el('help').onclick=()=>el('rules').showModal();
el('close').onclick=()=>el('rules').close();
form.addEventListener('input',update);
form.addEventListener('change',e=>{if(e.target.name==='role')update()});
el('copy').onclick=()=>copy(false);nick.onclick=selectNick;
form.onsubmit=e=>{e.preventDefault();copy(true)};
window.addEventListener('pageshow',e=>{if(e.persisted){jumping=false;el('go').textContent='复制并前往上传';update()}});
update()
