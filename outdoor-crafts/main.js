(function(){
'use strict';
const $=id=>document.getElementById(id);
const L=window.Lang,t=L.t,bi=(a,b)=>t(a,a,b);
const pen={
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c6 6 6 14 0 20C6 16 6 8 12 2Z',
eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
hide:'M3 3L21 21M9 5Q16 3 22 12L18 16M5 8 2 12Q8 21 16 18',

cut:'M7 9 20 19M7 15 20 5M9 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M9 17.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
sound:'M4 9h4l5-4v14l-5-4H4ZM16 8q4 4 0 8M19 5q7 7 0 14',
quiet:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5M21 10l-5 5',
across:'M2 12h20M15 7l7 5-7 5',
back:'M16 4 8 12l8 8',close:'M6 6l12 12M6 18 18 6',undo:'M7 4 2 9l5 5M3 9h11a6 6 0 1 1 0 12h-4',
reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
book:'M12 6v15Q9 18 2 19V4q6-1 10 2 4-3 10-2v15q-7-1-10 2M5 8h3M16 8h3M5 12h3M16 12h3',
sun:'M1 16h22M5 20h14M6 15a6 6 0 0 1 12 0M12 2v3M3 6l2 2M21 6l-2 2M2 12H1M23 12h-1',
rank:'M2 21h20M4 18v-7h3v7M10.5 18V4h3v14M17 18V8h3v10',
teacher:'M2 12 12 4l10 8H2Zm4 0v2a6 6 0 0 0 12 0v-2M10 15v.5M14 15v.5M19 12v6M21 12v3',
photo:'M3 7h5l2-3h4l2 3h5v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
pic:'M3 4h18v16H3ZM4 17l6-7 5 5 2-2 4 4M16 8h.1',
fold:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15M15 6v15',
expand:'M1 12h22M6 7l-5 5 5 5M18 7l5 5-5 5',
save:'M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5',
brush:'M3 18q5-1 5-4l3 3q-1 5-8 4ZM9 13l9-10q3-2 3 1l-9 12Z'};
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+pen[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function btn(to,label,sym,cls){return '<button data-to="'+to+'" class="'+(cls||'primary')+'">'+(sym?'<i>'+icon(sym)+'</i>':'')+label+'</button>'}
const sec=(action,label,ic)=>btn(action,label,ic,'secondary');
const row=a=>'<div class="row">'+a+'</div>';
const S=window.PaperSound,B=window.CraftBridge,J=window.Journal;
let isTrace=false,busy=false,mode=false,muted=false,toastTimer=0,sh=0,saveSrc='',saved=false,holdId=null;
let craft='',framed=false,hasFrame=false;
const C=window.CraftCalendar;
const dailyName=()=>t('今日同題','今日同题','Daily');
const rankButton=()=>sec('rank',t('手藝榜','手艺榜','Scores'),'rank');
const penButton=()=>sec('drawInk',craft==='bamboo'?t('剪形','剪形','Trim'):t('手繪','手绘','Draw'),craft==='bamboo'?'cut':'brush');
let sessionDay=null,activePiece=null,craftGrade=null,challengeDay=null;
let recorded=-1,preferred='advanced';
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2350)}
function sheet(title,html){sh++;$('sheet').classList.remove('choosing','drawing','contest');$('toast').hidden=true;$('sheetTitle').textContent=title;$('content').innerHTML=html;$('shade').hidden=false;$('sheet').scrollTop=0}
function close(){sh++;$('shade').hidden=true;$('content').innerHTML=''}
function preview(src,isGuide){
 saveSrc=src;
 const hint=isGuide?t('沿黑線剪，保留灰色部分。','沿黑线剪，保留灰色部分。','Cut along the black lines. Keep the gray areas. '):'';
 sheet(isGuide?t('帶走紙樣','带走纸样','Printable pattern'):t('我的手藝作品','我的手艺作品','My handmade piece'),
 '<img id="print" alt="'+t('手藝作品','手艺作品','Handmade artwork')+'"><small>'+hint+t('可長按或右鍵儲存圖片。','可长按或右键保存图片。','Hold or right-click the image to save it.')+'</small>'+
 row((window.xhs&&!isGuide?sec('share',bi('分享作品','Share')):'')+btn('download',t('儲存圖片','保存图片','Save image'),'save')));
 $('print').src=src
}
const levels=()=>[t('入門跟剪','入门跟剪','Guided'),t('進階徒手','进阶徒手','Freehand'),t('空白創作','空白创作','Blank paper')];
function change(s){
 if(craft){craftView();return}
 const m=s.motif,d=m.design;
 if(mode)$('subtitle').textContent=dailyName()+' · '+m.name;
 else if(d)$('subtitle').textContent=L.code==='en'?m.title:m.title+' · '+t('對摺','对折','');
 const info=$('info'),actions=$('actions'),tools=$('tools');
 const scored=s.level==='advanced'&&!s.tracing;
 const open=s.phase==='open',cut=s.phase==='cut',scene=s.phase==='scene';
 $('studio').classList.toggle('reveal',scene);info.classList.toggle('cutting',cut);
 $('steps').querySelectorAll('span').forEach((el,i)=>el.classList.toggle('active',i===['fold','cut','open','scene'].indexOf(s.phase)));
 tools.hidden=!cut&&!scene;
 $('levels').hidden=s.phase!=='fold'||mode;
 let title='',sub='',a='',badge='';
 if(s.phase==='fold'){
   const choices=['guided','advanced','blank'];
   $('levels').innerHTML=choices.map((k,i)=>'<button data-to="level" data-level="'+k+'" aria-pressed="'+(s.level===k)+'">'+levels()[i]+'</button>').join('');
   title=s.level==='blank'?t('一張紙，隨心剪','一张纸，随心剪','Make your own pattern'):t('手牽手，別鬆開','手牵手，别松开','Hand in Hand');
   sub=s.level==='guided'?t('向左摺成四層，再沿虛線練習六道剪法。','向左折成四层，再沿虚线练习六道剪法。','Slide left to fold, then follow six guided cuts.'):
       s.level==='advanced'?t('向左摺紙，自由下剪。底紋可以隨時隱藏。','向左折纸，自由下剪。底纹可以随时隐藏。','Slide left to fold. Cut freely, with or without a guide.'):
       t('向左推摺，在空白紅紙上剪出自己的花樣。','向左推折，在空白红纸上剪出自己的花样。','Slide left to fold. Start with a blank sheet.');
   a=sec('story',t('看摺法','看折法','How to fold'),'book')+btn('fold',t('摺起紅紙','折起红纸','Fold paper'),'fold');
   badge=mode?t('今日同題  ·  連紋剪紙','今日同题  ·  连纹剪纸','Daily Challenge  ·  Paper Chain'):t('第一式　·　風琴摺','第一式　·　风琴折','Step 1  ·  Accordion fold')
 }else if(cut){
   const undo=sec('undo',bi('撤回','Undo'),'undo').replace('<button','<button '+(s.canUndo?'':'disabled '));
   const reset=sec('reset',t('重來','重来','Reset'),'reset');
   const traceBtn=sec('trace',s.tracing&&!s.hasSketch?bi('底稿','Photo'):bi('描影','Trace'),'photo');
   if(s.free){
     const model=sec('model',s.tracing?t('移除底稿','移除底稿','Clear'):s.showModel?t('藏底紋','藏底纹','Hide'):t('看底紋','看底纹','Guide'),s.showModel||s.tracing?'hide':'eye');
     tools.innerHTML=undo+model+(!mode?penButton()+traceBtn:'')+reset;
     title=s.tracing?t('照著風景剪','照着风景剪','Trace the landscape'):mode?t('徒手挑戰','徒手挑战','Freehand challenge'):
       s.level==='blank'||s.level==='guided'?t('自由剪','自由剪','Free cutting'):t('進階徒手剪','进阶徒手剪','Freehand cutting');
     if(s.cuts)title+='<small>'+s.cuts+t(' 刀',' 刀',s.cuts===1?' cut':' cuts')+'</small>';
     sub=s.tracing?t('沿底稿自由剪。從紙邊剪入，再回到紙邊。','沿底稿自由剪。从纸边剪入，再回到纸边。','Follow any shape in your photo. Cut from edge to edge.'):
       !s.cuts&&s.showModel?t('從左邊金線上方起剪，繞過髮髻，剪到右邊。','从左边金线上方起剪，绕过发髻，剪到右边。','Start above the left gold mark. Cut around the head to the right edge.'):
       s.cuts===1&&s.showModel&&s.stats.removed>.13?t('從金線下方剪出衣袖和裙襬，保留手掌。','从金线下方剪出衣袖和裙摆，保留手掌。','Cut the sleeves and skirt below the gold marks. Keep both hands intact.'):
       t('從紙邊剪入再剪出，或圍一圈鏤空。','从纸边剪入再剪出，或围一圈镂空。','Cut from edge to edge, or close a loop to make a hole.');
     badge=mode?t('今日同題　·　無吸附','今日同题　·　无吸附','Daily Challenge  ·  No snapping'):
       t('手剪　·　留住左右摺邊','手剪　·　留住左右折边','Keep a bridge on both folds');
     a=(s.level==='guided'&&s.step<s.limit?sec('switch',t('回到跟剪','回到跟剪','Guided mode')):sec('sample',t('看樣紙','看样纸','Example'),'book'))+
       btn('unfold',mode?t('展紙評分','展纸评分','Get score'):t('展開看看','展开看看','Unfold'),'expand')
   }else{
     const titles=d?d.labels.map(a=>t.apply(null,a)):t(['沿髮髻剪出上半身','剪出衣袖與繡鞋','在衣襟上鏤一朵花','鏤出左袖花紋','鏤出右袖花紋','補上眉眼與衣褶'],['沿发髻剪出上半身','剪出衣袖与绣鞋','在衣襟上镂一朵花','镂出左袖花纹','镂出右袖花纹','补上眉眼与衣褶'],['Cut around the head','Cut the sleeves and shoes','Cut out a flower','Carve the left sleeve','Carve the right sleeve','Finish the face and pleats']);
     tools.innerHTML=undo+penButton()+(s.step<s.limit?sec('switch',bi('自由剪','Freehand'),'cut'):'')+(s.step<s.outer?traceBtn:'')+reset;
     if(s.step<s.limit){
       title=titles[s.step]+'<small>'+(s.step+1)+' / '+s.limit+'</small>';
       sub=s.step===0?t('從左側亮點沿虛線剪，也可按住按鈕跟剪。','从左侧亮点沿虚线剪，也可按住按钮跟剪。','Trace from the dot, or hold the button to follow the line.'):!d&&s.step===1?t('從右邊起剪，保留兩側金線標出的手掌。','从右边起剪，保留两侧金线标出的手掌。','Start on the right. Leave the hands at the gold marks intact.'):t('按住跟剪，沿紋樣逐處鏤空。','按住跟剪，沿纹样逐处镂空。','Hold to cut out each detail.');
       badge=s.step<s.outer?t('第二式　·　剪輪廓','第二式　·　剪轮廓','Step 2  ·  Silhouette'):t('第三式　·　鏤花','第三式　·　镂花','Step 3  ·  Openwork');
       a=(s.step>=s.outer?sec('unfold',t('先展開','先展开','Unfold now'),'expand'):sec('hint',t('問師傅','问师傅','Tips'),'teacher'))+btn('hold',bi('按住跟剪','Hold to cut'),'cut','primary hold')
     }else{
       title=t('兩手留紙，四人相連','两手留纸，四人相连','Four figures, one chain');sub=t('雙指拉開紅紙，看看手掌有沒有連起來。','双指拉开红纸，看看手掌有没有连起来。','Spread two fingers to see if the hands join.');
       if(d)title=m.title;
       if(!s.stats.left||(!d&&!s.stats.right)){title=t('有一處紙邊剪斷了','有一处纸边剪断了','A fold was cut through');sub=t('可以撤回上一刀，也可以先展開看看。','可以撤回上一刀，也可以先展开看看。','Undo the last cut or unfold to check.')}
       a=sec('switch',t('再剪幾刀','再剪几刀','Add details'),'cut')+btn('unfold',t('展開紅紙','展开红纸','Unfold'),'expand');badge=t('連紋剪紙　·　已剪好','连纹剪纸　·　已剪好','Ready to unfold')
     }
   }
 }else if(open){
   if(!s.done){
    title=t('循著摺痕，慢慢展開','循着折痕，慢慢展开','Following the creases');a='<button class="secondary" disabled>'+t('展紙中','展纸中','Unfolding…')+'</button>'
   }else{
    if(scored&&recorded!==s.stamp){recorded=s.stamp;J.record(s.score,activePiece.id,sessionDay)}
    const broken=d?!s.stats.left:s.stats.links<3;
    title=broken?t('摺邊斷了','折边断了','A broken fold'):s.stats.fit<.55?t('一張紅紙，四連紋','一张红纸，四连纹','A fourfold pattern'):t('四個小人，牽住了','四个小人，牵住了','Four holding hands');
    sub=broken?t('摺邊要留一小段紅紙，回去撤回一刀試試。','折边要留一小段红纸，回去撤回一刀试试。','Undo your last cut and leave a strip at the fold.'):t('三處摺邊都留住了，帶作品去看風景吧。','三处折边都留住了，带作品去看风景吧。','All three joins held. Frame your work in a photo.');
    if(mode){
      title=t('手藝得分','手艺得分','Your score')+'<small>'+s.score+' / 1000</small>';
      sub=t('輪廓 ','轮廓 ','Shape ')+s.stats.outline+'　'+t('連接 ','连接 ','Joins ')+s.stats.connection+'　'+t('鏤花 ','镂花 ','Detail ')+s.stats.detail
    }
    badge=mode?t('今日同題　·　徒手剪','今日同题　·　徒手剪','Daily Challenge'):t('連紋剪紙　·　展紙','连纹剪纸　·　展纸','Paper chain  ·  Unfolded');
    a=sec('backCut',broken?t('回去修剪','回去修剪','Repair'):t('繼續剪','继续剪','Keep cutting'),'undo')+btn('scene',t('放進風景','放进风景','Frame it'),'pic')
   }
 }else{
   tools.innerHTML=sec('pick',t('換風景','换风景','Photo'),'photo')+sec('pattern',t('帶走紙樣','带走纸样','Pattern'),'fold')+(scored?rankButton():'')+sec('backCut',bi('再剪','Edit'),'cut');
   title=t('把今天的風景帶回家','把今天的风景带回家','Take the view home');sub=t('拖動紙人調整位置，雙指捏合可以縮放。','拖动纸人调整位置，双指捏合可以缩放。','Drag to move the paper. Pinch to resize.');
   a=sec('collect',saved?bi('已收藏','In journal'):t('收進手帖','收进手帖','Add to journal'),'book')+btn('picture',t('儲存作品','保存作品','Save artwork'),'save')
 }
 if(d){
  if(s.phase==='fold'){
    title=s.level==='blank'?t('一張紙，隨心剪','一张纸，随心剪','Make your own pattern'):m.title;
    sub=s.level==='guided'?t('向右對摺，跟著亮點分 '+s.limit+' 步剪出圖案。','向右对折，跟着亮点分 '+s.limit+' 步剪出图案。','Fold right and follow '+s.limit+' guided steps.'):
      s.level==='blank'?t('向右對摺，試試自己設計對稱圖案。','向右对折，试试自己设计对称图案。','Fold to the right. Design a mirrored pattern.'):
      t('向右對摺，剪半邊，展開就是完整圖案。','向右对折，剪半边，展开就是完整图案。','Fold right. Cut one side to create a mirrored pair.');
    badge=t('第一式　·　對摺','第一式　·　对折','Step 1  ·  Fold in half')
  }else if(cut){
    badge=m.name+'　·　'+t('留住左側摺邊','留住左侧折边','Keep the left fold');
    if(s.free&&s.showModel&&!s.tracing)sub=s.cuts===0?t('從左邊金線的上端起剪，沿外形回到下端。','从左边金线的上端起剪，沿外形回到下端。','Cut around the shape between the ends of the gold edge.'):
      s.cuts===1?m.tip:t('圈出喜歡的紋樣，別剪斷相連的紅紙。','圈出喜欢的纹样，别剪断相连的红纸。','Cut loops for detail. Keep paper between them.');
    if(!s.free&&s.step===s.limit&&s.stats.left)sub=t('向兩側拉開，看看對稱的圖案。','向两侧拉开，看看对称的图案。','Spread two fingers to open the design.')
  }else if(open&&s.done&&!mode){
    title=!s.stats.left?t('摺邊斷了','折边断了','A broken fold'):s.stats.fit<.45?t('我的對稱剪紙','我的对称剪纸','My mirror pattern'):m.title;
    if(s.stats.left)sub=t('一剪成雙，帶它去風景裡看看吧。','一剪成双，带它去风景里看看吧。','Two halves, one design. Try it against a landscape.');
    badge=m.name+'　·　'+t('展紙','展纸','Unfolded')
  }else if(scene)sub=t('拖動剪紙調整位置，雙指捏合可以縮放。','拖动剪纸调整位置，双指捏合可以缩放。','Drag the paper to move it. Pinch to resize.')
 }
 if(s.hasSketch&&cut&&s.free){
   title=t('沿手繪底稿剪','沿手绘底稿剪','Follow your sketch');
   sub=t('從紙邊剪入，或在中間繞一圈鏤花。','从纸边剪入，或在中间绕一圈镂花。','Cut in from the edge or close a loop to cut a hole.')
 }
 if(open&&s.done&&scored&&!mode)badge=m.name+'  ·  '+s.score+' / 1000';
 if(scene&&scored)title=activePiece.name+'<small>'+s.score+' / 1000</small>';
 if(s.phase==='fold'&&!mode){
  tools.hidden=false;tools.innerHTML=sec('patterns',t('換圖案','换图案','Patterns'),'brush');
 }
 $('studio').classList.toggle('picking',s.phase==='fold'&&!mode);
 info.innerHTML='<h3>'+title+'</h3>'+(sub?'<p>'+sub+'</p>':'');
 actions.innerHTML=a;$('badges').textContent=badge;
 if(!s.held)holdId=null;
 progress(s.progress);
 if(engine)engine.resize()
}
function progress(n){const el=document.querySelector('.hold');if(el)el.style.setProperty('--p',Math.round(n*100)+'%');if(n>0){const undo=$('tools').querySelector('[data-to=undo]');if(undo)undo.disabled=false}}
const engine=PaperWorkshop($('work'),{change,progress,toast});
const table=window.CraftTable($('table'),{change:craftView,toast,finish(image,key){
 craftGrade=C.grade(key,table.marks());
 const stamp=craftGrade.points.join();
 if(recorded!==stamp){J.record(craftGrade.score,activePiece.id,sessionDay);recorded=stamp}
 framed=true;saved=false;$('work').hidden=false;engine.frameArt(image,key,hasFrame);hasFrame=true;S.play('chime')
}});
function mountCraft(id,index,ranked){
 engine.stop();close();mode=!!ranked;
 activePiece=C.get(id,index);sessionDay=mode?C.day():null;craftGrade=null;recorded=-1;
 craft=id;saved=framed=hasFrame=false;
 $('home').hidden=true;$('studio').classList.remove('picking');$('book').classList.add('working');$('studio').hidden=false;
 $('studio').dataset.craft=id;$('work').hidden=true;
 L.show(muted,mode);table.start(id,index,mode);S.play('rub')
}
function craftView(){
 const v=table.view();
 document.title=t('出門學非遺','出门学非遗','Crafts in Nature')+' · '+v.title;
 $('work').hidden=!framed;$('table').hidden=framed;
 $('roomtitle').textContent=v.title;$('subtitle').textContent=mode?dailyName()+' · '+activePiece.name:L.code==='en'?activePiece.name:v.subtitle;
 $('studio').classList.toggle('reveal',framed);
 $('levels').hidden=true;$('tools').hidden=false;$('info').classList.remove('cutting');
 $('steps').querySelectorAll('span').forEach((el,i)=>{el.classList.toggle('active',i===(framed?3:v.step));el.textContent=v.steps[i]});
 $('table').setAttribute('aria-label',v.title+' · '+v.tip);
 $('work').setAttribute('aria-label',v.title+' · '+v.steps[3]);
 $('badges').textContent=v.badge;
 let headline=v.headline,tip=v.tip;
 if(framed){
  $('tools').innerHTML=sec('pick',t('換風景','换风景','Photo'),'photo')+sec('craftEdit',t('回工坊','回工坊','Edit'),'undo')+rankButton();
  headline=activePiece.name+'<small>'+craftGrade.score+' / 1000</small>';
  tip=C.rules(craft).names.map((name,i)=>name+' '+craftGrade.points[i]).join('　');
  $('badges').textContent=t('拖動作品，雙指縮放','拖动作品，双指缩放','Drag to move · Pinch to resize');
  $('actions').innerHTML=sec('collect',saved?bi('已收藏','In journal'):t('收進手帖','收进手帖','Add to journal'),'book')+btn('picture',t('儲存作品','保存作品','Save artwork'),'save')
 }else{
  $('tools').innerHTML=sec('craftUndo',bi('撤回','Undo'),'undo').replace('<button',v.canUndo?'<button':'<button disabled')+penButton()+sec('craftReset',t('重來','重来','Reset'),'reset');
  $('actions').innerHTML=sec('hint',t('問師傅','问师傅','Tips'),'teacher')+btn('craftNext',v.button,'across').replace('<button',v.enabled?'<button':'<button disabled')
 }
 $('info').innerHTML='<h3>'+headline+'</h3><p>'+tip+'</p>';
 if(framed)engine.resize();else table.resize()
}
function craftAgain(){
 if(mode&&sessionDay!==C.day()){challenge();return}
 mountCraft(craft,activePiece.index,mode)
}
function craftReset(){
 if(!table.view().canUndo&&!table.drawing()&&mode){craftAgain();return}
 sheet(t('重新製作？','重新制作？','Start over?'),'<p>'+t('這次的製作進度會清空，已收藏的作品不受影響。','这次的制作进度会清空，已收藏的作品不受影响。','You’ll lose your current work. Your journal will stay intact.')+'</p>'+row(sec('close',t('繼續做','继续做','Keep going'))+btn('craftAgain',t('重新開始','重新开始','Start over')))+(!mode?row(sec('swap',t('換一款作品','换一款作品','Choose another design'))):''))
}
function picks(){
 const title=t('選一張紙樣','选一张纸样','Choose a pattern');
 const cards=window.Motifs.map(m=>'<button class="designTile" data-to="design" data-name="'+m.id+'"><img alt="" src="'+engine.thumbnail(m)+'"><b>'+m.name+'</b><span>'+t(m.count+' 步',m.count+' 步',m.count+' steps')+'<i class="skillMeter" aria-label="'+[t('入門','入门','Beginner'),t('初級','初级','Easy'),t('進階','进阶','Advanced'),t('高階','高阶','Expert')][m.stars-1]+'">'+[1,2,3,4].map(n=>'<em class="'+(n<=m.stars?'lit':'')+'"></em>').join('')+'</i></span></button>').join('');
 sheet(title,'<div class="designIntro">'+t('紅點越多，剪法越細。','红点越多，剪法越细。','More red dots mean finer cuts.')+'</div><div class="designGrid">'+cards+'</div>');
 $('sheet').classList.add('choosing')
}
function selectMotif(button){
 const m=window.Motifs.filter(x=>x.id===button.dataset.name)[0];
 if(!m)return;start(false,preferred,m)
}
function getDesign(){const m=engine.state().motif;return m&&m.design?m:null}
function designGuide(m,fold){
 sheet(m.title,'<div class="compare"><img alt="" src="'+engine.modelCard()+'"><i>'+icon('across')+'</i><img alt="" src="'+engine.thumbnail(m)+'"></div><p>'+m.help+'</p><small>'+
 t('把紅紙左半邊向右對摺。由左側摺邊起剪，繞出外輪廓再剪回摺邊。裡面的花紋可以自己設計。','把红纸左半边向右对折。由左侧折边起剪，绕出外轮廓再剪回折边。里面的花纹可以自己设计。','Fold the left half to the right. Start at the left fold, go around the silhouette and return to the fold. Add your own cutouts.')+
 '</small>'+row(btn('close',fold?bi('回到木桌','Back to the table'):t('繼續剪','继续剪','Keep cutting'),'cut')))
}

function layout(){
 const width=$('book').clientWidth;
 $('book').style.setProperty('--u',Math.min(1.24,width/390)+'px');
 if(!$('studio').hidden){if(craft&&!framed)table.resize();else engine.resize()}
}
function applyLocale(){
 L.show(muted,mode);
 $('toast').hidden=true;
 if(!$('studio').hidden)change(engine.state());
 layout()
}
function start(challenge,chosen,m){
 if(busy)return;close();table.stop();craft='';$('work').hidden=false;$('studio').dataset.craft='';mode=!!challenge;recorded=-1;saved=false;
 m=m||window.Motifs[4];activePiece=C.get('paper',window.Motifs.indexOf(m));sessionDay=mode?C.day():null;
 const go=()=>{busy=false;$('home').hidden=true;$('home').classList.remove('enter');$('book').classList.add('working');$('studio').hidden=false;
 L.show(muted,mode);engine.start(mode,chosen||preferred,m);layout();S.play('rub')};
 if(!$('home').hidden){busy=true;$('home').classList.add('enter');setTimeout(go,330)}else go()
}
function home(){
 table.stop();craft='';$('studio').dataset.craft='';$('work').hidden=false;$('studio').classList.remove('picking');
 engine.stop();close();$('studio').hidden=true;$('home').hidden=false;$('book').classList.remove('working');mode=false;holdId=null;applyLocale()
}
function askHome(){
 const s=engine.state();
 if(craft?(!table.view().canUndo&&!table.drawing()||framed&&saved):(s.phase==='fold'||s.phase==='scene'&&saved)){home();return}
 sheet(t('回到手藝村？','回到手艺村？','Return to the village?'),'<p>'+t('離開後，這次還沒收藏的作品就會收起。已經收進手帖的作品會保留。','离开后，这次还没收藏的作品就会收起。已经收进手帖的作品会保留。','You’ll lose any unsaved work. Pieces in your journal will stay there.')+'</p>'+row(sec('close',t('留下來','留下来','Stay'))+btn('leave',bi('回村落','Leave'))))
}
const thumbs={};
function art(e){
 if(!thumbs[e.id])thumbs[e.id]=e.kind==='paper'?engine.thumbnail(e.item):table.preview(e.kind,e.index);
 return '<img alt="" src="'+thumbs[e.id]+'">'
}
function meter(e){
 const difficulty=t(['入門','初階','進階','挑戰'],['入门','初阶','进阶','挑战'],['Beginner','Intermediate','Advanced','Expert'])[e.stars-1];
 return '<span>'+difficulty+'<i class="skillMeter" aria-hidden="true">'+[1,2,3,4].map(i=>'<em class="'+(i<=e.stars?'lit':'')+'"></em>').join('')+'</i></span>'
}
function gallery(title,tip,tiles){
 sheet(title,'<div class="designIntro">'+tip+'</div><div class="designGrid craftGrid">'+tiles.join('')+'</div>');
 $('sheet').classList.add('choosing')
}
function pieces(kind){
 const help=kind==='bamboo'?t('挑一款編法。編好後可換形狀，也能自己畫。','挑一款编法。编好后可换形状，也能自己画。','Pick a weave. Trim it to any shape you draw.'):
 kind==='kite'?t('挑一副骨架，跟著上色或親手畫鳶面。','挑一副骨架，跟着上色或亲手画鸢面。','Choose a frame and paint your own design.') :
 t('挑一塊布，試試把手繪的花版染上去。','挑一块布，试试把手绘的花版染上去。','Pick a fabric and draw a resist stencil.');
 gallery(C.room(kind),help,C.all(kind).map(e=>'<button class="designTile" data-to="piece" data-kind="'+kind+'" data-variant="'+e.index+'">'+art(e)+'<b>'+e.name+'</b>'+meter(e)+'<div class="pieceNote">'+e.desc+'</div></button>'))
}
function workshops(){
 gallery(t('選一間工坊','选一间工坊','Workshops'),t('從一件喜歡的作品開始','从一件喜欢的作品开始','Start with a favorite piece.'),C.kinds.map((kind,i)=>{
   const e=C.get(kind,[1,2,2,0][i]),count=C.all(kind).length;
   return '<button class="designTile" data-to="'+(kind==='paper'?'lesson':kind)+'">'+art(e)+'<b>'+e.room+'</b><span>'+count+t(' 款作品',' 款作品',' designs')+'</span></button>'
 }))
}
function drawInk(){
 if(!craft&&mode)return;
 window.ArtPad.open(craft||'paper',{sheet,toast,close,sound:S.play,data:craft?table.drawing():engine.state().sketch,base:table.base,apply:d=>{
   saved=false;
   if(craft){
     table.applyDrawing(d);
     if(d&&craft==='bamboo'&&table.view().step<2)toast(t('已收好剪樣，編完後按這個形狀裁邊','已收好剪样，编完后按这个形状裁边','Shape saved. It will be cut after weaving.'));
     if(d&&craft==='kite'&&table.view().step<2)toast(t('畫好鳶面了，糊好紙就能看到花紋','画好鸢面了，糊好纸就能看到花纹','Design saved. Finish the frame and paper to reveal it.'))
   }else engine.drawPlan(d)
 }})
}
function challenge(){
 const e=C.daily(),r=C.rules(e.kind),next=C.daily(e.day+1);challengeDay=e.day;
 const note=e.kind==='paper'?t('徒手剪，底紋可以隱藏。展紙後計分。','徒手剪，底纹可以隐藏。展纸后计分。','Cut by hand, with or without the guide. Unfold to score.'):
 t('親手做可得滿分。按鈕代做的部分只計 25%。','亲手做可得满分。按钮代做的部分只计 25%。','Work by hand for full credit. Assisted steps earn at most 25%.');
 sheet(dailyName()+' · '+C.date(e.day),
 '<div class="dailyArt">'+art(e)+'<div><em>'+e.room+'</em><b>'+e.name+'</b>'+meter(e)+'</div></div>'+
 '<p>'+note+'</p><div class="criteria">'+r.names.map((s,i)=>'<span>'+s+'<b>'+r.max[i]+'</b></span>').join('')+'</div>'+
 '<small class="deadline">'+t('北京時間零時換題，明日挑戰「'+next.name+'」。','北京时间零时换题，明日挑战「'+next.name+'」。','New at midnight UTC+8. Tomorrow · '+next.name)+'</small>'+
 row(sec('rank',t('手藝榜','手艺榜','Scores'),'rank')+btn('compete',t('開始挑戰','开始挑战','Start'),'across')));
 $('sheet').classList.add('contest')
}
function compete(){
 const e=C.daily();if(e.day!==challengeDay){challenge();return}
 if(e.kind==='paper')start(true,'advanced',e.item);
 else mountCraft(e.kind,e.index,true)
}
let dayTimer,shownDay=C.day();
function refreshDay(){
 clearTimeout(dayTimer);
 const n=C.day();
 if(n!==shownDay){
   shownDay=n;
   if(!$('home').hidden)L.show(muted,false);
   if($('content').querySelector('[data-to=compete]'))challenge();
   if(J.refresh)J.refresh();
   if(mode&&sessionDay!==n)toast(t('今日已換題，完成這件作品仍可計入週榜','今日已换题，完成这件作品仍可计入周榜','The day changed. This piece still counts for the weekly board.'))
 }
 dayTimer=setTimeout(refreshDay,C.untilMidnight())
}
window.addEventListener('focus',refreshDay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
refreshDay();
function sample(){
 const m=getDesign();if(m)return designGuide(m,false);
 sheet(t('手牽手 · 樣紙','手牵手 · 样纸','The folded pattern'),
 '<img class="modelCard" id="modelCard" alt="'+t('小人伸開雙臂','小人伸开双臂','A figure with arms outstretched')+'"><p>'+t('先從左邊剪到右邊，繞出頭和肩膀。再從手掌下方剪出袖子和裙襬。兩邊手掌要碰到摺邊。','先从左边剪到右边，绕出头和肩膀。再从手掌下方剪出袖子和裙摆。两边手掌要碰到折边。','Cut from left to right around the head and shoulders. Then cut below the palms to shape the sleeves and skirt. Keep the hands touching both edges.')+'</p><small>'+t('在紙上畫一個封閉的圈，就能鏤出花紋。你也可以試試葉片、花瓣或小月牙。','在纸上画一个封闭的圈，就能镂出花纹。你也可以试试叶片、花瓣或小月牙。','Draw a closed loop to cut a hole. Try leaves, petals or tiny crescents.')+'</small>'+row(btn('close',t('繼續剪','继续剪','Keep cutting'),'cut')));
 $('modelCard').src=engine.modelCard()
}
function hint(){
 const s=engine.state();
 let h;
 if(craft)h=table.view().help;
 else if(s.motif.design)h=s.motif.help;
 else if(s.phase==='fold')h=t('從右往左推，讓相鄰兩道摺痕一前一後，像收起一把摺扇。展開後，每一格都會是隔壁那格的鏡像。','从右往左推，让相邻两道折痕一前一后，像收起一把折扇。展开后，每一格都会是隔壁那格的镜像。','Push left as if closing a fan. Alternate the direction of each fold so every figure mirrors its neighbor.');
 else if(s.stats.links<3)h=t('左邊的摺痕接住中間兩人，右邊的摺痕接住兩旁。撤回剪斷的那一刀，再繞開手掌。','左边的折痕接住中间两人，右边的折痕接住两旁。撤回剪断的那一刀，再绕开手掌。','The left fold joins the center pair. The right fold joins the two outer pairs. Undo the cut through the fold and leave a strip at each palm.');
 else if(s.cuts>=2)h=t('在紅紙裡剪一圈，頭尾合上就能鏤空。花瓣之間要留一點紅紙，否則兩個洞會連在一起。','在红纸里剪一圈，头尾合上就能镂空。花瓣之间要留一点红纸，否则两个洞会连在一起。','Close a loop to carve a hole. Leave paper between the petals, or two small openings will become one.');
 else h=t('手掌碰到左右摺邊的地方，留一小截不要剪。這兩段窄窄的紅紙，展開後就是三對牽著的手。','手掌碰到左右折边的地方，留一小截不要剪。这两段窄窄的红纸，展开后就是三对牵着的手。','Leave a narrow strip where each hand touches a fold. Once the paper opens, the two strips become three pairs of joined hands.');
 sheet(t('師傅的小訣竅','师傅的小诀窍','An artisan’s tip'),'<p>'+h+'</p><div id="ai"></div>'+row((window.xhs&&window.xhs.AI?sec('ai',t('請 AI 指點','请 AI 指点','Ask AI'),'teacher'):'')+btn('close',t('再試試','再试试','Got it'))))
}
async function ai(){
 const s=engine.state(),k=sh,el=$('ai');if(!el||el.textContent)return;
 el.innerHTML='<small>'+t('師傅正在看你的步驟…','师傅正在看你的步骤…','Checking your progress…')+'</small>';
 const v=craft?table.view():null;
 const prompt=v?[v.title,v.subtitle,v.headline,v.badge,v.tip].join(' · '):
  [(s.motif.design?'兩層對摺':'風琴摺四層')+s.motif.title,$('info').querySelector('h3').textContent,s.free?'徒手剪':'跟剪',s.cuts+'刀',s.stats.left?'左摺邊相連':'左摺邊剪斷'].join(' · ');
 const answer=await B.tip(prompt);
 if(sh===k)el.textContent=answer||t('這次未能連上 AI，仍可依照上方訣竅練習。','这次未能连上 AI，仍可依照上方诀窍练习。','AI is unavailable. You can still use the tip above.')
}
function story(){const m=getDesign();if(m)return designGuide(m,true);
 sheet(t('一張紙，四個人','一张纸，四个人','One strip, four figures'),'<div class="crease"><i></i><i></i><i></i><i></i></div><p>'+
 t('把長紙條均分四格，交替往前、往後摺。四層對齊，在最上面畫一個張開雙手的小人。','把长纸条均分四格，交替往前、往后折。四层对齐，在最上面画一个张开双手的小人。','Divide a strip into four equal panels. Fold back and forth like a fan. On top, draw a figure with arms outstretched.')+'</p><p>'+
 t('剪輪廓時，兩隻手都要碰到摺邊，這裡不下剪。展開後，隔壁的小人就會牽住彼此。','剪轮廓时，两只手都要碰到折边，这里不下剪。展开后，隔壁的小人就会牵住彼此。','Leave a little paper where each hand touches a fold. As you unfold, the figures will hold hands.')+'</p><small>'+
 t('這一課練習民間剪紙裡的連續紋樣。完成後可以存下紙樣，用紙和剪刀再做一次。','这一课练习民间剪纸里的连续纹样。完成后可以存下纸样，用纸和剪刀再做一次。','Learn the repeating patterns of Chinese paper cutting. Save your pattern and try it again with paper and scissors.')+'</small>'+row(btn('close',bi('回到木桌','Back to the table'))))
}
function file(img){
 if(!img)return;
 const im=new Image(),url=URL.createObjectURL(img);
 im.onload=()=>{
   URL.revokeObjectURL(url);
   if($('studio').hidden)return;
   if(isTrace&&engine.state().phase==='cut'){
    engine.tracePhoto(im);saved=false;close();toast(t('已套上底稿，沿著深淺交界下剪','已套上底稿，沿着深浅交界下剪','Photo added. Cut along the light and dark edges.'));return
   }
   if(engine.state().phase!=='scene')return;
   engine.photo(im);saved=false;close()
 };
 im.onerror=()=>{URL.revokeObjectURL(url);toast(t('無法讀取這張照片，請換另一張','无法读取这张照片，请换另一张','Couldn’t read the photo. Try another.'))};im.src=url
}
function sound(){
 muted=!muted;S.mute(muted);$('sound').innerHTML='<i>'+icon(muted?'quiet':'sound')+'</i>';
 applyLocale();if(!muted)S.play('tap')
}
async function collect(){
 let im=engine.exportPic(480,.79);if(im.length>92000)im=engine.exportPic(360,.74);if(im.length>100000)im=engine.exportPic(292,.67);
 const s=engine.state(),piece=activePiece;
 const n=craft?craftGrade.score:(s.level==='advanced'&&!s.tracing?s.score:null);
 if(await J.add(im,n,piece.id)&&piece===activePiece&&!$('studio').hidden){saved=true;S.play('stamp');change(engine.state());toast(t('作品已收進我的手帖','作品已收进我的手帖','Saved to your journal'))}
}
const commands={
 languages:()=>sheet(t('切換語言','切换语言','Language'),L.options()),
 locale:b=>{close();L.choose(b.dataset.locale);applyLocale()},
 level:b=>{engine.chooseLevel(b.dataset.level);preferred=engine.state().level},
 model:()=>engine.state().tracing?engine.tracePhoto(null):engine.toggleModel(),sample,
 lesson:picks,patterns:picks,design:selectMotif,
 workshops,drawInk,bamboo:()=>pieces('bamboo'),kite:()=>pieces('kite'),dye:()=>pieces('dye'),
 piece:b=>mountCraft(b.dataset.kind,Number(b.dataset.variant),false),swap:()=>pieces(craft),
 craftNext:table.next,craftUndo:table.undo,craftReset,craftAgain,
 craftEdit:()=>{engine.stop();framed=false;saved=false;craftView()},
 compete,challenge,story,close,home:askHome,leave:home,mute:sound,help:hint,hint,ai,rank:()=>J.rank((mode&&sessionDay===C.day())||$('content').querySelector('[data-to=compete]')?1:0),album:J.album,
 fold:engine.fold,unfold:engine.unfold,switch:engine.switchMode,undo:engine.undo,
 reset:()=>sheet(t('重新摺一張？','重新折一张？','Start a new sheet?'),t('<p>會換上一張新的紅紙，這一張的刀痕不會保留。</p>','<p>会换上一张新的红纸，这一张的刀痕不会保留。</p>','<p>All cuts on the current sheet will be lost.</p>')+row(sec('close',t('繼續剪','继续剪','Keep cutting'))+btn('again',t('重新開始','重新开始','Start over')))),again:()=>mode&&sessionDay!==C.day()?challenge():start(mode,engine.state().level,engine.state().motif),
 scene:()=>{saved=false;engine.scene()},backCut:()=>{saved=false;engine.returnToCut()},
 trace:()=>{isTrace=true;sheet(t('拍一張剪紙底稿','拍一张剪纸底稿','Trace a photo'),t('<p>試試樹葉、屋簷或張開雙臂的影子。主體放在正中間，讓輪廓和背景明暗分明。</p><small>照片會置中裁切，疊在紅紙上供你自由描剪，最後也能做背景。照片只留在本機。','<p>试试树叶、屋檐或张开双臂的影子。主体放在正中间，让轮廓和背景明暗分明。</p><small>照片会居中裁切，叠在红纸上供你自由描剪，最后也能做背景。照片只留在本机。','<p>Try a leaf, a roofline or a shadow. Center your subject against a contrasting background.</p><small>The photo is cropped to fit the paper. Trace any part of it or use it as a backdrop. Photos stay on your device. ')+(engine.state().progress?t('切換時會撤回尚未剪完的這一刀。','切换时会撤回尚未剪完的这一刀。','This will undo your unfinished cut.'):'')+'</small>'+row(sec('photos',t('選照片','选照片','Gallery'),'pic')+btn('snap',t('拍照','拍照','Camera'),'photo'))+(engine.state().tracing?row(sec('hideTrace',t('移除底稿','移除底稿','Remove photo'))):''))},
 hideTrace:()=>{engine.tracePhoto(null);close()},
 pick:()=>{isTrace=false;sheet(t('挑一處風景','挑一处风景','Choose a view'),t('<p>拍下剛剛走過的路，把作品放進你的風景裡。</p><small>照片只用於本機合成，沒有拍照也可以用示範湖景。</small>','<p>拍下刚刚走过的路，把作品放进你的风景里。</p><small>照片只用于本机合成，没有拍照也可以用示范湖景。</small>','<p>Take a photo along your walk and place your craft in the landscape.</p><small>Photos stay on your device. You can also use the sample lake view.</small>')+row(sec('photos',t('選照片','选照片','Gallery'),'pic')+btn('snap',t('拍照','拍照','Camera'),'photo'))+row(sec('lake',t('用示範湖景','用示范湖景','Use sample lake view'))))},
 photos:()=>$('photo').click(),snap:()=>$('camera').click(),lake:()=>{close();saved=false;engine.photo(null)},
 picture:()=>preview(engine.exportPic(1200)),pattern:()=>preview(engine.print(),true),
 collect:()=>saved?J.album():collect(),
 download:async()=>{if(window.saveLocalArt){window.saveLocalArt(saveSrc);return}toast(await B.saveImage(saveSrc)?t('已儲存到相簿','已保存到相册','Saved to photos'):t('請長按圖片或按右鍵儲存','请长按图片或按右键保存','Hold or right-click the image to save it.'))},
 share:async()=>{if(!await B.share(saveSrc))toast(t('暫時無法分享，可先儲存圖片','暂时无法分享，可先保存图片','Sharing is unavailable. Save the picture first.'))}
};
$('work').addEventListener('pointermove',e=>{if(e.buttons&&saved&&engine.state().phase==='scene'){saved=false;const b=$('actions').querySelector('[data-to=collect]');if(b)b.innerHTML='<i>'+icon('book')+'</i>'+t('收進手帖','收进手帖','Add to journal')}});
function release(e){
 if(holdId!==null&&holdId===e.pointerId){engine.hold(false);holdId=null}
}
document.addEventListener('pointerdown',e=>{
 S.unlock();const b=e.target.closest('[data-to="hold"]');
 if(b){holdId=e.pointerId;b.setPointerCapture(e.pointerId);engine.hold(true)}
});
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
document.addEventListener('keydown',e=>{S.unlock();if(e.key==='Escape'&&!$('shade').hidden)close();
 if(e.key===' '&&e.target.closest('[data-to="hold"]')){e.preventDefault();engine.hold(true)}});
document.addEventListener('keyup',e=>{if(e.key===' ')engine.hold(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)engine.hold(false)});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-to]');
 if(e.target===$('shade')){close();return}
 if(!b||busy||b.disabled)return;
 const a=b.dataset.to;
 if(a==='hold'){if(!e.detail){engine.hold(true);setTimeout(()=>engine.hold(false),250)}else if(engine.state().progress<.07)toast(t('按住不放，剪刀會沿著虛線前進','按住不放，剪刀会沿着虚线前进','Hold the button to follow the dotted line.'));return}
 if(a!=='mute'&&a!=='undo'&&a!=='craftNext')S.play('tap',.55);
 if(a==='level'||a==='locale'||a==='design'||a==='piece')commands[a](b);else if(commands[a])commands[a]()
});
['photo','camera'].forEach(id=>$(id).addEventListener('change',e=>{file(e.target.files[0]);e.target.value=''}));
for(let i=0;i<18;i++){
 const el=document.createElement('i');el.style.cssText='left:'+Math.random()*100+'%;top:'+(22+Math.random()*66)+'%;animation-delay:-'+Math.random()*7+'s;animation-duration:'+(4+Math.random()*7)+'s';$('spark').appendChild(el)
}
J.init({sheet,toast,close,preview,lesson:workshops,challenge,playable:()=>!$('home').hidden});
window.addEventListener('resize',layout);applyLocale();L.restore().then(ok=>{if(ok)applyLocale()});
})();
