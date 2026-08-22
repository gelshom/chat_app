import { createContext, useEffect, useState } from 'react';
export const ThemeContext=createContext();
export function ThemeProvider({children}){const [dark,setDark]=useState(()=>localStorage.theme==='dark'||(!localStorage.theme&&matchMedia('(prefers-color-scheme: dark)').matches)); useEffect(()=>{document.documentElement.classList.toggle('dark',dark);localStorage.theme=dark?'dark':'light'},[dark]);return <ThemeContext.Provider value={{dark,setDark}}>{children}</ThemeContext.Provider>}
