import { useState, useEffect } from "react";
import { lsGet, lsSet } from "../utils/dateUtils";

export default function RangeNoteStrip({ rs, re, c, dark }) {
  const lsKey = rs && re ? `range_note_${rs}_${re}` : null;
  const [val, setVal] = useState("");
  useEffect(()=>{ if(lsKey) setVal(lsGet(lsKey,"")); },[lsKey]);
  if (!rs || !re) return null;
  return (
    <div style={{ padding:"12px 14px", background: dark ? "rgba(124,168,124,0.08)" : "#E9F0E6", borderLeft:`3px solid ${c.accent}` }}>
      <div style={{ fontSize:9, fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase", color:c.accent, marginBottom:6 }}>Range · {rs.slice(5)} — {re.slice(5)}</div>
      <textarea
        value={val}
        onChange={e=>{ setVal(e.target.value); if(lsKey) lsSet(lsKey,e.target.value); }}
        placeholder="Notes for this range…"
        rows={2}
        style={{ width:"100%", boxSizing:"border-box", background:"transparent", border:"none", borderBottom:`1px solid ${dark?"rgba(124,168,124,0.3)":"rgba(44,95,45,0.25)"}`, padding:"4px 0", fontFamily:"Epilogue", fontSize:12, color:c.textPrimary, resize:"none", outline:"none" }}
      />
    </div>
  );
}
