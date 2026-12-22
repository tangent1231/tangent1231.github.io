/* Bounded JPEG EXIF reader: only camera model, ISO, shutter, aperture and focal length.
   Other metadata, including location and identifiers, is not read. */
(function(root){
'use strict';
function decimal(n){return String(Math.round(n*10000)/10000);}
function parse(buffer){
 var out={};
 try{
  var v=new DataView(buffer),length=v.byteLength;
  if(length<4||v.getUint16(0)!==0xffd8)return out;
  var at=2;
  while(at+4<=length){
   if(v.getUint8(at)!==255)break;
   while(at<length&&v.getUint8(at)===255)at++;
   if(at>=length)break;
   var marker=v.getUint8(at++);
   if(marker===0xda||marker===0xd9)break;
   if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
   if(at+2>length)break;
   var size=v.getUint16(at),end=at+size;
   if(size<2||end>length)break;
   var start=at+2;
   if(marker===0xe1&&size>=16&&v.getUint32(start)===0x45786966&&v.getUint16(start+4)===0){
    var base=start+6,order=v.getUint16(base),little=order===0x4949;
    if(order!==0x4949&&order!==0x4d4d)return out;
    function within(p,n){return p>=base&&n>=0&&p+n<=end;}
    function u16(p){if(!within(p,2))throw new Error('bounds');return v.getUint16(p,little);}
    function u32(p){if(!within(p,4))throw new Error('bounds');return v.getUint32(p,little);}
    if(u16(base+2)!==42)return out;
    var raw={};
    function readIFD(offset,isExif){
     var p=base+offset;if(!within(p,2))return;
     var count=Math.min(u16(p),128);
     for(var i=0;i<count;i++){
      var e=p+2+i*12;if(!within(e,12))break;
      var tag=u16(e),type=u16(e+2),countValue=u32(e+4);
      if(tag===0x8769&&!isExif&&type===4&&countValue===1){readIFD(u32(e+8),true);continue;}
      if([0x010f,0x0110,0x829a,0x829d,0x8827,0x8833,0x920a].indexOf(tag)<0)continue;
      var unit={2:1,3:2,4:4,5:8}[type];if(!unit||countValue<1||countValue>128)continue;
      var bytes=unit*countValue,pos=bytes<=4?e+8:base+u32(e+8);if(!within(pos,bytes))continue;
      if(type===2){var text='';for(var j=0;j<countValue;j++){var code=v.getUint8(pos+j);if(!code)break;if(code>=32&&code<127)text+=String.fromCharCode(code);}raw[tag]=text.trim();}
      else if(type===3)raw[tag]=u16(pos);
      else if(type===4)raw[tag]=u32(pos);
      else if(type===5){var denominator=u32(pos+4);if(denominator)raw[tag]=u32(pos)/denominator;}
     }
    }
    readIFD(u32(base+4),false);
    if(raw[0x010f])out.make=String(raw[0x010f]).slice(0,32);if(raw[0x0110])out.model=String(raw[0x0110]).slice(0,32);
    var iso=raw[0x8827];if(!iso||iso===65535)iso=raw[0x8833];
    if(iso>0&&iso<=9999999)out.iso=String(Math.round(iso));
    var exposure=raw[0x829a];
    if(exposure>0&&exposure<=86400){var inverse=Math.round(1/exposure);out.shutter=exposure<1&&inverse>1&&Math.abs(1/inverse-exposure)/exposure<.005?'1/'+inverse:decimal(exposure);}
    if(raw[0x829d]>0&&raw[0x829d]<1000)out.aperture=decimal(raw[0x829d]);
    if(raw[0x920a]>0&&raw[0x920a]<100000)out.focal=decimal(raw[0x920a]);
    return out;
   }
   at=end;
  }
 }catch(error){return {};}
 return out;
}
function read(file){
 return new Promise(function(resolve){
  var done=false,reader=new FileReader(),timer=setTimeout(function(){finish({});try{reader.abort();}catch(error){}},4000);
  function finish(data){if(done)return;done=true;clearTimeout(timer);resolve(data);}
  reader.onload=function(){finish(parse(reader.result));};reader.onerror=function(){finish({});};reader.onabort=function(){finish({});};
  try{reader.readAsArrayBuffer(file.slice(0,1024*1024));}catch(error){finish({});}
 });
}
root.OneFrameExif={parse:parse,read:read};
})(window);
