import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {useSocket} from "../contexts/SocketContext";
import {useAuth} from "../contexts/AuthContext";

export default function ChatRoom(){
  const socket=useSocket();
  const {user,logout}=useAuth();
  const [online,setOnline]=useState(false);
  const [text,setText]=useState("");
  const [messages,setMessages]=useState([]);
  useEffect(()=>{
    setMessages([]);
    setOnline(false);
    setText("");
    if(!socket) return;
    const sync=()=>setOnline(socket.connected);
    const receive=m=>setMessages(old=>[...old.slice(-99),m]);
    sync();
    socket.on("connect",sync).on("disconnect",sync).on("receive-message",receive);
    return ()=>{socket.off("connect",sync).off("disconnect",sync).off("receive-message",receive);};
  },[socket]);
  return <main style={{maxWidth:650,margin:"2rem auto",padding:20,background:"#edf2ff",color:"#162238"}}>
    <h1>Shared lobby</h1>
    {!user ? <p><Link to="/login">Sign in</Link> · <Link to="/register">Register</Link></p> : <>
      <p role="status">{online ? "Connected" : "Offline · check the server or sign in again"}</p>
      <button onClick={logout}>Sign out</button>
      <ol aria-live="polite" style={{overflowWrap:"anywhere"}}>{messages.map((m,i)=><li key={i}><b>{m.username}</b> {m.text}</li>)}</ol>
      <form onSubmit={e=>{e.preventDefault();if(socket?.connected && text.trim()){
        socket.emit("send-message",{text});setText("");
      }}}>
        <input aria-label="Message" maxLength={1000} value={text} onChange={e=>setText(e.target.value)}/>
        <button disabled={!online || !text.trim()}>Send</button>
      </form></>}
  </main>;
}
