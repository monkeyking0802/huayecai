// Scrambled text — randomly cycles characters, settles into target
function Scrambled({ text, duration = 1200, trigger = 0, className, style, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*<>?/\\|' }) {
  const { useEffect, useState } = React;
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const chars = text.split('');
    const isAscii = (c) => /[\x21-\x7E]/.test(c);
    const tick = () => {
      const elapsed = performance.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const reveal = Math.floor(progress * chars.length);
      const out = chars.map((c, i) => {
        if (i < reveal || c === ' ') return c;
        if (!isAscii(c)) return c; // CJK — skip scrambling
        return charset[Math.floor(Math.random() * charset.length)];
      }).join('');
      setDisplay(out);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setDisplay(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, trigger, duration]);

  return <span className={className} style={style}>{display}</span>;
}

// MouseWarpText — each character translates based on cursor proximity
function MouseWarpText({ text, fontSize, color, weight = 800, italic = false, style = {}, intensity = 30 }) {
  const { useEffect, useRef, useState } = React;
  const ref = useRef(null);
  const [mouse, setMouse] = useState({ x: -9999, y: -9999 });

  useEffect(() => {
    const onMove = (e) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <span ref={ref} style={{ display: 'inline-block', ...style }}>
      {text.split('').map((c, i) => (
        <Char key={i} char={c} mouse={mouse} fontSize={fontSize} color={color} weight={weight} italic={italic} intensity={intensity} />
      ))}
    </span>
  );
}

function Char({ char, mouse, fontSize, color, weight, italic, intensity }) {
  const { useRef, useState, useEffect } = React;
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, s: 1 });

  useEffect(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = mouse.x - cx;
    const dy = mouse.y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = 200;
    if (dist < radius) {
      const force = (1 - dist / radius);
      const angle = Math.atan2(dy, dx);
      setOffset({
        x: Math.cos(angle) * force * intensity,
        y: Math.sin(angle) * force * intensity,
        s: 1 + force * 0.15,
      });
    } else {
      setOffset({ x: 0, y: 0, s: 1 });
    }
  }, [mouse.x, mouse.y, intensity]);

  if (char === ' ') return <span>&nbsp;</span>;
  return (
    <span
      ref={ref}
      style={{
        display: 'inline-block',
        fontSize, color, fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        transform: `translate(${offset.x}px, ${offset.y}px) scale(${offset.s})`,
        transition: 'transform 0.3s cubic-bezier(.2,.8,.2,1)',
        willChange: 'transform',
      }}
    >{char}</span>
  );
}

window.Scrambled = Scrambled;
window.MouseWarpText = MouseWarpText;
