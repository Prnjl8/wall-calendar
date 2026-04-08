export default function SpiralRings({ count = 18 }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", width:"92%", margin:"0 auto", paddingLeft:32, paddingRight:32, marginBottom:-14, zIndex:30, pointerEvents:"none" }}>
      {Array.from({length:count}).map((_,i) => (
        <div key={i} style={{ width:6, height:32, borderRadius:9999, background:"linear-gradient(145deg,#5a4f3a,#1a160b)", boxShadow:"1px 1px 3px rgba(0,0,0,0.5),inset -1px -1px 1px rgba(255,255,255,0.1)" }} />
      ))}
    </div>
  );
}
