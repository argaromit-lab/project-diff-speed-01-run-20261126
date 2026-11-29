// Find exact line boundaries and validate canonical escaped ASCII in the same
// memory that tokenization uses. No decoded string or per-case cache is needed.
const W=require('./wasm.cjs');
function makeBody(){
 const {c,g,s,op,add,sub,mul,eq,lt,ge,and,or,load,store,when,loop,inc,ret,simd,vload,vop,vconst,body}=W;
 const le=(a,b)=>op(0x4c,a,b),load8=p=>[p,0x2d,0,0],at=()=>add(g(0),g(6));
 const step=[
  s(8,load8(at())),inc(6),
  when(g(3),[
   when(or(lt(g(8),c(32)),op(0x4a,g(8),c(126))),ret(c(-1))),
   when(eq(g(8),c(92)),[
    when(ge(g(6),g(1)),ret(c(-1))),s(8,load8(at())),
    when(and(op(0x47,g(8),c(110)),op(0x47,g(8),c(114))),ret(c(-1))),
    inc(6),when(eq(g(8),c(110)),s(9,c(1))),
   ]),
  ],when(eq(g(8),c(10)),s(9,c(1)))),
 ];
 const code=[
  when(g(3),[s(12,vconst([92])),s(13,vconst([32])),s(14,vconst([126]))],s(12,vconst([10]))),
  loop(lt(g(6),g(1)),[
   when(ge(g(7),c(65534)),ret(c(-1))),s(9,c(0)),
   loop(and(lt(g(6),g(1)),eq(g(9),c(0))),[
    when(le(add(g(6),c(16)),g(1)),[
     s(15,vload(at())),s(16,vop(0x23,g(15),g(12))),
     when(g(3),s(16,vop(0x50,g(16),vop(0x50,vop(0x26,g(15),g(13)),vop(0x28,g(15),g(14)))))),
     s(11,[g(16),simd(0x64)]),
     when(g(11),[s(6,add(g(6),[g(11),0x68])),step],inc(6,16)),
    ],step),
   ]),inc(7),store(add(g(2),mul(g(7),c(4))),g(6)),
  ]),ret(g(7)),
 ];
 // Six parameters, six integer locals (6..11), five vectors (12..16).
 return body(6,5,code);
}
module.exports={makeBody};
