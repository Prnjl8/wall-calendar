export default function Tooltip({ text, c }) {
  return (
    <div style={{ position:"absolute", bottom:"calc(100% + 8px)", left:"50%", transform:"translateX(-50%)", background:c.textPrimary, color:c.surface, fontSize:10, fontFamily:"Epilogue", fontWeight:600, padding:"5px 10px", whiteSpace:"nowrap", zIndex:200, pointerEvents:"none", letterSpacing:"0.04em", boxShadow:"0 4px 16px rgba(0,0,0,0.18)", maxWidth:190, overflow:"hidden", textOverflow:"ellipsis" }}>
      {text}
      <div style={{ position:"absolute", bottom:-4, left:"50%", transform:"translateX(-50%)", width:0, height:0, borderLeft:"4px solid transparent", borderRight:"4px solid transparent", borderTop:`4px solid ${c.textPrimary}` }} />
    </div>
  );
}
