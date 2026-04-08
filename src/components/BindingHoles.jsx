export default function BindingHoles({ count = 18 }) {
  return (
    <div style={{ position:"absolute", top:10, left:0, right:0, display:"flex", justifyContent:"space-between", paddingLeft:36, paddingRight:36, zIndex:20, pointerEvents:"none" }}>
      {Array.from({length:count}).map((_,i) => (
        <div key={i} style={{ width:12, height:12, borderRadius:"50%", background:"rgba(28,27,27,0.15)" }} />
      ))}
    </div>
  );
}
