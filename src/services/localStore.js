const KEY='chatapp-local-data';
const seed={users:[],friendRequests:[],friends:[],chats:[],messages:[],notifications:[]};
export const load=()=>JSON.parse(localStorage.getItem(KEY)||JSON.stringify(seed));
export const save=data=>{localStorage.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new Event('chatapp-data'));return data;};
export const update=fn=>save(fn(load()));
export const id=prefix=>`${prefix}-${crypto.randomUUID()}`;
export const listen=cb=>{cb(load());const h=()=>cb(load());window.addEventListener('chatapp-data',h);return()=>window.removeEventListener('chatapp-data',h)};
