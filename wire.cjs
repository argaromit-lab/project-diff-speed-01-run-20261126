// Canonical ASCII string bodies stay as byte spans; only the small structural
// skeleton is decoded. Other JSON spellings use the native parser unchanged.
const { isUtf8 }=require('node:buffer');
const space=code=>code===32||code===9||code===10||code===13;
function parse(bytes,deferValidation=false){
  const spans=[],parts=[];let scan=0,copy=0;
  const countLines=deferValidation?undefined:require('./wire-scan.cjs').scanner(bytes);
  const skip=index=>{while(index<bytes.length&&space(bytes[index]))index++;return index;};
  const endString=start=>{const end=bytes.indexOf(34,start);if(end<0||bytes[end-1]===92)return -1;return end;};
  const append=(start,end)=>{const part=bytes.subarray(start,end);if(!isUtf8(part))return false;parts.push(part.toString('utf8'));return true;};
  while(true){
    const begin=bytes.indexOf(34,scan);if(begin<0)break;
    const end=endString(begin+1);if(end<0)return undefined;
    const after=skip(end+1),keyBytes=bytes.subarray(begin+1,end);
    if(!isUtf8(keyBytes))return undefined;
    const key=keyBytes.toString('utf8');
    // Escaped keys and marker-like objects must be interpreted by JSON.parse.
    if(keyBytes.includes(92)||key==='__raw')return undefined;
    if(bytes[after]===58&&(key==='old'||key==='new')){
      const value=skip(after+1);if(bytes[value]!==34)return undefined;
      const limit=endString(value+1);if(limit<0)return undefined;
      const lines=countLines?countLines(value+1,limit):undefined;if(lines<0)return undefined;
      const id=spans.length;
      spans.push({bytes:bytes.subarray(value+1,limit),get text(){return this.bytes.toString('ascii');},lines});
      if(!append(copy,value))return undefined;
      parts.push('{"__raw":'+id+'}');copy=limit+1;scan=copy;
    }else scan=end+1;
  }
  if(!append(copy,bytes.length))return undefined;
  let cases;
  try{cases=JSON.parse(parts.join(''));}catch{return undefined;}
  if(!Array.isArray(cases))return undefined;
  const marker=value=>value&&typeof value==='object'&&Object.keys(value).length===1&&Number.isInteger(value.__raw)&&value.__raw>=0&&value.__raw<spans.length;
  const result=[];
  for(const item of cases){
    const input=item?.input;
    if(!input||!marker(input.old)||!marker(input.new))return undefined;
    const old=spans[input.old.__raw],neu=spans[input.new.__raw];
    result.push({old,new:neu});
  }
  return result;
}
module.exports={parse};
