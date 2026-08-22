import {id,listen,update} from './localStore';

export const sendMessage=async(chatId,message)=>update(d=>({...d,messages:[...d.messages,{id:id('msg'),chatId,text:'',image:null,file:null,voice:null,seen:false,timestamp:Date.now(),...message}],chats:d.chats.map(c=>c.chatId===chatId?{...c,lastMessage:message.text||'Attachment',updatedAt:Date.now()}:c)}));

export const subscribeMessages=(chatId,callback)=>listen(data=>callback(data.messages.filter(message=>message.chatId===chatId).sort((a,b)=>a.timestamp-b.timestamp)));
