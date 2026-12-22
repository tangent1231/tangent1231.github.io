/* Half-fold templates. Distances on the cut surface are expressed in 240 × 300 paper units. */
(function(){
'use strict';
const t=window.Lang.t, tau=Math.PI*2;
const point=(x,y,angle)=>{
 const s=Math.sin(angle),c=Math.cos(angle);
 return (x*c-y*s).toFixed(2)+' '+(149+x*s+y*c).toFixed(2)
};
function petals(idx){
 const p=(x,y)=>point(x,y,idx*tau/5);
 return 'M'+p(-2,-46)+' C'+p(-47,-62)+' '+p(-45,-109)+' '+p(-5,-117)+
 ' Q'+p(-26,-89)+' '+p(-2,-57)+' Q'+p(22,-85)+' '+p(8,-118)+
 ' C'+p(49,-95)+' '+p(39,-54)+' '+p(-2,-46)+'Z'
}
function pollen(idx){
 const p=(x,y)=>point(x,y,idx*tau/10);
 return 'M'+p(-1,-15)+' Q'+p(-4,-26)+' '+p(-2,-32)+' C'+p(-9,-39)+' '+p(7,-43)+' '+p(5,-34)+
 ' Q'+p(2,-31)+' '+p(2,-29)+' L'+p(1,-15)+'Z'
}
const blossom={
 outline:'M-2 15 C40 5 64 39 49 80 C92 50 140 75 137 123 Q135 164 84 170 C134 188 124 242 90 260 C54 283 12 256 -2 222',
 holes:[petals(0)+' '+petals(1)+' '+petals(2),[0,1,2,3,4,5].map(pollen).join(' ')+' M-2 140 C10 140 13 158 -2 158Z'],
 labels:[['剪出五瓣梅','剪出五瓣梅','Shape the petals'],['鏤出花瓣','镂出花瓣','Carve the petals'],['點幾粒花蕊','点几粒花蕊','Add the stamens']]
};
const items=[
 ['plum',blossom,1,['梅花','梅花','Plum blossom'],['梅開五福','梅开五福','Five petals'],['留住花心，剪出相連的五瓣。','留住花心，剪出相连的五瓣。','Keep the petals joined around the center.'],['找一朵五瓣花。從摺邊剪出兩瓣半，展開後，最上面的兩個半瓣會合成一瓣。','找一朵五瓣花。从折边剪出两瓣半，展开后，最上面的两个半瓣会合成一瓣。','Find a five-petaled flower. Cut two and a half petals from the fold. The two half petals will meet at the top.']],
 ['butterfly',window.ButterflyDesign,2,['蝴蝶','蝴蝶','Butterfly'],['蝶戀花','蝶恋花','Garden butterfly'],['留住蝶身，沿著翅膀剪出弧線。','留住蝶身，沿着翅膀剪出弧线。','Keep the body at the fold and curve around the wing.'],['觀察停在花上的蝴蝶。把蝶身留在摺線上，剪一邊翅膀，讓左右的翅脈和斑點互相呼應。','观察停在花上的蝴蝶。把蝶身留在折线上，剪一边翅膀，让左右的翅脉和斑点互相呼应。','Watch a butterfly on a flower. Keep its body against the fold. The veins and spots you cut on one wing will appear on the other.']],
 ['magpie',window.MagpieDesign,3,['喜鵲','喜鹊','Magpies'],['喜鵲登枝','喜鹊登枝','A pair of magpies'],['先剪鳥背和長尾，再慢慢鏤出羽毛。','先剪鸟背和长尾，再慢慢镂出羽毛。','Shape the back and tail, then carve the feathers.'],['從樹梢找找鳥兒的側影。尾羽之間留一線紅紙，枝條碰到摺邊的地方也要留下，才接得住兩隻喜鵲。','从树梢找找鸟儿的侧影。尾羽之间留一线红纸，枝条碰到折边的地方也要留下，才接得住两只喜鹊。','Look for a bird in profile. Keep a thread of paper between the tail feathers and leave the branch attached to the fold to join the pair.']],
 ['lattice',window.LatticeDesign,4,['窗花','窗花','Window rosette'],['團花映窗','团花映窗','Window rosette'],['從摺邊起剪，先剪花邊，再鏤內紋。','从折边起剪，先剪花边，再镂内纹。','Shape the border from the fold, then carve the center.'],['看看窗櫺裡重複出現的紋樣。每圈花紋要留幾處相連的紙橋，紅紙和鏤空的花形才會層層相扣。','看看窗棂里重复出现的纹样。每圈花纹要留几处相连的纸桥，红纸和镂空的花形才会层层相扣。','Find a repeating pattern in a window. Leave narrow paper bridges between the rings so the whole rosette holds together.']],
 ['chain',null,3,['手牽手','手牵手','Hand in Hand'],['連紋剪紙','连纹剪纸','Paper chain']]
];
const catalog=items.map(a=>({id:a[0],design:a[1],stars:a[2],get name(){return t.apply(null,a[3])},get title(){return t.apply(null,a[4])},get tip(){return t.apply(null,a[5])},get help(){return t.apply(null,a[6])},get count(){return this.design?this.design.labels.length:6}}));
window.Motifs=catalog;
})();
