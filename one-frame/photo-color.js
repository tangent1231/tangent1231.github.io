/* Local pixel colour processing shared by preview and export. No network or metadata changes. */
(function(root){'use strict';
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function apply(image,state){
 var d=image.data,w=image.width,h=image.height,s=state.strength/100,exp=Math.pow(2,state.exposure/70),warm=state.warmth*.5,tint=(state.tint||0)*.4,contrast=1+(state.contrast||0)/100,sat=1+(state.saturation||0)/100,high=state.highlights||0,low=state.shadows||0,vignette=(state.vignette||0)/100,seed=19;
 for(var i=0;i<d.length;i+=4){var r=d[i],g=d[i+1],b=d[i+2],l=.299*r+.587*g+.114*b,R=r,G=g,B=b;
  if(state.preset==='warm'){R=r*1.03+10;G=g*.96+5;B=b*.85+6;}
  if(state.preset==='airy'){R=r*.88+29;G=g*.91+27;B=b*.89+24;}
  if(state.preset==='cool'){R=r*.88+3;G=g*.98+6;B=b*1.04+8;}
  if(state.preset==='retro'){R=r*.83+27;G=g*.79+23;B=b*.69+22;}
  if(state.preset==='mono'){R=G=B=(l-128)*1.08+128;}
  if(state.preset==='forest'){R=r*.86+7;G=g*.96+12;B=b*.82+10;}
  if(state.preset==='sea'){R=r*.88+8;G=g*.96+13;B=b*1.05+12;}
  if(state.preset==='coffee'){R=r*.94+14;G=g*.83+12;B=b*.71+13;}
  if(state.preset==='cream'){R=r*.82+38;G=g*.81+36;B=b*.77+33;}
  if(state.preset==='cinema'){var t=l/255;R=r*.95+19*t;G=g*.92+8*(1-t);B=b*.91+20*(1-t)-8*t;}
  if(state.preset==='flash'){R=(r-110)*1.12+128;G=(g-110)*1.1+126;B=(b-110)*1.12+126;}
  r=(r+(R-r)*s)*exp+warm+tint;g=(g+(G-g)*s)*exp-tint;b=(b+(B-b)*s)*exp-warm+tint;
  l=clamp((.299*r+.587*g+.114*b)/255,0,1);var tone=high*l*l*l*.75+low*(1-l)*(1-l)*(1-l)*.85;
  r=(r+tone-128)*contrast+128;g=(g+tone-128)*contrast+128;b=(b+tone-128)*contrast+128;
  l=.299*r+.587*g+.114*b;r=l+(r-l)*sat;g=l+(g-l)*sat;b=l+(b-l)*sat;
  var fade=1;if(vignette){var pixel=i/4,dx=((pixel%w)+.5)/w*2-1,dy=(Math.floor(pixel/w)+.5)/h*2-1;fade=1-vignette*clamp((dx*dx+dy*dy-.12)/1.2,0,1);}
  seed=(seed*1664525+1013904223)>>>0;var n=((seed>>>24)/255-.5)*state.grain;
  d[i]=clamp(r*fade+n,0,255);d[i+1]=clamp(g*fade+n,0,255);d[i+2]=clamp(b*fade+n,0,255);
 }
 return image;
}
function auto(image){var d=image.data,total=0,count=0,hist=new Array(256);for(var j=0;j<256;j++)hist[j]=0;for(var i=0;i<d.length;i+=16){if(d[i+3]<128)continue;var l=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);hist[l]++;total+=l;count++;}if(!count)return {exposure:0,contrast:0,saturation:0,highlights:0,shadows:0};var mean=total/count,cumulative=0,lo=0,hi=255;for(j=0;j<256;j++){cumulative+=hist[j];if(cumulative<count*.02)lo=j;if(cumulative>=count*.98){hi=j;break;}}return {exposure:Math.round(clamp(Math.log(125/Math.max(mean,1))/Math.LN2*50,-30,30)),contrast:hi-lo<160?14:4,saturation:6,highlights:hi>235?-18:0,shadows:lo<35?18:5};}
root.OneFrameColor={apply:apply,auto:auto};
})(window);
