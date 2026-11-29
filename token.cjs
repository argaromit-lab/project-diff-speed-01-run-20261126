// Pre-indexed lines use a constant-cost bucket selector with an interior sample. Complete byte
// comparisons decide equality; no hash match is ever treated as proof.
const W=require('./wasm.cjs');
function makeBody(){
 const {c,g,s,op,add,sub,mul,eq,lt,ge,and,xor,load,store,when,loop,inc,ret,simd,vload,vop,body}=W;
 const le=(a,b)=>op(0x4c,a,b),ptr=(base,index)=>add(g(base),mul(index,c(4)));
 const load8=p=>[p,0x2d,0,0],shr=(a,n)=>op(0x76,a,c(n));
 // Params: text bytes, line count, token IDs, offsets, table, mask.
 const code=[
  loop(lt(g(9),g(1)),[
   s(7,load(ptr(3,g(9)))),s(6,load(ptr(3,add(g(9),c(1))))),s(13,sub(g(6),g(7))),
   when(ge(g(13),c(4)),[
     s(8,xor(xor(mul(load(add(g(0),g(7))),c(0x9e3779b1)),op(0x77,load(add(g(0),sub(g(6),c(4)))),c(13))),mul(g(13),c(0x85ebca6b)))),
     when(ge(g(13),c(12)),s(8,xor(g(8),mul(load(add(g(0),add(g(7),shr(sub(g(13),c(4)),1)))),c(0xc2b2ae35))))),
   ],[
    s(8,c(0x811c9dc5)),s(16,g(7)),loop(lt(g(16),g(6)),[s(8,mul(xor(g(8),load8(add(g(0),g(16)))),c(16777619))),inc(16)]),
   ]),
   s(8,xor(g(8),shr(g(8),16))),s(8,mul(g(8),c(0x7feb352d))),s(8,xor(g(8),shr(g(8),15))),
   s(12,and(g(8),g(5))),s(15,c(0)),
   loop(eq(g(15),c(0)),[
    s(18,add(g(4),mul(g(12),c(8)))),s(19,load(add(g(18),c(4)))),
    when(eq(g(19),c(0)),[
     store(g(18),add(g(0),g(7))),store(add(g(18),c(4)),g(13)),s(15,c(1)),
    ],[
     when(eq(g(19),g(13)),[
      s(14,load(g(18))),s(16,c(0)),s(15,c(1)),
      loop(and(le(add(g(16),c(16)),g(13)),g(15)),[
       s(15,[vop(0x37,vload(add(g(14),g(16))),vload(add(add(g(0),g(7)),g(16)))),simd(0xa3)]),inc(16,16),
      ]),
      loop(and(le(add(g(16),c(4)),g(13)),g(15)),[
       s(15,eq(load(add(g(14),g(16))),load(add(add(g(0),g(7)),g(16))))),inc(16,4),
      ]),
      loop(and(lt(g(16),g(13)),g(15)),[
       s(15,eq(load8(add(g(14),g(16))),load8(add(add(g(0),g(7)),g(16))))),inc(16),
      ]),
     ]),
    ]),
    when(eq(g(15),c(0)),s(12,and(add(g(12),c(1)),g(5)))),
   ]),
   store(ptr(2,g(9)),add(g(12),c(1))),inc(9),
  ]),ret(g(9)),
 ];
 return body(14,0,code);
}
module.exports={makeBody};
