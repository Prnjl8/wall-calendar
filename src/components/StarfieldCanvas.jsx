import { useEffect, useRef } from 'react';

export default function StarfieldCanvas({ dark, rangeStartKey, rangeEndKey, year, month, firstOffset }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    let animationFrameId;

    const resize = () => {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = [];
    const numStars = window.innerWidth < 768 ? 80 : 180;
    
    // Spawn objects with very slow initial random drift
    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.15,
            homeX: Math.random() * canvas.width,
            homeY: Math.random() * canvas.height,
            size: Math.random() * 1.0 + 0.2
        });
    }

    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e) => {
        const rect = parent.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
        mouseX = -1000;
        mouseY = -1000;
    };
    
    parent.addEventListener('mousemove', handleMouseMove);
    parent.addEventListener('mouseleave', handleMouseLeave);

    const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Deepen Light Mode star color to ensure high contrast against the bright frosted glass
        ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(180, 120, 20, 0.85)';

        stars.forEach(star => {
            const dx = mouseX - star.x;
            const dy = mouseY - star.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            // Artificial Gravity Bubble (radius 150px), much gentler
            if (dist < 150) {
                const force = (150 - dist) / 1500; // Divide by 1500 for extreme soft pull
                star.vx += dx * force;
                star.vy += dy * force;
            } else {
                // Elastic snap back to home position
                const hx = star.homeX - star.x;
                const hy = star.homeY - star.y;
                star.vx += hx * 0.005;
                star.vy += hy * 0.005;
            }

            // Extreme Damping (Friction) for floaty feel
            star.vx *= 0.94;
            star.vy *= 0.94;

            star.x += star.vx;
            star.y += star.vy;
            
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Procedurally trace constellation between active dates
        if (rangeStartKey && rangeEndKey) {
            const getIndex = (key) => {
                const parts = key.split('-');
                if (parts.length !== 3) return -1;
                const ky = parseInt(parts[0]);
                const km = parseInt(parts[1])-1;
                const kd = parseInt(parts[2]);
                if (ky !== year || km !== month) return -1;
                return firstOffset + kd - 1;
            };

            const startIndex = getIndex(rangeStartKey);
            const endIndex = getIndex(rangeEndKey);

            if (startIndex !== -1 && endIndex !== -1) {
                const cellW = canvas.width / 7;
                
                const startRow = Math.floor(startIndex / 7);
                const startCol = startIndex % 7;
                const endRow = Math.floor(endIndex / 7);
                const endCol = endIndex % 7;

                const headOffset = window.innerWidth < 768 ? 40 : 66; 
                const gridHeight = canvas.height - headOffset;
                const cellH = gridHeight / 6;

                const sx = (startCol + 0.5) * cellW;
                const sy = headOffset + (startRow + 0.5) * cellH;
                const ex = (endCol + 0.5) * cellW;
                const ey = headOffset + (endRow + 0.5) * cellH;

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.strokeStyle = dark ? 'rgba(212, 175, 55, 0.5)' : 'rgba(190, 130, 20, 0.9)';
                ctx.lineWidth = 1.2; // Slightly thicker
                ctx.setLineDash([]); 
                
                ctx.shadowBlur = dark ? 8 : 4;
                ctx.shadowColor = dark ? 'rgba(255, 184, 0, 0.6)' : 'rgba(190, 130, 20, 0.5)';
                ctx.stroke();
                ctx.restore();
            }
        }

        animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
        window.removeEventListener('resize', resize);
        parent.removeEventListener('mousemove', handleMouseMove);
        parent.removeEventListener('mouseleave', handleMouseLeave);
        cancelAnimationFrame(animationFrameId);
    };
  }, [dark, rangeStartKey, rangeEndKey, year, month, firstOffset]);

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
}
