// Loading screen — percent counter + logo reveal
function LoadingScreen({ onDone }) {
  const { useEffect, useState } = React;
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState('loading'); // loading | reveal | gone

  useEffect(() => {
    let p = 0;
    const id = setInterval(() => {
      p += Math.random() * 7 + 2;
      if (p >= 100) {
        p = 100;
        setPct(100);
        clearInterval(id);
        setTimeout(() => setPhase('reveal'), 200);
        setTimeout(() => { setPhase('gone'); onDone && onDone(); }, 1100);
      } else {
        setPct(Math.floor(p));
      }
    }, 60);
    return () => clearInterval(id);
  }, []);

  if (phase === 'gone') return null;

  const accent = '#B8FF3D';
  const fg = '#F5F5F0';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: '#0A0A0A',
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: '32px', fontFamily: '"JetBrains Mono", monospace', color: fg,
      transform: phase === 'reveal' ? 'translateY(-100%)' : 'translateY(0)',
      transition: 'transform 0.9s cubic-bezier(.7,0,.2,1)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        <span style={{ color: accent }}>● BROCCOLI / 花椰菜</span>
        <span style={{ opacity: 0.5 }}>v.2026.05 — INDEX_LOAD</span>
      </div>

      <div>
        <div style={{ fontSize: 'clamp(120px, 22vw, 280px)', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.85, color: accent }}>
          {String(pct).padStart(3, '0')}<span style={{ color: fg, opacity: 0.4 }}>%</span>
        </div>
        <div style={{ height: 1, background: `${fg}22`, marginTop: 24, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: accent, transition: 'width 0.1s' }} />
        </div>
        <div style={{ marginTop: 16, fontSize: 11, letterSpacing: '0.08em', opacity: 0.5, display: 'flex', justifyContent: 'space-between' }}>
          <span>{pct < 30 ? '→ INIT FILESYSTEM' : pct < 60 ? '→ COMPILING SHADERS' : pct < 90 ? '→ HYDRATING DOM' : '→ READY'}</span>
          <span>HOU.YUCHAO / CS / SOPHOMORE</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.4 }}>
        <span>CHANGZHI, SHANXI</span>
        <span>{new Date().toISOString().slice(0,10)}</span>
        <span>NO COOKIES</span>
      </div>
    </div>
  );
}

window.LoadingScreen = LoadingScreen;
