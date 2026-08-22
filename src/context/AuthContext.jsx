import { createContext, useEffect, useState } from 'react';
import {load,update} from '../services/localStore';
export const AuthContext=createContext();
export function AuthProvider({children}){
  const [user,setUserState]=useState(()=>JSON.parse(localStorage.getItem('chatapp-user'))||null);
  const [profile,setProfile]=useState(()=>{
    const storedUser=JSON.parse(localStorage.getItem('chatapp-user'));
    return storedUser?load().users.find(x=>x.uid===storedUser.uid)||storedUser:null;
  });
  const setUser=value=>{setUserState(value);if(value)localStorage.setItem('chatapp-user',JSON.stringify(value));else localStorage.removeItem('chatapp-user');};
  useEffect(()=>{if(!user)return;const refresh=()=>setProfile(load().users.find(x=>x.uid===user.uid)||user);refresh();window.addEventListener('chatapp-data',refresh);return()=>window.removeEventListener('chatapp-data',refresh)},[user]);
  return <AuthContext.Provider value={{user,setUser,profile,loading:false,demo:false}}>{children}</AuthContext.Provider>
}
