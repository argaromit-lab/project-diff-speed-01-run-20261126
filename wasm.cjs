// Small auditable instruction-tree helpers shared by the indexing functions.
const unsigned = value => {
  const out = [];
  do { let byte=value&127; value>>>=7; if(value)byte|=128; out.push(byte); } while(value);
  return out;
};
const signed = value => {
  const out=[];
  for(;;){let byte=value&127;value>>=7;const done=value===0&&!(byte&64)||value===-1&&!!(byte&64);if(!done)byte|=128;out.push(byte);if(done)return out;}
};
const c=x=>[0x41,signed(x)],g=x=>[0x20,unsigned(x)],s=(x,v)=>[v,0x21,unsigned(x)];
const op=(code,a,b)=>[a,b,code];
const add=(a,b)=>op(0x6a,a,b),sub=(a,b)=>op(0x6b,a,b),mul=(a,b)=>op(0x6c,a,b);
const eq=(a,b)=>op(0x46,a,b),lt=(a,b)=>op(0x48,a,b),ge=(a,b)=>op(0x4e,a,b);
const and=(...xs)=>xs.reduce((a,b)=>op(0x71,a,b)),or=(a,b)=>op(0x72,a,b),xor=(a,b)=>op(0x73,a,b);
const load=p=>[p,0x28,2,0],store=(p,v)=>[p,v,0x36,2,0];
const when=(condition,yes,no)=>[condition,0x04,0x40,yes,...(no?[0x05,no]:[]),0x0b];
const loop=(condition,body)=>[0x02,0x40,0x03,0x40,condition,0x45,0x0d,1,body,0x0c,0,0x0b,0x0b];
const inc=(id,n=1)=>s(id,add(g(id),c(n))),ret=x=>[x,0x0f];
const simd=code=>[0xfd,unsigned(code)],vload=p=>[p,simd(0),2,0],vop=(code,a,b)=>[a,b,simd(code)];
const vconst=values=>[simd(0x0c),Array.from({length:16},(_,i)=>values[i%values.length])];
const body=(ints,vectors,code)=>[unsigned(vectors?2:1),unsigned(ints),0x7f,...(vectors?[unsigned(vectors),0x7b]:[]),code,0x0b].flat(Infinity);

module.exports={unsigned,c,g,s,op,add,sub,mul,eq,lt,ge,and,or,xor,load,store,when,loop,inc,ret,simd,vload,vop,vconst,body};
