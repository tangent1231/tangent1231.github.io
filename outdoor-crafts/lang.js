(function(){
'use strict';
const codes=['zh-Hant','zh-Hans','en'],key='craft.language.1';
let selected=0,revision=0,writer=Promise.resolve();
const t=(h,s,e)=>selected===1?s:selected===2?e:h;
function label(query,txt){
 const node=document.querySelector(query);
 for(let i=0;i<node.childNodes.length;i++){
  const child=node.childNodes[i];
  if(child.nodeType===3&&child.nodeValue.trim()){child.nodeValue=txt;return}
 }
}
function show(muted,challenge){
 const $=id=>document.getElementById(id);
 const code=codes[selected];
 document.documentElement.lang=code;
 const brand=t('出門學非遺','出门学非遗','Crafts in Nature');
 const workshop=t('剪紙坊','剪纸坊','Paper Cutting');
 document.title=$('studio').hidden?brand:brand+' · '+workshop;
 label('h1',brand);
 label('#logo p',t('散一次步，學一招手藝','散一次步，学一招手艺','One walk. One traditional craft.'));
 label('.bamboo',t('竹編坊','竹编坊','Bamboo'));
 label('.dye',t('藍染坊','蓝染坊','Indigo'));
 label('.kite',t('紙鳶坊','纸鸢坊','Kites'));
 label('.place.red',workshop+' ');
 const daily=window.CraftCalendar.daily();
 label('.line b',t('今日同題','今日同题','DAILY CHALLENGE')+' · '+daily.room);
 label('#entry',daily.name);
 $('entry').setAttribute('aria-label',t('今日同題','今日同题','Daily challenge')+' · '+daily.name);
 label('#nav [data-to=workshops]',t('選工坊','选工坊','Workshops'));
 label('#nav [data-to=rank]',t('手藝榜','手艺榜','Leaderboard'));
 label('#nav [data-to=album]',t('我的手帖','我的手帖','My Journal'));
 $('village').alt=t('竹林和石橋之間的手藝小村','竹林和石桥之间的手艺小村','A craft village by a stone bridge and a bamboo grove');
 $('roomtitle').textContent=workshop;
 $('subtitle').textContent=challenge?t('今日同題','今日同题','Daily')+' · '+daily.name:t('連紋剪紙 · 手牽手','连纹剪纸 · 手牵手','Hand in Hand');
 const steps=t(['摺紙','下剪','展紙','入景'],['折纸','下剪','展纸','入景'],['Fold','Cut','Unfold','Frame']);
 document.querySelectorAll('#steps span').forEach((el,i)=>el.textContent=steps[i]);
 const aria=(sel,txt)=>document.querySelector(sel).setAttribute('aria-label',txt);
 aria('#door',t('走進剪紙坊','走进剪纸坊','Enter the paper cutting workshop'));
 aria('[data-to=home]',t('返回村落','返回村落','Back to the village'));
 aria('[data-to=help]',t('請教師傅','请教师傅','Ask the artisan'));
 aria('#work',t('摺紙與剪紙操作區','折纸与剪纸操作区','Folding and cutting surface'));
 aria('#sound',muted?t('開啟音效','开启音效','Sound on'):t('關閉音效','关闭音效','Sound off'));
 aria('#close',t('關閉','关闭','Close'));
 aria('#language',t('切換語言','切换语言','Change language'));
 $('language').title=t('切換語言','切换语言','Change language');
 $('language').querySelector('span').textContent=t('繁','简','EN');
}
function options(){
 return '<div class="langs">'+['繁體中文','简体中文','English'].map((name,i)=>'<button lang="'+codes[i]+'" data-to="locale" data-locale="'+codes[i]+'" aria-pressed="'+(i===selected)+'"><span>'+name+'</span><b>'+(i===selected?'✓':'')+'</b></button>').join('')+'</div>'
}
async function restore(){
 const v=revision;
 const index=codes.indexOf(await window.CraftBridge.get(key));
 if(index>=0&&v===revision){selected=index;return true}return false
}
function choose(code){
 if(codes.indexOf(code)===-1)return;
 revision++;selected=codes.indexOf(code);
 writer=writer.then(()=>window.CraftBridge.set(key,code)).catch(()=>false);
 return writer
}
window.Lang={t,show,options,restore,choose,get code(){return codes[selected]}};
})();
