import { useState, useEffect, useRef } from "react";
import { T } from "../constants/theme";
import { HOLIDAYS, MONTH_IMAGES, MONTH_NAMES, DAY_HEADERS } from "../constants/data";
import { getDaysInMonth, getFirstDOW, toKey, isBetween, toRoman, lsGet, lsSet } from "../utils/dateUtils";
import SpiralRings from "./SpiralRings";
import BindingHoles from "./BindingHoles";
import Tooltip from "./Tooltip";
import DateNoteModal from "./DateNoteModal";
import RangeNoteStrip from "./RangeNoteStrip";
import NavBtn from "./NavBtn";
import StarfieldCanvas from "./StarfieldCanvas";

function MonthCard({ month, year, offset, c, dark, isMobile, rangeStart, rangeEnd, hoveredKey, handleDayClick, resetRange, setHoveredKey, setDateNoteModal }) {
  const [monthNotes, setMonthNotes] = useState({ focus:"", milestones:"", reflections:"" });
  const [dateNotes, setDateNotes] = useState({});
  const [showFloatingMonth, setShowFloatingMonth] = useState(false);
  const titleRef = useRef();
  
  const monthNoteKey = `notes_${year}_${String(month+1).padStart(2,"0")}`;
  
  useEffect(()=>{ setMonthNotes(lsGet(monthNoteKey,{focus:"",milestones:"",reflections:""})); },[monthNoteKey]);
  useEffect(()=>{ setDateNotes(lsGet(`date_notes_${year}_${month+1}`,{})); },[year,month]);

  // Generate ultra-soft ambient watercolor atmospheric wash (decluttered)
  const [washBg, setWashBg] = useState("");
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 600; canvas.height = 600;
    ctx.filter = 'blur(90px)'; // Hyper-blur for ambient aura rather than messy blobs
    for (let i = 0; i < 5; i++) { // Only 5 massive orbs
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 200 + 150, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${month * 30 + Math.random() * 40}, 60%, 65%, 0.1)`;
      ctx.fill();
    }
    setWashBg(canvas.toDataURL());
  }, [month]);

  useEffect(() => {
    if (offset !== 0) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowFloatingMonth(!entry.isIntersecting);
    }, { rootMargin: "-100px 0px 0px 0px" });
    if (titleRef.current) observer.observe(titleRef.current);
    return () => observer.disconnect();
  }, [offset]);

  const saveMonthNote = (k,v) => { const n={...monthNotes,[k]:v}; setMonthNotes(n); lsSet(monthNoteKey,n); };
  const lpTimer = useRef();

  const daysInMonth = getDaysInMonth(year,month);
  const firstOffset = getFirstDOW(year,month);
  const prevDays    = getDaysInMonth(year,month===0?11:month-1);
  const cells = [];
  for(let i=0;i<firstOffset;i++) cells.push({day:prevDays-firstOffset+1+i,overflow:true});
  for(let d=1;d<=daysInMonth;d++) cells.push({day:d,overflow:false});
  
  // Force exactly 6 rows (42 cells) so all cards are identically tall, preventing jarring layout shifts during transition
  while(cells.length < 42) cells.push({day:cells.length-daysInMonth-firstOffset+1,overflow:true});

  const effectiveEnd = rangeStart&&!rangeEnd&&hoveredKey ? hoveredKey : rangeEnd;
  const [rs,re] = rangeStart&&effectiveEnd&&rangeStart>effectiveEnd ? [effectiveEnd,rangeStart] : [rangeStart,effectiveEnd];

  const today = new Date();
  
  function getDayState(day) {
    const k = toKey(year,month,day);
    const isStart=k===rs&&rs!==null, isEnd=k===re&&re!==null;
    const inRange=isBetween(k,rs,re);
    const isToday=day===today.getDate()&&month===today.getMonth()&&year===today.getFullYear();
    const dow=(firstOffset+day-1)%7;
    return { isStart, isEnd, inRange, isToday, isWeekend:dow===5||dow===6, holiday:HOLIDAYS[k], dateNote:dateNotes[k], key:k };
  }

  const monthText = MONTH_NAMES[month];
  const watermarkSize = isMobile ? "clamp(36px, 10vw, 42px)" : "clamp(54px, 7vw, 84px)";
  const heroSrc = MONTH_IMAGES[month];

  // Carousel absolute positioning logic
  const isCenter = offset === 0;
  const isExtreme = Math.abs(offset) > 1;
  
  // Transform logic: scale off-screen seamlessly so cards glide left/right without destroying the DOM mid-animation
  const transform = isMobile 
    ? (isCenter ? "translateX(0) scale(1)" : `translateX(${offset * 100}%) scale(0.8)`)
    : (isCenter ? "translateX(0) scale(1)" : `translateX(calc(${offset * 100}% ${offset < 0 ? '+ 180px' : '- 180px'})) scale(0.85)`);

  const zIndex = isCenter ? 10 : 5 - Math.abs(offset); // Step down dynamically
  const opacity = isCenter ? 1 : isExtreme ? 0 : 0.85; // Fades out completely when sliding to extreme offset

  return (
    <div style={{ 
      position: isMobile && !isCenter ? "absolute" : isCenter && !isMobile ? "relative" : "absolute",
      opacity: isMobile && !isCenter ? 0 : opacity, // Hide on mobile if not center
      pointerEvents: isCenter ? "auto" : "none",
      width:"100%", maxWidth: 820, 
      display:"flex", flexDirection:"column", alignItems:"center",
      transform, zIndex,
      transition:"transform 1.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 1.2s ease",
      transformOrigin: "center top",
      willChange: "transform, opacity"
    }}>
      {/* Black overlay transition to give dimension */}
      {!isCenter && <div style={{ position:"absolute", inset:0, background:"black", opacity: isExtreme ? 1 : (dark?0.5:0.15), zIndex:100, transition:"opacity 1.2s ease", pointerEvents:"none", borderRadius:4 }} />}

      <SpiralRings count={isMobile?10:18} />

      <div style={{ width:"100%", background: dark ? "rgba(42, 40, 38, 0.85)" : "rgba(255, 255, 255, 0.65)", backdropFilter: "blur(24px)", borderRadius: 32, boxShadow: dark?"0 20px 40px rgba(0,0,0,0.3)":"0 20px 40px rgba(0,0,0,0.06)", display:"flex", flexDirection:"column", position:"relative", overflow:"hidden", border:`1px solid ${dark?"rgba(255,255,255,0.08)":"rgba(255,255,255,0.6)"}`, transition:"background 0.3s,box-shadow 0.3s" }}>
        <BindingHoles count={isMobile?10:18} />

        {/* ── Hero ── */}
        <div style={{ position:"relative", height: isMobile?190:310, overflow:"hidden", background: dark?"#2a2826":"#F4F1EB", borderRadius: 24, margin: "24px 24px 0 24px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
          <img src={heroSrc} alt="hero"
            style={{ width:"100%", height:"100%", objectFit:"cover", display:"block", filter: dark?"sepia(0.25) grayscale(25%) brightness(0.62) contrast(1.1)":"sepia(0.15) contrast(1.05) saturate(0.9)" }} />

          {/* Bottom Scrim + Horizontal Watermark */}
          <div ref={titleRef} style={{ position:"absolute", right:0, left:0, bottom:0, top:0, display:"flex", alignItems:"flex-end", justifyContent:"flex-end", padding: isMobile?"12px 14px":"18px 24px", zIndex:3 }}>
            <div style={{ position:"absolute", bottom:0, left:0, right:0, height: isMobile?80:120, background:"linear-gradient(to top,rgba(18,15,12,0.7) 0%,rgba(18,15,12,0) 100%)", zIndex:-1 }} />
            
            <div style={{ fontFamily:"Epilogue", fontWeight:900, fontSize: watermarkSize, color:"rgba(255,250,244,0.92)", letterSpacing:"-0.03em", textTransform:"uppercase", userSelect:"none", lineHeight:0.8, textShadow:"0 2px 24px rgba(0,0,0,0.6)" }}>
              {monthText}
            </div>
          </div>

          <div style={{ position:"absolute", bottom: isMobile?14:22, left: isMobile?14:24, background:"#FFB800", padding: isMobile?"7px 16px":"10px 22px", zIndex:4 }}>
            <span style={{ fontFamily:"Epilogue", fontWeight:900, fontSize: isMobile?19:30, letterSpacing:"-0.04em", color:"#2A2826" }}>{year}</span>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ display:"flex", flexDirection: isMobile?"column":"row", flex:1, position:"relative", zIndex:1, backgroundColor: dark ? "#1C1B1A" : "transparent" }}>
          
          <div style={{ position:"absolute", inset:0, backgroundImage:`url(${washBg})`, backgroundSize:"cover", opacity: dark?0.8:1, pointerEvents:"none", zIndex:0, mixBlendMode: dark?"screen":"normal" }} />

          {/* Grid Now Renders First (Left side of Flex) */}
          {/* Grid */}
          <div style={{ flex:1, padding: isMobile?"14px 24px":"28px 24px", background:"transparent", position:"relative", boxSizing: "border-box", zIndex:1, overflow: 'hidden' }}>
            
            {/* Base SVG Paper Grain Noise Texture */}
            <div style={{ position: "absolute", inset: 0, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E")`, pointerEvents: "none", zIndex: 10, mixBlendMode: dark?"screen":"multiply" }} />

            {/* 60fps Starfield Physics Simulation */}
            {isCenter && <StarfieldCanvas dark={dark} rangeStartKey={rs} rangeEndKey={re} year={year} month={month} firstOffset={firstOffset} />}

            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", marginBottom:10, position: 'relative', zIndex: 1, paddingBottom: 12, borderBottom: `1px solid ${dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)"}` }}>
              {DAY_HEADERS.map((d,i)=>(
                <div key={d} style={{ textAlign:"center", fontSize:9, fontWeight:900, letterSpacing:"0.18em", textTransform:"uppercase", padding:"12px 0", color: d==="SUN" ? "#2A2826" : (i>=5?c.weekend:c.textSecondary), background: d==="SUN" ? c.amberBright : "transparent" }}>{d}</div>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap: isMobile?2:4, position: 'relative', zIndex: 1 }}>
              {cells.map((cell,idx)=>{
                if (cell.overflow) return (
                  <div key={`ov-${idx}`} style={{ aspectRatio:"1", minHeight: isMobile?40:48, display:"flex", alignItems:"center", justifyContent:"center", fontSize: isMobile?11:13, color:c.textSecondary, fontWeight:300, opacity:0.4 }}>
                    {String(cell.day).padStart(2,"0")}
                  </div>
                );

                const { isStart,isEnd,inRange,isToday,isWeekend,holiday,dateNote,key:dk } = getDayState(cell.day);
                const isActive = isStart||isEnd;
                const isItemHovered = hoveredKey===dk && !isActive;
                const tooltipTxt = holiday ? `🎉 ${holiday}` : dateNote ? dateNote.slice(0,52) : null;

                return (
                  <div
                    key={`d-${cell.day}`}
                    className="ink-bleed"
                    onClick={()=>isCenter && handleDayClick(dk)}
                    onContextMenu={e=>{ if(!isCenter)return; e.preventDefault(); setDateNoteModal(dk); }}
                    onMouseEnter={()=>{ if(isCenter) setHoveredKey(dk); }}
                    onMouseLeave={()=>{ if(isCenter) setHoveredKey(null); }}
                    onTouchStart={()=>{ if(isCenter) lpTimer.current=setTimeout(()=>setDateNoteModal(dk),580); }}
                    onTouchEnd={()=>clearTimeout(lpTimer.current)}
                    onTouchMove={()=>clearTimeout(lpTimer.current)}
                    style={{
                      aspectRatio:"1", minHeight: isMobile?40:48,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      position:"relative", cursor: isCenter ? "pointer" : "default",
                      background: isActive ? c.accent : "transparent",
                      borderRadius: isActive ? 9999 : 4,
                      transition:"background 0.1s, transform 0.1s",
                      transform: isItemHovered&&!inRange ? "scale(1.1)" : "scale(1)",
                      zIndex: isItemHovered ? 2 : 1,
                      "--bleed-color": dark?"rgba(255,250,244,0.06)":"rgba(18,15,12,0.05)"
                    }}
                  >
                    {inRange && !isActive && <div className="calligraphic-line" />}
                    {isActive && <div style={{ position:"absolute", top: isMobile?0:2, color: dark?"#4A3C2A":"#FFF", fontSize:14, pointerEvents:"none", zIndex:2 }}>•</div>}

                    <span style={{ fontFamily:"Epilogue", fontSize: isMobile?12:14, fontWeight: isActive?900 : isToday?700 : 600, color: isActive ? "#ffffff" : isToday ? c.accent : isWeekend ? c.weekend : c.textPrimary, position:"relative", zIndex:1, lineHeight:1 }}>
                      {String(cell.day).padStart(2,"0")}
                    </span>

                    {isToday && !isActive && <div style={{ position:"absolute", inset:2, border:`2px solid ${c.todayRing}`, borderRadius:9999, pointerEvents:"none", opacity:0.55 }} />}
                    {holiday && !isActive && <div style={{ position:"absolute", bottom:3, left:"50%", transform:"translateX(-50%)", width:3, height:3, borderRadius:"50%", background:c.amber }} />}
                    {dateNote && !isActive && <div style={{ position:"absolute", top:1, right:2, fontSize:7, lineHeight:1, color:c.pinColor }}>📌</div>}
                    {isItemHovered && tooltipTxt && <Tooltip text={tooltipTxt} c={c} />}
                  </div>
                );
              })}
            </div>

            {/* Mobile reset */}
            {isMobile && rangeStart && rangeEnd && isCenter && (
              <div style={{ display:"flex", justifyContent:"center", marginTop:14, position: "relative", zIndex: 12 }}>
                <button onClick={resetRange} style={{ background:c.accent, color:"#fff", border:"none", padding:"9px 28px", fontFamily:"Epilogue", fontSize:10, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", cursor:"pointer", borderRadius:9999 }}>
                  ✕ Reset Range
                </button>
              </div>
            )}
          </div>

          {/* Sidebar Notes Renders Second (Right side of Flex) */}
          <aside style={{ width: isMobile?"100%":"28%", background: dark?"rgba(26,25,24,0.3)":"rgba(255,255,255,0.4)", backdropFilter:"blur(16px)", borderLeft: isMobile?"none":`1px solid rgba(124,124,124,0.1)`, borderTop: isMobile?`1px solid rgba(124,124,124,0.1)`:"none", padding: isMobile?"24px 24px":"28px 22px", display:"flex", flexDirection:"column", gap:18, boxSizing: "border-box", position:"relative", zIndex:1 }}>
            {rangeStart && rangeEnd && isCenter && (
              <div style={{ background: dark?"rgba(46,58,42,0.6)":"rgba(233,240,230,0.6)", padding:"12px 14px", borderLeft:`3px solid ${c.accent}`, animation:"fadeUp 0.2s ease" }}>
                <div style={{ fontSize:9, fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase", color:c.accent, marginBottom:2 }}>Selected Range</div>
                <div style={{ fontSize:13, fontWeight:900, color:c.textPrimary, letterSpacing:"-0.02em", fontFamily:"Epilogue" }}>{rangeStart.slice(5)} — {rangeEnd.slice(5)}</div>
                <button onClick={resetRange} style={{ marginTop:8, background:"none", border:"none", fontSize:9, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:c.textSecondary, cursor:"pointer", padding:0 }}>✕ Reset</button>
              </div>
            )}
            <RangeNoteStrip rs={rangeStart} re={rangeEnd} c={c} dark={dark} />

            {[{k:"focus",l:"01. Focus"},{k:"milestones",l:"02. Milestones"},{k:"reflections",l:"03. Reflections"}].map(({k,l})=>(
              <div key={k} className="ink-bleed" style={{ position:"relative", padding:"12px", margin:"-12px", borderRadius:6, "--bleed-color": dark?"rgba(200,180,100,0.1)":"rgba(200,180,100,0.15)" }}>
                <label style={{ display:"block", fontSize:9, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:c.amber, marginBottom:6, position:"relative", zIndex:1 }}>{l}</label>
                <textarea
                  value={monthNotes[k]}
                  onChange={e=>saveMonthNote(k,e.target.value)}
                  placeholder={isCenter ? `Add ${k}…` : ""}
                  readOnly={!isCenter}
                  rows={2}
                  style={{ width:"100%", boxSizing:"border-box", background:"transparent", border:"none", borderBottom:`1px solid ${c.border}`, padding:"5px 0", fontFamily:"Epilogue", fontSize:12, color:c.textPrimary, resize:"none", outline:"none", transition:"border-color 0.2s", position:"relative", zIndex:1 }}
                />
              </div>
            ))}
            {isCenter && <div style={{ fontSize:9, fontWeight:600, color:c.textSecondary, lineHeight:1.65, marginTop:"auto", letterSpacing:"0.04em" }}>Right-click or long-press a date to pin a quick note 📌</div>}
          </aside>
        </div>

        {/* Footer */}
        <footer style={{ background:c.footerBg, borderTop:`1px solid ${c.border}`, display:"flex", flexDirection: isMobile?"column":"row", justifyContent:"space-between", alignItems:"center", padding: isMobile?"14px 16px":"15px 26px", gap:6 }}>
          <span style={{ fontSize:9, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:c.amber }}>Edition {String(year).slice(2)}.{String(month+1).padStart(2,"0")}</span>
          <span style={{ fontSize:9, fontWeight:600, letterSpacing:"0.12em", textTransform:"uppercase", color:c.textSecondary }}>© {toRoman(year)} Collector's No. 001</span>
        </footer>
      </div>

      {isCenter && showFloatingMonth && (
        <div style={{ position:"fixed", top: 72, right: isMobile?16:32, padding:"10px 22px", background: dark?"rgba(42,40,38,0.75)":"rgba(255,250,244,0.85)", border:`1px solid ${c.border}`, backdropFilter:"blur(12px)", borderRadius:40, zIndex:200, color:c.textPrimary, fontFamily:"Epilogue", fontWeight:700, fontSize:10, letterSpacing:"0.16em", textTransform:"uppercase", boxShadow:"0 8px 32px rgba(0,0,0,0.12)", animation:"popIn 0.3s cubic-bezier(0.2,0.8,0.2,1)" }}>
          {monthText} {year}
        </div>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function ChronographCalendar() {
  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [dark,  setDark]  = useState(true);
 
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd,   setRangeEnd]   = useState(null);
  const [hoveredKey, setHoveredKey] = useState(null);
 
  const [dateNoteModal, setDateNoteModal] = useState(null);
  const [isMobile,  setIsMobile]  = useState(false);
 
  useEffect(()=>{ const c=()=>setIsMobile(window.innerWidth<768); c(); window.addEventListener("resize",c); return()=>window.removeEventListener("resize",c); },[]);
  
  // Cache images in background to eliminate load times when navigating
  useEffect(()=>{
    MONTH_IMAGES.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);
 
  const c = dark ? T.dark : T.light;
 
  function navigate(dir) {
    let nm=month+dir, ny=year;
    if(nm<0){nm=11;ny--;} if(nm>11){nm=0;ny++;}
    setMonth(nm); setYear(ny);
    // Keep ranges intact to allow cross-month selection
  }
 
  function handleDayClick(k) {
    if (!rangeStart||(rangeStart&&rangeEnd)) { setRangeStart(k); setRangeEnd(null); }
    else { const s=[k,rangeStart].sort(); setRangeStart(s[0]); setRangeEnd(s[1]); }
  }

  // Pre-calculate 5 active months to allow off-screen cards to animate natively without popping
  const offsets = [-2, -1, 0, 1, 2];
 
  return (
    <div style={{ minHeight:"100vh", background:c.bg, display:"flex", flexDirection:"column", alignItems:"center", padding: isMobile?"72px 12px 40px":"72px 32px 48px", fontFamily:"Epilogue,sans-serif", transition:"background 0.3s,color 0.3s", backgroundImage:`radial-gradient(${dark?"rgba(255,255,255,0.035)":"rgba(42,40,38,0.04)"} 1px,transparent 1px)`, backgroundSize:"36px 36px", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Epilogue:wght@300;400;500;600;700;900&display=swap" rel="stylesheet" />
 
      <style>{`
        @keyframes shimmer{0%{opacity:0.5}50%{opacity:1}100%{opacity:0.5}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes popIn{from{opacity:0;transform:scale(0.9) translateY(-10px)}to{opacity:1;transform:scale(1) translateY(0)}}
        textarea:focus{outline:none;}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:rgba(124,88,0,0.18);border-radius:2px;}
        
        .ink-bleed {
          position: relative;
          overflow: hidden;
        }
        .ink-bleed::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle, var(--bleed-color, rgba(0,0,0,0.08)) 0%, transparent 70%);
          transform: translate(-50%, -50%) scale(0);
          border-radius: 50%;
          transition: transform 0.4s ease-out, opacity 0.3s ease;
          opacity: 0;
          pointer-events: none;
          z-index: 0;
        }
        .ink-bleed:hover::before {
          transform: translate(-50%, -50%) scale(3);
          opacity: 1;
        }

        .calligraphic-line {
          position: absolute;
          bottom: 12px;
          left: 10%;
          width: 80%;
          height: 2px;
          background: repeating-linear-gradient(45deg, #D4AF37, #D4AF37 4px, transparent 4px, transparent 8px);
          opacity: 0;
          animation: strokeIn 0.4s forwards ease-out;
        }
        @keyframes strokeIn {
          from { width: 0%; opacity: 0; }
          to { width: 80%; opacity: 1; }
        }
      `}</style>

      {/* ── Nav ── */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, background:c.navBg, display:"flex", justifyItems:"center", justifyContent:"space-between", alignItems:"center", padding:"13px 28px", borderBottom:`1px solid ${c.border}`, transition:"background 0.3s" }}>
        
        <style>{`
          .year-flip::before { content: attr(data-year); }
          .year-flip:hover::before { content: attr(data-roman); }
        `}</style>

        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <NavBtn onClick={()=>navigate(-1)} c={c}>‹</NavBtn>
          <span style={{ fontFamily:"Epilogue", fontWeight:700, fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:c.amber, minWidth:130, textAlign:"center" }}>
            {MONTH_NAMES[month].toUpperCase()} <span className="year-flip" data-year={year} data-roman={toRoman(year)} style={{ cursor: "crosshair" }} />
          </span>
          <NavBtn onClick={()=>navigate(1)} c={c}>›</NavBtn>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <NavBtn onClick={()=>setDark(d=>!d)} c={c} title="Toggle theme">{dark?"☀":"☾"}</NavBtn>
        </div>
      </nav>
 
      {/* ── 3D Stack Carousel ── */}
      <div style={{ width:"100%", position: "relative", display:"flex", justifyContent:"center", perspective: "1200px" }}>
        {offsets.map(offset => {
          let m = month + offset;
          let y = year;
          if(m < 0) { m += 12; y--; }
          if(m > 11) { m -= 12; y++; }
          
          return (
            <MonthCard 
              key={`${y}-${m}`}
              month={m} year={y} offset={offset} 
              c={c} dark={dark} isMobile={isMobile}
              rangeStart={rangeStart} rangeEnd={rangeEnd} hoveredKey={hoveredKey}
              handleDayClick={handleDayClick} resetRange={() => { setRangeStart(null); setRangeEnd(null); }} setHoveredKey={setHoveredKey} setDateNoteModal={setDateNoteModal}
            />
          )
        })}
      </div>

      <p style={{ marginTop:24, fontSize:9, fontWeight:700, letterSpacing:"0.16em", textTransform:"uppercase", color:c.textSecondary }}>
        Click start date · Click end date · Select across months 
      </p>

      {/* Date Note Modal */}
      {dateNoteModal && (
        <DateNoteModal
          dateKey={dateNoteModal}
          note={lsGet(`date_notes_${dateNoteModal.split("-")[0]}_${parseInt(dateNoteModal.split("-")[1])}`, {})[dateNoteModal] || ""}
          c={c}
          onSave={v => {
            const [ny, nm] = dateNoteModal.split("-");
            const dk = `date_notes_${ny}_${parseInt(nm)}`;
            const n = lsGet(dk, {});
            if(v) n[dateNoteModal] = v; else delete n[dateNoteModal];
            lsSet(dk, n); setDateNoteModal(null);
          }}
          onClose={()=>setDateNoteModal(null)}
        />
      )}
    </div>
  );
}

