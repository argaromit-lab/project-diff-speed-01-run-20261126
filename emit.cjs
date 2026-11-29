// Native formatting of the same greedy edit script. Input line bytes are
// already canonical JSON ASCII strings, so copying their slices preserves
// exactly the JSON spelling JSON.stringify would produce for this path.
function makeFunctions(api){
  const {unsigned,constant:c,get:g,set:s,add,sub,mul,eq,lt,ge,and,choose,load,store,when,loop,ret,increment:inc}=api;
  const op=(code,a,b)=>[a,b,code],le=(a,b)=>op(0x4c,a,b);
  const load8=p=>[p,0x2d,0,0],store8=(p,v)=>[p,v,0x3a,0,0];
  const load16=p=>[p,0x2f,1,0];
  const call=(index,args)=>[args,0x10,unsigned(index)];
  const copy=(to,from,len)=>[to,from,len,0xfc,0x0a,0,0];
  const body=(locals,code)=>[[1,unsigned(locals),0x7f],code,0x0b].flat(Infinity);
  // Function 9: decimal integer at output pointer, returning its new end.
  const number=[s(6,g(0)),loop(c(1),[
    store8(sub(add(g(1),c(9)),g(7)),add(op(0x70,g(6),c(10)),c(48))),inc(7),s(6,op(0x6e,g(6),c(10))),
    when(eq(g(6),c(0)),[copy(g(1),sub(add(g(1),c(10)),g(7)),g(7)),ret(add(g(1),g(7)))]),
  ]),ret(g(1))];
  // Function 10: bytes, line offsets, index, op, output pointer, unused.
  const line=[
    s(6,load(add(g(1),mul(g(2),c(4))))),s(7,load(add(g(1),mul(add(g(2),c(1)),c(4))))),
    s(8,sub(g(7),g(6))),store8(g(4),g(3)),copy(add(g(4),c(1)),add(g(0),g(6)),g(8)),s(9,add(add(g(4),c(1)),g(8))),
    when(eq(and(ge(g(8),c(2)),eq(load8(add(g(0),sub(g(7),c(2)))),c(92)),eq(load8(add(g(0),sub(g(7),c(1)))),c(110))),c(0)),[
      ...[92,110,37,92,110].map((v,i)=>store8(add(g(9),c(i)),c(v))),inc(9,5),
    ]),ret(g(9)),
  ];
  const E=off=>load(add(g(0),c(off)));
  const runPointer=()=>add(E(44),mul(g(21),c(8)));
  const pushRun=(kind,count)=>[store(runPointer(),kind),store(add(runPointer(),c(4)),count),inc(21)];
  const changeAt=index=>add(E(48),mul(index,c(16)));
  const groupAt=index=>add(E(52),mul(index,c(8)));
  const text=value=>[...Array.from(value,(ch,i)=>store8(add(g(37),c(i)),c(ch.charCodeAt(0)))),inc(37,value.length)];
  const num=value=>s(37,call(9,[value,g(37),c(0),c(0),c(0),c(0)]));
  const emitLine=(old,index,kind)=>s(37,call(10,[E(old?28:32),E(old?36:40),index,c(kind),g(37),c(0)]));
  const patch=[
    s(21,E(68)),
    when(ge(E(20),c(0)),[
      s(21,c(0)),s(6,E(20)),s(7,E(12)),s(8,E(16)),
      loop(op(0x4a,g(6),c(0)),[
        s(9,sub(g(7),g(8))),s(10,op(0x6d,add(g(9),g(6)),c(2))),
        s(11,add(E(24),mul(sub(g(6),c(1)),c(12)))),s(12,load(g(11))),s(13,load(add(g(11),c(4)))),s(14,load(add(g(11),c(8)))),
        s(15,c(-1)),s(16,c(-1)),
        when(and(op(0x4a,g(10),g(13)),le(g(10),add(g(14),c(1)))),s(15,sub(load16(add(g(12),mul(sub(sub(g(10),c(1)),g(13)),c(2)))),c(1)))),
        when(and(ge(g(10),g(13)),le(g(10),g(14))),s(16,sub(load16(add(g(12),mul(sub(g(10),g(13)),c(2)))),c(1)))),
        s(17,choose(add(g(15),c(1)),c(-1),and(ge(g(15),c(0)),lt(g(15),E(12))))),
        s(18,choose(g(16),c(-1),and(ge(g(16),c(0)),lt(sub(sub(g(16),g(9)),c(1)),E(16))))),
        s(20,ge(g(17),g(18))),s(19,choose(g(17),g(18),g(20))),s(22,sub(g(7),g(19))),
        when(op(0x4a,g(22),c(0)),pushRun(c(0),g(22))),s(7,g(19)),s(8,sub(g(7),g(9))),
        when(g(20),[pushRun(c(1),c(1)),inc(7,-1)],[pushRun(c(2),c(1)),inc(8,-1)]),inc(6,-1),
      ]),
      s(22,sub(load16(load(E(24))),c(1))),when(op(0x4a,g(22),c(0)),pushRun(c(0),g(22))),
    ]),
    // Turn reversed runs into ordinary forward change records.
    s(7,E(8)),s(8,E(8)),s(20,c(0)),s(6,sub(g(21),c(1))),
    loop(ge(g(6),c(0)),[
      s(11,add(E(44),mul(g(6),c(8)))),s(9,load(g(11))),s(10,load(add(g(11),c(4)))),
      when(eq(g(9),c(0)),[s(7,add(g(7),g(10))),s(8,add(g(8),g(10))),s(20,c(0))],[
        when(eq(g(20),c(0)),[
          s(12,changeAt(g(23))),store(g(12),g(7)),store(add(g(12),c(4)),g(8)),store(add(g(12),c(8)),c(0)),store(add(g(12),c(12)),c(0)),inc(23),s(20,c(1)),
        ]),
        when(eq(g(9),c(1)),[
          store(add(g(12),c(8)),add(load(add(g(12),c(8))),g(10))),s(7,add(g(7),g(10))),s(24,add(g(24),g(10))),
        ],[
          store(add(g(12),c(12)),add(load(add(g(12),c(12))),g(10))),s(8,add(g(8),g(10))),s(25,add(g(25),g(10))),
        ]),
      ]),inc(6,-1),
    ]),
    // Group changes exactly when no more than six kept lines separate them.
    s(27,c(0)),loop(lt(g(27),g(23)),[
      s(28,g(27)),inc(27),
      loop(and(lt(g(27),g(23)),le(sub(sub(load(changeAt(g(27))),load(changeAt(sub(g(27),c(1))))),load(add(changeAt(sub(g(27),c(1))),c(8)))),c(6))),inc(27)),
      s(42,groupAt(g(26))),store(g(42),g(28)),store(add(g(42),c(4)),g(27)),inc(26),
    ]),
    s(37,E(56)),s(40,g(37)),text('makefun-diff/1 old='),num(E(0)),text(' new='),num(E(4)),text(' hunks='),num(g(26)),text(' deleted='),num(g(24)),text(' inserted='),num(g(25)),text('\\n'),
    s(38,c(0)),loop(lt(g(38),g(26)),[
      s(42,groupAt(g(38))),s(28,load(g(42))),s(29,load(add(g(42),c(4)))),s(30,changeAt(g(28))),s(31,changeAt(sub(g(29),c(1)))),
      s(32,choose(c(0),sub(load(g(30)),c(3)),lt(load(g(30)),c(3)))),
      s(33,add(sub(load(add(g(30),c(4))),load(g(30))),g(32))),
      s(34,sub(sub(E(0),load(g(31))),load(add(g(31),c(8))))),s(34,choose(c(3),g(34),ge(g(34),c(3)))),
      s(35,add(add(load(g(31)),load(add(g(31),c(8)))),g(34))),s(36,add(add(load(add(g(31),c(4))),load(add(g(31),c(12)))),g(34))),
      text('@ '),num(add(g(32),c(1))),text(' '),num(sub(g(35),g(32))),text(' '),num(add(g(33),c(1))),text(' '),num(sub(g(36),g(33))),text('\\n'),
      s(19,g(32)),s(27,g(28)),loop(lt(g(27),g(29)),[
        s(11,changeAt(g(27))),s(15,load(g(11))),s(16,load(add(g(11),c(4)))),s(17,load(add(g(11),c(8)))),s(18,load(add(g(11),c(12)))),
        loop(lt(g(19),g(15)),[emitLine(true,g(19),61),inc(19)]),
        s(39,c(0)),loop(lt(g(39),g(17)),[emitLine(true,add(g(15),g(39)),45),inc(39)]),
        s(39,c(0)),loop(lt(g(39),g(18)),[emitLine(false,add(g(16),g(39)),43),inc(39)]),
        s(19,add(g(15),g(17))),inc(27),
      ]),loop(lt(g(19),g(35)),[emitLine(true,g(19),61),inc(19)]),inc(38),
    ]),ret(sub(g(37),g(40))),
  ];
  return [body(4,number),body(4,line),body(40,patch)];
}

function prepare(memory,instance,info){
  const {nAll,mAll,prefix,n,m,depth,traceMeta,textA,textB,offsetsA,offsetsB,aLength,bLength,runs}=info;
  const cap=depth>=0?depth+1:Math.max(1,runs.length);
  const config=memory.buffer.byteLength;
  const runPointer=config+80;
  const changes=runPointer+(cap*2+2)*8;
  const groups=changes+cap*16;
  const output=groups+cap*8;
  const capacity=aLength+bLength+(nAll+mAll)*64+4096;
  memory.grow(Math.ceil((output+capacity-memory.buffer.byteLength)/65536));
  new Uint32Array(memory.buffer,config,18).set([nAll,mAll,prefix,n,m,depth,traceMeta,textA,textB,offsetsA,offsetsB,runPointer,changes,groups,output,capacity,0,depth>=0?0:runs.length]);
  if(depth<0){const data=new Uint32Array(memory.buffer,runPointer,runs.length*2);for(let i=0;i<runs.length;i++)data.set(runs[runs.length-i-1],i*2);}
  const length=instance.exports.emitPatch(config,0,0,0,0,0);
  if(length>capacity)throw new Error('Patch output capacity exceeded');
  return Buffer.from(memory.buffer,output,length);
}
module.exports={makeFunctions,prepare};
