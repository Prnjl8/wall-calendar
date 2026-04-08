import { useState } from "react";

export default function DateNoteModal({ dateKey, note, c, onSave, onClose }) {
  const [val, setVal] = useState(note);
  return (
    <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.28)", backdropFilter:"blur(3px)" }} onClick={onClose}>
      <div style={{ background:c.modalBg, padding:28, width:300, boxShadow:"0 24px 60px rgba(0,0,0,0.22)", animation:"popIn 0.18s ease", border:`1px solid ${c.border}` }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div>
            <div style={{ fontSize:9, fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase", color:c.amber, marginBottom:4 }}>📌 Date Note</div>
            <div style={{ fontSize:17, fontWeight:900, fontFamily:"Epilogue", color:c.textPrimary, letterSpacing:"-0.02em" }}>{dateKey.slice(5)}</div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:c.textSecondary, fontSize:17 }}>✕</button>
        </div>
        <textarea
          autoFocus
          value={val}
          onChange={e=>setVal(e.target.value)}
          placeholder="Quick note for this date…"
          rows={3}
          style={{ width:"100%", boxSizing:"border-box", background:c.surfaceLow, border:`1px solid ${c.border}`, padding:"10px 12px", fontFamily:"Epilogue", fontSize:12, color:c.textPrimary, resize:"none", outline:"none" }}
        />
        <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:12 }}>
          {val && <button onClick={()=>onSave("")} style={{ background:"none", border:`1px solid ${c.border}`, padding:"8px 16px", fontFamily:"Epilogue", fontSize:9, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", cursor:"pointer", color:c.textSecondary }}>Clear</button>}
          <button onClick={()=>onSave(val)} style={{ background:c.accent, color:"#fff", border:"none", padding:"8px 22px", fontFamily:"Epilogue", fontSize:9, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", cursor:"pointer" }}>Save</button>
        </div>
      </div>
    </div>
  );
}
