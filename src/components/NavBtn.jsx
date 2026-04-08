import { useState } from "react";

export default function NavBtn({ onClick, c, children, title }) {
  const [h, sH] = useState(false);
  return (
    <button onClick={onClick} title={title} onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"Epilogue", fontSize:17, fontWeight:300, color: h?c.amber:c.textSecondary, padding:"3px 7px", transition:"color 0.12s, transform 0.1s", transform: h?"scale(1.15)":"scale(1)", display:"flex", alignItems:"center", justifyContent:"center" }}>
      {children}
    </button>
  );
}
