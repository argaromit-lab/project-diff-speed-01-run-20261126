// Canonical ASCII strings have a unique byte spelling for this fast path.
// Other JSON spellings, Unicode, quotes and other escapes use JSON.parse.
// The small substituted skeleton is still parsed by the native JSON parser.
const unsupported=/[\x00-\x1f\x7f-\uffff]|\\(?![nr])/;
const space=code=>code===32||code===9||code===10||code===13;
function parse(bytes){
  const source=bytes.toString('latin1');
  const spans=[],parts=[];let scan=0,copy=0;
  const skip=index=>{while(index<source.length&&space(source.charCodeAt(index)))index++;return index;};
  while(true){
    const begin=source.indexOf('"',scan);if(begin<0)break;
    const end=source.indexOf('"',begin+1);if(end<0||source.charCodeAt(end-1)===92)return undefined;
    const after=skip(end+1),key=source.slice(begin+1,end);
    // A source object must never impersonate one of our substituted strings.
    // Escaped metadata keys can decode to old/new or to the marker key, so
    // leave them to JSON.parse together with all explicit marker properties.
    if(key.includes('\\')||key==='__raw')return undefined;
    if(source.charCodeAt(after)===58&&(key==='old'||key==='new')){
      const value=skip(after+1);if(source.charCodeAt(value)!==34)return undefined;
      const limit=source.indexOf('"',value+1);if(limit<0||source.charCodeAt(limit-1)===92)return undefined;
      const text=source.slice(value+1,limit);if(unsupported.test(text))return undefined;
      const id=spans.length;spans.push({bytes:bytes.subarray(value+1,limit),text});
      parts.push(source.slice(copy,value),'{"__raw":'+id+'}');copy=limit+1;scan=copy;
    }else scan=end+1;
  }
  parts.push(source.slice(copy));let cases;
  try{cases=JSON.parse(parts.join(''));}catch{return undefined;}
  if(!Array.isArray(cases))return undefined;
  const marker=value=>value&&typeof value==='object'&&Object.keys(value).length===1&&Number.isInteger(value.__raw)&&value.__raw>=0&&value.__raw<spans.length;
  const result=[];
  for(const item of cases){
    const input=item?.input;
    if(!input||!marker(input.old)||!marker(input.new))return undefined;
    result.push({old:spans[input.old.__raw],new:spans[input.new.__raw]});
  }
  return result;
}
module.exports={parse};
