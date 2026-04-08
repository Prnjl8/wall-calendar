export const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
export const getFirstDOW    = (y, m) => { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1; };
export const toKey          = (y, m, d) => `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
export const parseKey       = k => { const [y,mo,d] = k.split("-").map(Number); return new Date(y, mo-1, d); };
export const isBetween      = (k, s, e) => { if (!s||!e) return false; const d=parseKey(k),a=parseKey(s),b=parseKey(e); return d>a&&d<b; };
export const toRoman        = n => { const v=[1000,900,500,400,100,90,50,40,10,9,5,4,1],s=["M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"]; let r=""; v.forEach((x,i)=>{while(n>=x){r+=s[i];n-=x;}}); return r; };
export const lsGet          = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
export const lsSet          = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
