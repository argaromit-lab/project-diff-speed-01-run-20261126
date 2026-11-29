// Canonical ASCII validation and exact line counts, with no decoded string copy.
const W=require('./wasm.cjs');
function build(){
 const {unsigned,c,g,s,op,add,sub,eq,lt,and,or,load,when,loop,inc,ret,simd,vload,vop,vconst,body}=W;
 const load8=p=>[p,0x2d,0,0],le=(a,b)=>op(0x4c,a,b),ptr=()=>add(g(0),g(6));
 const step=[s(8,load8(ptr())),inc(6),
   when(or(lt(g(8),c(32)),op(0x4a,g(8),c(126))),ret(c(-1))),
   when(eq(g(8),c(92)),[
     when(op(0x4e,g(6),g(1)),ret(c(-1))),s(9,load8(ptr())),
     when(and(op(0x47,g(9),c(110)),op(0x47,g(9),c(114))),ret(c(-1))),
     when(eq(g(9),c(110)),inc(7)),inc(6),
   ]),
 ];
 const code=[
  s(10,vconst([32])),s(11,vconst([126])),s(12,vconst([92])),
  loop(le(add(g(6),c(16)),g(1)),[
   s(13,vload(ptr())),
   s(8,[vop(0x50,vop(0x50,vop(0x26,g(13),g(10)),vop(0x28,g(13),g(11))),vop(0x23,g(13),g(12))),simd(0x64)]),
   when(g(8),[s(6,add(g(6),[g(8),0x68])),step],inc(6,16)),
  ]),loop(lt(g(6),g(1)),step),
  when(and(op(0x4a,g(1),c(0)),or(lt(g(1),c(2)),or(op(0x47,load8(add(g(0),sub(g(1),c(2)))),c(92)),op(0x47,load8(add(g(0),sub(g(1),c(1)))),c(110))))),inc(7)),
  ret(g(7)),
 ];
 const fn=body(4,4,code),vec=items=>[unsigned(items.length),items];
 const name=text=>[unsigned(text.length),Array.from(text,ch=>ch.charCodeAt(0))];
 const section=(id,data)=>{const b=data.flat(Infinity);return[id,...unsigned(b.length),...b];};
 return Uint8Array.from([0,97,115,109,1,0,0,0,
  ...section(1,vec([[0x60,vec([0x7f,0x7f,0x7f,0x7f,0x7f,0x7f]),vec([0x7f])]])),
  ...section(2,vec([[name('env'),name('memory'),2,0,unsigned(1)]])),
  ...section(3,vec([[0]])),...section(7,vec([[name('scan'),0,0]])),
  ...section(10,vec([[unsigned(fn.length),fn]])),
 ]);
}
const compiled=new WebAssembly.Module(build());
function scanner(bytes){
 const memory=new WebAssembly.Memory({initial:Math.ceil((bytes.length+16)/65536)});
 new Uint8Array(memory.buffer,16,bytes.length).set(bytes);
 const instance=new WebAssembly.Instance(compiled,{env:{memory}});
 return (start,end)=>instance.exports.scan(start+16,end-start,0,0,0,0);
}
module.exports={scanner,build};
