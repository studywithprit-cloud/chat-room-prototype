import {createContext,useContext,useEffect,useState} from "react";
import {io} from "socket.io-client";
import {useAuth} from "./AuthContext";
const Context=createContext(null);
export const useSocket=()=>useContext(Context);
export function SocketProvider({children}){
  const {token}=useAuth();
  const [socket,setSocket]=useState(null);
  useEffect(()=>{
    if(!token) return;
    const client=io("http://localhost:5000",{auth:{token}});
    setSocket(client);
    return ()=>{client.disconnect();setSocket(null);};
  },[token]);
  return <Context.Provider value={socket}>{children}</Context.Provider>;
}
