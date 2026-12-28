/* 4 yoki 6 tugma. 4 tada: OLDINGA bosib turilsa UZUN, TEZ surilsa fint, KUTISH va YORDAM o'zi ishlaydi */
export const TC=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
export const B4=()=>(window.__cfg||{}).btn!==6;
/* OLDINGA shuncha ms dan keyin UZUN ga aylanadi */
export const LT=300;
/* mashq bosqichining 4 tugmali ko'rinishi */
export const V=q=>TC&&B4()&&q.f?{...q,b2:undefined,...q.f}:q;
