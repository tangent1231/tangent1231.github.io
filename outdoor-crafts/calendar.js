/* Shared calendar and scoring rules. Dates are China Standard Time day numbers. */
(function(win){
'use strict';
const t=win.Lang.t,ms=86400000,zone=8*3600000;
const day=(now=Date.now())=>Math.floor((now+zone)/ms);
const week=d=>d-((d+3)%7+7)%7;
const kinds=['paper','bamboo','kite','dye'];
const schedule=['b0','k1','d0','p1','b1','k2','d2','p2','b2','k0','d3','p4','b3','p3','k3','d1','p0'];
const epoch=Math.floor(Date.UTC(2026,11,17)/ms);
const groups={p:'paper',b:'bamboo',k:'kite',d:'dye'};
const rooms={
 paper:['剪紙坊','剪纸坊','Paper cutting'],bamboo:['竹編坊','竹编坊','Bamboo'],
 kite:['紙鳶坊','纸鸢坊','Kites'],dye:['藍染坊','蓝染坊','Indigo']
};
const rubric={
 paper:[[450,300,250],['輪廓','連接','鏤花'],['轮廓','连接','镂花'],['Shape','Joins','Detail']],
 bamboo:[[200,500,300],['排篾','挑編','裁形收邊'],['排篾','挑编','裁形收边'],['Lay','Weave','Finish']],
 kite:[[350,350,300],['扎骨','糊面','彩繪'],['扎骨','糊面','彩绘'],['Frame','Paste','Paint']],
 dye:[[300,350,350],['排花','刮漿','刮白'],['排花','刮浆','刮白'],['Design','Paste','Reveal']]
};
const room=id=>t.apply(null,rooms[id]);
const list=key=>key==='paper'?win.Motifs:win.Crafts[key].items;
const get=(key,i)=>{
 const item=list(key)[i];
 if(!item)return null;
 return {kind:key,index:i,id:key+'.'+item.id,item,stars:item.stars,
  get name(){return key==='paper'?item.name:t.apply(null,item.name)},
  get desc(){return key==='paper'?t('徒手剪紙','徒手剪纸','Freehand cutting'):t.apply(null,item.desc)},
  get room(){return room(key)}}
};
function all(kind){return list(kind).map((_,i)=>get(kind,i))}
function find(id){
 if(typeof id!=='string')return null;
 for(let k=0;k<kinds.length;k++){
  const key=kinds[k],a=list(key);
  for(let i=0;i<a.length;i++)if(key+'.'+a[i].id===id)return get(key,i)
 }
 return null
}
function daily(n=day()){
 const code=schedule[((n-epoch)%schedule.length+schedule.length)%schedule.length];
 const piece=get(groups[code[0]],Number(code[1]));piece.day=n;return piece
}
function date(n=day()){
 const d=new Date(n*ms);
 return t((d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日',(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日',
 ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+' '+d.getUTCDate())
}
function rules(id){
 const r=rubric[id];
 return {max:r[0].slice(),names:t(r[1],r[2],r[3])}
}
function grade(id,marks){
 // Round the total once to keep equal performance comparable between crafts.
 const raw=rules(id).max.map((m,i)=>m*Math.min(1,Math.max(0,Number(marks[i])||0)));
 const points=raw.map(Math.floor);
 const remainder=Math.round(raw.reduce((sum,x)=>sum+x,0))-points.reduce((sum,x)=>sum+x,0);
 raw.map((x,i)=>({i,f:x-points[i]})).sort((a,b)=>b.f-a.f||a.i-b.i).slice(0,remainder).forEach(p=>points[p.i]++);
 return {points,score:points.reduce((a,b)=>a+b,0)}
}
win.CraftCalendar={day,week,room,kinds,get,all,find,daily,date,rules,grade,untilMidnight:()=>ms-((Date.now()+zone)%ms)+80};
})(window);
