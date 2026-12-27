const test = require("node:test");
const assert = require("node:assert/strict");
const {once} = require("node:events");
const {io} = require("socket.io-client");
const jwt = require("jsonwebtoken");
test("lobby uses authenticated display names and rejects unsigned clients",{timeout:10000},async t=>{
  const key = require("node:crypto").randomUUID();
  const server = require("./server")(key,async id=>({username:id}));
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const base = "http://127.0.0.1:"+server.address().port;
  const sockets=[];
  t.after(()=>{sockets.forEach(s=>s.close());server.close();});
  function connect(id){
    const token = id && jwt.sign({id},key,{expiresIn:"1m"});
    const socket=io(base,{auth:{token},transports:["websocket"],reconnection:false});
    sockets.push(socket);
    return socket;
  }
  await once(connect(),"connect_error");
  const a=connect("Sam"), b=connect("Jo");
  await Promise.all([once(a,"connect"),once(b,"connect")]);
  const incoming=once(b,"receive-message");
  const rejected=once(a,"message-error");
  a.emit("send-message",{text:" "});
  assert.match((await rejected)[0], /1000/);
  a.emit("send-message",{text:" hi ",username:"Jo"});
  assert.deepEqual((await incoming)[0],{username:"Sam",text:"hi"});
});

test("registration omits password material",async t=>{
  const user=require("./models/User");
  t.mock.method(user,"create",async data=>({...data,id:"42"}));
  const server=require("./server")(require("node:crypto").randomUUID());
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  t.after(()=>server.close());
  const res=await fetch("http://127.0.0.1:"+server.address().port+"/api/auth/register",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({username:"Pat",email:"pat@example.org",password:"example-only"})
  });
  assert.equal(res.status,201);
  assert.deepEqual(await res.json(),{id:"42",username:"Pat"});
});

test("login uses the key configured for this lobby",async t=>{
  const hash=await require("bcryptjs").hash("local-example",4);
  t.mock.method(require("./models/User"),"findOne",async()=>({_id:"test",password:hash,username:"Jo"}));
  const key=require("node:crypto").randomUUID();
  const server=require("./server")(key);
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  t.after(()=>server.close());
  const post=(path,body)=>fetch("http://127.0.0.1:"+server.address().port+"/api/auth/"+path,{
    method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  const credentials={email:"jo@example.org",password:"local-example"};
  assert.equal((await post("register/",credentials)).status,400);
  const reply=await post("login",credentials);
  assert.equal(reply.status,200);
  assert.equal(jwt.verify((await reply.json()).token,key).id,"test");
});
