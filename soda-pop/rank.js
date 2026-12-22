(function(){
'use strict';
const $=id=>document.getElementById(id),api=window.xhs&&window.xhs.miniTool;
const key='soda_personal_v1',tabs=Array.from($('periods').children);
let records=[],last=null,available=false,store=false,saved=false,settled=false;
let current='local',generation=0,done=null,fromResult=false,write=Promise.resolve();
let cache={},requests={},loading=null;
function refreshSummary(){
 const pos=records.indexOf(last);
 $('rankSummary').textContent=pos<0?'本局未进个人前 10':(pos===0?'个人新高':'个人第 '+(pos+1)+' 名')+' · '+last.score+' 爽点';
}
function togglePublic(flag){
 available=flag;
 tabs.slice(1).forEach(t=>{t.hidden=!flag});
 $('join').hidden=!available||!fromResult||!last||last.sent;
}
function valid(r){
 return r&&Number.isInteger(r.score)&&r.score>=0&&Number.isInteger(r.cans)&&Number.isInteger(r.total)&&Number.isFinite(r.time);
}
function merge(old){
 records=old.concat(records).sort((a,b)=>b.score-a.score||a.time-b.time).slice(0,10);
 if(last)refreshSummary();
}
async function init(version){
 togglePublic(!!(version>=9510&&api&&['submitScore','getRankList','getMyRank'].every(k=>typeof api[k]==='function')));
 store=!!(version>=9460&&api&&api.getStorage&&api.setStorage);
 if(store){
  try{
   const response=await api.getStorage({key});
   if(!response||!('data' in response))throw Error();
   const old=response.data?JSON.parse(response.data):[];
   if(!Array.isArray(old))throw Error();
   merge(old.filter(valid));saved=true;
  }catch(e){store=false}
 }
 settled=true;
 if(last)persist();
 if(done&&current==='local')renderLocal();
}
function persist(){
 if(!store||!settled)return;
 saved=false;
 const data=JSON.stringify(records.map(r=>({score:r.score,cans:r.cans,total:r.total,time:r.time})));
 write=write.then(async()=>{
  try{
   const res=await api.setStorage({key,data});
   saved=!!(res&&res.errMsg==='setStorage:ok');
  }catch(e){saved=false}
  if(done&&current==='local')renderLocal();
 });
}
function record(score,cans,total){
 last={score,cans,total,time:Date.now()};
 merge([last]);persist();
}
function row(rank,name,score,highlight){
 const line=document.createElement('div');line.className='recordRow'+(highlight?' current':'');
 ['b','span','strong'].forEach((tag,i)=>{
  const child=document.createElement(tag);child.textContent=[rank,name,score][i];line.appendChild(child);
 });
 $('rankRows').appendChild(line);
}
function renderLocal(){
 $('rankRows').textContent='';
 $('standing').textContent=records.length?'个人最高  '+records[0].score+'  爽点':'玩完一局，看看能拿多少爽点';
 records.forEach((r,i)=>{
  const date=new Date(r.time),when=(date.getMonth()+1)+'月'+date.getDate()+'日';
  row(i+1,(r===last?(fromResult?'本局':'上局'):when)+' · 消掉 '+r.total+' 个',r.score,r===last);
 });
 $('rankFooter').textContent=!settled?'正在读取战绩…':saved?'本机单局前 10 名 · 按爽点排名':store?'本局战绩尚未确认保存':'仅记录本次打开期间的前 10 局高分';
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function timeout(call){
 return new Promise((ok,fail)=>{
  const timer=setTimeout(()=>fail({errCode:-1}),5500);
  Promise.resolve().then(call).then(x=>{clearTimeout(timer);ok(x)},err=>{clearTimeout(timer);fail(err)});
 });
}
async function fetchPart(method,period){
 for(let i=0;;i++){
  try{return await timeout(()=>api[method]({board:1,period}))}
  catch(e){
   const code=e&&e.errCode;
   if(code===2002&&i<3)await delay(500*Math.pow(2,i));
   else if((code===2008||code===2999)&&i===0)await delay(1000);
   else throw e;
   if(!available)throw {errCode:1005};
  }
 }
}
function query(period){
 const now=Date.now(),stamp=Math.floor((now+28800000)/86400000);
 const hit=cache[period];
 if(hit&&now-hit.time<40000&&(period==='all'||hit.stamp===stamp))return Promise.resolve(hit.value);
 if(requests[period])return requests[period];
 const pending=Promise.all([fetchPart('getRankList',period),fetchPart('getMyRank',period)]).then(value=>{
  if(!Array.isArray(value[0].data)||!value[1].status)throw Error();
  if(requests[period]===pending)cache[period]={time:Date.now(),stamp,value};
  return value;
 });
 requests[period]=pending;
 const release=()=>{if(requests[period]===pending)delete requests[period]};
 pending.then(release,release);return pending;
}
function blocked(e){
 if(e&&(e.errCode===1005||e.errCode===10003)){
  togglePublic(false);
  if(done){select('local');$('rankFooter').textContent='公开榜暂未开放，仍可查看个人战绩'}
  return true;
 }
 return false;
}
function showMine(my){
 if(my.status==='EXACT')return '我排第 '+my.rank+' 名 · '+my.score+' 爽点';
 if(my.status==='OVER_LIMIT')return '我的排名 500+';
 if(my.status==='NO_SCORE')return '本期还没有成绩';
 if(my.status==='NOT_PARTICIPATING')return '还未参加公开排行';
 return '暂时查不到我的排名';
}
async function select(period){
 if(!available)period='local';
 current=period;const token=++generation;
 tabs.forEach(t=>{const on=t.dataset.period===period;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))});
 $('rankRows').textContent='';$('rankRows').scrollTop=0;$('retryRank').hidden=true;
 togglePublic(available);
 if(period==='local'){renderLocal();return}
 $('standing').textContent='正在读取排名…';
 $('rankFooter').textContent='';
 try{
  const pair=await query(period);
  if(token!==generation)return;
  const list=pair[0].data,mine=pair[1];
  $('standing').textContent=showMine(mine);
  list.forEach(r=>row(r.rank,r.nickname||'小红薯',r.score,mine.status==='EXACT'&&mine.rank===r.rank));
  $('rankFooter').textContent=list.length?('单局最高分 · 前 100 名'+(period==='day'?' · 北京时间零点更新':'')):'还没有人上榜';
 }catch(e){
  if(blocked(e)||token!==generation)return;
  $('standing').textContent=e&&e.errCode===2002?'榜单仍在准备中':'暂时没能读取排名';
  $('rankFooter').textContent='稍后再试，个人战绩仍可查看';
  $('retryRank').hidden=false;
 }
}
async function submit(){
 if(!available||loading||!last||last.sent||!fromResult)return;
 const entry=last;
 loading=entry;$('submitScore').disabled=true;$('submitScore').textContent='正在提交…';
 try{
  const res=await timeout(()=>api.submitScore({board:1,score:entry.score}));
  if(!res||!Number.isFinite(res.score))throw Error();
  entry.sent=true;cache={};requests={};
  if(done&&last===entry)select(current==='local'?'day':current);
 }catch(e){
  if(!blocked(e)&&done&&last===entry){
   if(e&&(e.errCode===2004||e.errCode===-1)){
    entry.sent=true;$('join').hidden=true;
    cache={};requests={};
    $('rankFooter').textContent='提交结果待确认，请在今日榜查看';
   }else $('rankFooter').textContent='暂时无法提交，请稍后再试';
  }
 }finally{loading=null;$('submitScore').disabled=false;$('submitScore').textContent='用本局成绩上榜'}
}
function show(result,onClose){
 done=onClose;fromResult=result;
 $('result').hidden=true;$('overlay').hidden=$('ranks').hidden=false;
 select('local');
}
$('rankClose').onclick=()=>{
 generation++;$('ranks').hidden=true;$('overlay').hidden=!fromResult;$('result').hidden=!fromResult;
 const fn=done;done=null;if(fn)fn();
};
tabs.forEach(t=>t.onclick=()=>select(t.dataset.period));
$('retryRank').onclick=()=>select(current);
$('submitScore').onclick=submit;
window.sodaRank={init,record,show};
})();
