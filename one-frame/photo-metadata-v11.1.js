/* Explicit provenance: EXIF is never silently substituted with invented camera records. */
(function(root){'use strict';
var keys=['model','iso','shutter','aperture','focal'],defaults={iso:'200',shutter:'1/250',aperture:'2.8',focal:'35'};
// Product display bounds, not a claim about every camera's physical limits.
var limits={iso:[1,9999999],aperture:[0.1,128],focal:[0.1,10000],shutter:[0.00001,86400]};
var hints={iso:'ISO 需为 1–9999999',aperture:'光圈需为 0.1–128',focal:'焦距需为 0.1–10000 mm',shutter:'快门需为 1/100000–86400 秒'};
function rounded(n,digits){var scale=Math.pow(10,digits);return String(Math.round((n+Number.EPSILON)*scale)/scale);}
function normalize(key,value){
 var text=value==null?'':String(value).trim();
 if(key==='model')return text.slice(0,32);
 if(!text||!limits[key]||text.length>40)return '';
 if(key==='iso')text=text.replace(/^ISO\s*/i,'');
 if(key==='aperture')text=text.replace(/^f\s*\/?\s*/i,'');
 if(key==='focal')text=text.replace(/\s*mm$/i,'');
 if(key==='shutter')text=text.replace(/\s*(?:s|sec|秒)$/i,'');
 text=text.trim();var number,parts;
 if(key==='shutter'&&/^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?$/.test(text)){
  parts=text.split('/');number=Number(parts[0])/Number(parts[1]);
 }else if(/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)){number=Number(text);}else{return '';}
 if(!isFinite(number)||number<limits[key][0]||number>limits[key][1])return '';
 if(key==='iso')return String(Math.round(number));
 if(key==='shutter'){
  var inverse=Math.round(1/number);
  if(number<1&&inverse>1&&Math.abs(1/inverse-number)/number<.005)return '1/'+inverse;
  return rounded(number,3);
 }
 return rounded(number,1);
}
function resolve(meta){
 var values={},origins={};meta=meta||{};
 keys.forEach(function(key){
  var supplied=meta[key]!=null&&String(meta[key]).trim()!=='';
  if(supplied){values[key]=normalize(key,meta[key]);origins[key]=values[key]?'exif':'empty';}
  else if(defaults[key]){values[key]=defaults[key];origins[key]='example';}
  else{values[key]='';origins[key]='empty';}
 });return {values:values,origins:origins};
}
function summary(origins){var data=keys.map(function(k){return origins[k];}),exif=data.filter(function(v){return v==='exif';}).length,example=data.filter(function(v){return v==='example';}).length,manual=data.filter(function(v){return v==='manual';}).length;return {example:example>0,exif:exif,editor:example?(exif?'部分 EXIF · 其余为示例参数':'未读到 EXIF · 使用示例参数'):(exif?(manual?'EXIF + 手动修改':'已读取原图 EXIF'):'手动填写参数'),exportLabel:example?(exif?'EXIF / 含示例参数':'示例参数'):(exif?(manual?'EXIF / 手动编辑':'EXIF 拍摄信息'):'手动填写')};}
root.OneFrameMetadata={resolve:resolve,summary:summary,normalize:normalize,hints:hints};
})(window);
