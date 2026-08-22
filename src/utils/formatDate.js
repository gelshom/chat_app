export const formatMessageTime = value => { const date=value?.toDate?.() || new Date(value || Date.now()); return new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(date); };
