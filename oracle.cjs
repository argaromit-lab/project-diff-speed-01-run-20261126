// Exact LCS suffix queries. A row's bitset marks where its prefix-LCS length
// increases. Matching a rare symbol moves a single set bit left. Frequent
// symbols coalesce all matches in the same zero interval into one move.
// Reversible moves let the greedy forward search query any suffix, in any
// order, without materializing a quadratic frontier or caching another case.
function makeFunctions(api) {
  const { unsigned, constant:c, get:g, set:s, add, sub, mul, eq, lt, ge,
    and, or, xor, load, store, when, loop, ret, increment:inc,
    simd, vload, vop }=api;
  const op=(code,a,b)=>[a,b,code];
  const shl=(a,b)=>op(0x74,a,b),shr=(a,b)=>op(0x76,a,b);
  const cfg=(p,off)=>load(add(g(p),c(off)));
  const ptr=(base,index)=>add(base,mul(index,c(4)));
  const call=(index,args)=>[args,0x10,unsigned(index)];
  const invoke=(index,args)=>[call(index,args),0x1a];
  const count=x=>[x,0x69],ctz=x=>[x,0x68],clz=x=>[x,0x67];
  const le=(a,b)=>op(0x4c,a,b);
  const body=(locals,code)=>[[1,unsigned(locals),0x7f],code,0x0b].flat(Infinity);

  // Function 4: move a bit from position 1 to position 2 (m means absent).
  // Params: config, from, to, update-ranks, unused, unused.
  const treeUpdate=(word,delta)=>[
    s(11,add(word,c(1))),
    loop(le(g(11),cfg(0,36)),[
      s(14,ptr(cfg(0,8),g(11))),store(g(14),add(load(g(14)),c(delta))),
      s(11,add(g(11),and(g(11),sub(c(0),g(11))))),
    ]),
  ];
  const move=[
    s(13,cfg(0,32)),s(6,shr(g(1),c(5))),s(7,shr(g(2),c(5))),
    when(lt(g(1),g(13)),[
      s(14,ptr(cfg(0,0),g(6))),s(8,load(g(14))),
      s(9,and(g(8),xor(shl(c(1),and(g(1),c(31))),c(-1)))),store(g(14),g(9)),
      when(eq(g(9),c(0)),[
        s(10,ptr(cfg(0,4),shr(g(6),c(5)))),
        store(g(10),and(load(g(10)),xor(shl(c(1),and(g(6),c(31))),c(-1)))),
      ]),
    ]),
    when(lt(g(2),g(13)),[
      s(14,ptr(cfg(0,0),g(7))),s(8,load(g(14))),
      when(eq(g(8),c(0)),[
        s(10,ptr(cfg(0,4),shr(g(7),c(5)))),store(g(10),or(load(g(10)),shl(c(1),and(g(7),c(31))))),
      ]),
      store(g(14),or(g(8),shl(c(1),and(g(2),c(31))))),
    ]),
    when(g(3),[
      when(and(lt(g(1),g(13)),or(ge(g(2),g(13)),op(0x47,g(6),g(7)))),treeUpdate(g(6),-1)),
      when(and(lt(g(2),g(13)),or(ge(g(1),g(13)),op(0x47,g(6),g(7)))),treeUpdate(g(7),1)),
    ]),ret(c(0)),
  ];

  // Function 5: next set bit at/after pos; mask=0 selects the current row.
  const next=[
    s(11,cfg(0,32)),s(12,cfg(0,36)),when(ge(g(1),g(11)),ret(g(11))),
    s(6,cfg(0,0)),when(g(2),s(6,g(2))),s(7,shr(g(1),c(5))),
    s(8,and(load(ptr(g(6),g(7))),shl(c(-1),and(g(1),c(31))))),
    when(g(8),ret(add(mul(g(7),c(32)),ctz(g(8))))),inc(7),
    when(g(2),[
      loop(lt(g(7),g(12)),[
        s(8,load(ptr(g(6),g(7)))),when(g(8),ret(add(mul(g(7),c(32)),ctz(g(8))))),inc(7),
      ]),
    ],[
      when(ge(g(7),g(12)),ret(g(11))),
      s(9,shr(g(7),c(5))),s(10,shr(add(g(12),c(31)),c(5))),
      s(8,and(load(ptr(cfg(0,4),g(9))),shl(c(-1),and(g(7),c(31))))),
      loop(lt(g(9),g(10)),[
        when(g(8),[
          s(7,add(mul(g(9),c(32)),ctz(g(8)))),
          ret(add(mul(g(7),c(32)),ctz(load(ptr(g(6),g(7)))))),
        ]),
        inc(9),when(lt(g(9),g(10)),s(8,load(ptr(cfg(0,4),g(9))))),
      ]),
    ]),ret(g(11)),
  ];

  // Function 6: previous set bit at/before pos, or -1.
  const previous=[
    when(lt(g(1),c(0)),ret(c(-1))),s(6,cfg(0,0)),s(7,shr(g(1),c(5))),
    s(8,and(load(ptr(g(6),g(7))),shr(c(-1),sub(c(31),and(g(1),c(31)))))),
    when(g(8),ret(add(mul(g(7),c(32)),sub(c(31),clz(g(8)))))),
    inc(7,-1),when(lt(g(7),c(0)),ret(c(-1))),s(9,shr(g(7),c(5))),
    s(8,and(load(ptr(cfg(0,4),g(9))),shr(c(-1),sub(c(31),and(g(7),c(31)))))),
    loop(ge(g(9),c(0)),[
      when(g(8),[
        s(7,add(mul(g(9),c(32)),sub(c(31),clz(g(8))))),
        ret(add(mul(g(7),c(32)),sub(c(31),clz(load(ptr(g(6),g(7))))))),
      ]),
      inc(9,-1),when(ge(g(9),c(0)),s(8,load(ptr(cfg(0,4),g(9))))),
    ]),ret(c(-1)),
  ];

  // Function 7 builds exact reverse LCS rows as events. Params A,B,n,m,cfg,0.
  // Locals: row/id/entry/mask/pos/from/to/events/word/bits/left/freq/temp/index/parent/result/length.
  const append=[
    when(ge(g(13),cfg(4,52)),ret(c(-1))),
    s(18,add(cfg(4,20),mul(g(13),c(8)))),
    when(op(0x4b,add(g(18),c(8)),mul([0x3f,0],c(65536))),[c(1),0x40,0,0x1a]),
    store(g(18),g(11)),store(add(g(18),c(4)),g(12)),inc(13),
    invoke(4,[g(4),g(11),g(12),c(0),c(0),c(0)]),when(eq(g(11),g(3)),inc(22)),
  ];
  const commonStep=[
    s(14,shr(g(10),c(5))),
    // SIMD rejects four dense/already-matched words with a single test.
    when(and(eq(and(g(10),c(31)),c(31)),ge(g(10),c(127)),
      [vop(0x4f,vload(ptr(g(9),sub(g(14),c(3)))),vload(ptr(cfg(4,0),sub(g(14),c(3))))),simd(0x53),0x45]),[
      inc(10,-128),
    ],[
      s(15,and(load(ptr(g(9),g(14))),xor(load(ptr(cfg(4,0),g(14))),c(-1)),shr(c(-1),sub(c(31),and(g(10),c(31)))))),
      when(eq(g(15),c(0)),s(10,sub(mul(g(14),c(32)),c(1))),[
        s(12,add(mul(g(14),c(32)),sub(c(31),clz(g(15))))),
        s(16,call(6,[g(4),sub(g(12),c(1)),c(0),c(0),c(0),c(0)])),
        s(11,call(5,[g(4),g(12),c(0),c(0),c(0),c(0)])),
        s(12,call(5,[g(4),add(g(16),c(1)),g(9),c(0),c(0),c(0)])),
        append,s(10,sub(g(12),c(1))),
      ]),
    ]),
  ];
  const build=[
    // Reuse the now-unneeded interning table for heads and frequent masks.
    [add(cfg(4,40),c(8)),c(0),mul(cfg(4,44),c(8)),0xfc,0x0b,0],
    loop(lt(g(6),g(3)),[
      s(7,load(ptr(g(1),g(6)))),s(8,add(cfg(4,40),mul(g(7),c(8)))),
      when(eq(load(add(g(8),c(4))),c(0)),[store(ptr(cfg(4,12),g(23)),g(7)),inc(23)]),
      store(add(g(8),c(4)),add(load(add(g(8),c(4))),c(1))),inc(6),
    ]),s(6,c(0)),
    // Only IDs actually present in B need classification. The temporary list
    // lives in the same per-position array that the next phase overwrites.
    loop(lt(g(6),g(23)),[
      s(7,load(ptr(cfg(4,12),g(6)))),s(8,add(cfg(4,40),mul(g(7),c(8)))),s(9,load(add(g(8),c(4)))),
      when(ge(g(9),c(8)),[
        when(ge(g(17),c(64)),ret(c(-1))),
        store(add(g(8),c(4)),add(cfg(4,48),mul(mul(g(17),cfg(4,36)),c(4)))),inc(17),
      ],store(add(g(8),c(4)),c(0))),inc(6),
    ]),s(6,c(0)),
    loop(lt(g(6),g(3)),[
      s(7,load(ptr(g(1),sub(sub(g(3),c(1)),g(6))))),s(8,add(cfg(4,40),mul(g(7),c(8)))),s(9,load(add(g(8),c(4)))),
      when(g(9),[
        s(18,ptr(g(9),shr(g(6),c(5)))),store(g(18),or(load(g(18)),shl(c(1),and(g(6),c(31))))),
      ],[
        store(ptr(cfg(4,12),g(6)),load(g(8))),store(g(8),add(g(6),c(1))),
      ]),inc(6),
    ]),s(6,c(1)),
    loop(le(g(6),g(2)),[
      s(7,load(ptr(g(0),sub(g(2),g(6))))),s(8,add(cfg(4,40),mul(g(7),c(8)))),s(9,load(add(g(8),c(4)))),
      when(g(9),[
        s(10,sub(g(3),c(1))),loop(ge(g(10),c(0)),commonStep),
      ],[
        s(10,sub(load(g(8)),c(1))),loop(ge(g(10),c(0)),[
          when(eq(and(load(ptr(cfg(4,0),shr(g(10),c(5)))),shl(c(1),and(g(10),c(31)))),c(0)),[
            s(11,call(5,[g(4),g(10),c(0),c(0),c(0),c(0)])),s(12,g(10)),append,
          ]),s(10,sub(load(ptr(cfg(4,12),g(10))),c(1))),
        ]),
      ]),store(ptr(cfg(4,16),g(6)),g(13)),inc(6),
    ]),
    // Build a rank Fenwick tree once; later row rollbacks update only changes.
    s(6,c(1)),loop(le(g(6),cfg(4,36)),[
      s(18,ptr(cfg(4,8),g(6))),store(g(18),add(load(g(18)),count(load(ptr(cfg(4,0),sub(g(6),c(1))))))),
      s(20,add(g(6),and(g(6),sub(c(0),g(6))))),
      when(le(g(20),cfg(4,36)),[
        s(19,ptr(cfg(4,8),g(20))),store(g(19),add(load(g(19)),load(g(18)))),
      ]),inc(6),
    ]),
    store(add(g(4),c(24)),g(13)),store(add(g(4),c(28)),g(2)),store(add(g(4),c(56)),g(22)),ret(g(22)),
  ];

  // Function 8: reverse-prefix lengths ar,br,cfg -> exact LCS rank.
  const query=[
    s(6,cfg(2,28)),
    loop(op(0x4a,g(6),g(0)),[
      s(7,sub(load(ptr(cfg(2,16),g(6))),c(1))),s(10,load(ptr(cfg(2,16),sub(g(6),c(1))))),
      loop(ge(g(7),g(10)),[
        s(14,add(cfg(2,20),mul(g(7),c(8)))),s(8,load(g(14))),s(9,load(add(g(14),c(4)))),
        invoke(4,[g(2),g(9),g(8),c(1),c(0),c(0)]),inc(7,-1),
      ]),inc(6,-1),
    ]),
    loop(lt(g(6),g(0)),[
      s(7,load(ptr(cfg(2,16),g(6)))),s(10,load(ptr(cfg(2,16),add(g(6),c(1))))),
      loop(lt(g(7),g(10)),[
        s(14,add(cfg(2,20),mul(g(7),c(8)))),s(8,load(g(14))),s(9,load(add(g(14),c(4)))),
        invoke(4,[g(2),g(8),g(9),c(1),c(0),c(0)]),inc(7),
      ]),inc(6),
    ]),store(add(g(2),c(28)),g(0)),
    s(11,shr(g(1),c(5))),s(7,g(11)),
    loop(op(0x4a,g(7),c(0)),[s(12,add(g(12),load(ptr(cfg(2,8),g(7))))),s(7,and(g(7),sub(g(7),c(1))))]),
    s(13,and(g(1),c(31))),when(g(13),[
      s(12,add(g(12),count(and(load(ptr(cfg(2,0),g(11))),shr(c(-1),sub(c(32),g(13))))))),
    ]),ret(g(12)),
  ];
  return [body(9,move),body(8,next),body(8,previous),body(18,build),body(9,query)];
}

function prepare(memory,instance,a,n,b,m,base,table,buckets) {
  const words=Math.ceil(m/32),summaryWords=Math.ceil(words/32);
  const config=base;
  const bits=config+96;
  const summary=bits+words*4;
  const tree=summary+summaryWords*4;
  const next=tree+(words+1)*4;
  const rows=next+m*4;
  const masks=rows+(n+1)*4;
  const events=masks+64*words*4;
  const ensure=bytes=>{if(bytes>memory.buffer.byteLength)memory.grow(Math.ceil((bytes-memory.buffer.byteLength)/65536));};
  ensure(events+65536);
  new Uint32Array(memory.buffer,config,16).set([bits,summary,tree,next,rows,events,0,n,m,words,table-8,buckets,masks,16*(n+m)+1024,0,n]);
  const length=instance.exports.oracleBuild(a,b,n,m,config,0);
  if(length<0)return undefined;
  const eventCount=new Uint32Array(memory.buffer,config+24,1)[0];
  return {config,distance:n+m-2*length,tracePointer:Math.ceil((events+eventCount*8+32)/4)*4,
    length,eventCount,query:(ar,br)=>instance.exports.oracleQuery(ar,br,config,0,0,0)};
}

module.exports={makeFunctions,prepare};
