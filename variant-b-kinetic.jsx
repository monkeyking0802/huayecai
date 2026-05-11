// Variant B — Kinetic Mono
// Black ground, electric green accent, oversized sans-serif with kinetic scrambling
// Marquee scrolling text, glitchy hover, monospace labels everywhere

function VariantB({ lang = 'EN', onLangChange }) {
  const { useState, useEffect, useRef } = React;
  const t = (en, zh) => (lang === 'EN' ? en : zh);
  const [scrollY, setScrollY] = useState(0);
  const [time, setTime] = useState('');
  const scrollRef = useRef(null);
  const [cursor, setCursor] = useState({ x: -200, y: -200, mode: 'default' });

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const onScroll = () => setScrollY(root.scrollTop);
    const onMove = (e) => {
      const r = root.getBoundingClientRect();
      setCursor((c) => ({ ...c, x: e.clientX - r.left, y: e.clientY - r.top }));
    };
    root.addEventListener('scroll', onScroll);
    root.addEventListener('mousemove', onMove);
    return () => { root.removeEventListener('scroll', onScroll); root.removeEventListener('mousemove', onMove); };
  }, []);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      d.setHours(d.getUTCHours() + 8);
      setTime(d.toISOString().substr(11, 8));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const bg = '#0A0A0A';
  const fg = '#F5F5F0';
  const accent = '#B8FF3D';

  const works = [
    { n: '/01', title: t('Field Study', '田野研究'), year: '2025', tag: 'Research' },
    { n: '/02', title: t('Soft Machines', '柔软机器'), year: '2025', tag: 'Install' },
    { n: '/03', title: t('Notes on Slowness', '关于缓慢的笔记'), year: '2024', tag: 'Writing' },
    { n: '/04', title: t('Untitled Garden', '无题花园'), year: '2024', tag: 'Photo' },
  ];

  return (
    <div
      ref={scrollRef}
      style={{
        position: 'absolute', inset: 0,
        background: bg, color: fg,
        fontFamily: '"Neue Haas Grotesk", "Inter", sans-serif',
        overflowY: 'auto', overflowX: 'hidden',
        cursor: 'none',
      }}
    >
      {/* big custom cursor */}
      <div style={{
        position: 'absolute', left: 0, top: 0, zIndex: 200,
        width: cursor.mode === 'view' ? 100 : 14,
        height: cursor.mode === 'view' ? 100 : 14,
        borderRadius: '50%',
        background: cursor.mode === 'view' ? accent : fg,
        transform: `translate(${cursor.x - (cursor.mode === 'view' ? 50 : 7)}px, ${cursor.y - (cursor.mode === 'view' ? 50 : 7)}px)`,
        mixBlendMode: 'difference', pointerEvents: 'none',
        transition: 'width 0.3s, height 0.3s, background 0.3s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: '"JetBrains Mono", monospace', fontSize: 10, color: bg, fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: '0.1em',
      }}>
        {cursor.mode === 'view' ? 'VIEW' : ''}
      </div>

      {/* scanline overlay */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 99, pointerEvents: 'none',
        background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 3px)',
      }} />

      {/* Top bar */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 32px',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase',
        background: 'rgba(10,10,10,0.85)', backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${fg}22`,
      }}>
        <div style={{ display: 'flex', gap: 32 }}>
          <span style={{ color: accent }}>● HOU.YUCHAO</span>
          <span style={{ opacity: 0.5 }}>v.2026.5</span>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <span style={{ opacity: 0.5 }}>BJ {time}</span>
          <button
            onClick={() => onLangChange && onLangChange(lang === 'EN' ? '中' : 'EN')}
            style={{
              background: 'transparent', border: `1px solid ${fg}`, color: fg,
              padding: '5px 11px', fontFamily: 'inherit', fontSize: 11, letterSpacing: '0.08em',
              cursor: 'none',
            }}
          >[ {lang === 'EN' ? 'EN' : '中'} ]</button>
        </div>
      </div>

      {/* HERO */}
      <section style={{ padding: '40px 32px 60px', minHeight: '90vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', opacity: 0.5, display: 'flex', justifyContent: 'space-between' }}>
          <span>[ INDEX → ABOUT → WORK → CONTACT ]</span>
          <span>{t('SCROLL ↓', '滚动 ↓')}</span>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div style={{
            fontSize: 'clamp(110px, 19vw, 260px)',
            lineHeight: 0.82,
            fontWeight: 800,
            margin: 0,
            letterSpacing: '-0.05em',
            transform: `translateX(${-scrollY * 0.3}px)`,
            whiteSpace: 'nowrap',
          }}>
            {t('BROCCOLI*', '花椰菜*')}
          </div>
          <div style={{
            fontSize: 'clamp(110px, 19vw, 260px)',
            lineHeight: 0.82,
            fontWeight: 200,
            margin: 0,
            letterSpacing: '-0.05em',
            color: accent,
            fontStyle: 'italic',
            transform: `translateX(${scrollY * 0.3}px)`,
            whiteSpace: 'nowrap',
          }}>
            {t('a student.', '是一名学生。')}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginTop: 60, fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            <div>
              <div style={{ opacity: 0.4, marginBottom: 6 }}>* {t('Real name', '本名')}</div>
              <div>HOU YUCHAO / 侯雨超</div>
            </div>
            <div>
              <div style={{ opacity: 0.4, marginBottom: 6 }}>{t('Status', '状态')}</div>
              <div style={{ color: accent }}>● {t('Studying & making', '在读 / 在做')}</div>
            </div>
            <div>
              <div style={{ opacity: 0.4, marginBottom: 6 }}>{t('Looking for', '寻找')}</div>
              <div>{t('Curious collaborators', '好奇的合作者')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div style={{
        borderTop: `1px solid ${fg}22`, borderBottom: `1px solid ${fg}22`,
        padding: '20px 0', overflow: 'hidden', whiteSpace: 'nowrap',
      }}>
        <div style={{
          display: 'inline-block',
          fontSize: 36, fontWeight: 200, fontStyle: 'italic', letterSpacing: '-0.02em',
          animation: 'marqueeB 30s linear infinite',
        }}>
          {Array(6).fill(0).map((_, i) => (
            <span key={i} style={{ marginRight: 60 }}>
              {t('— student of small things', '— 小事物的学生')}
              <span style={{ color: accent, margin: '0 24px' }}>✺</span>
              {t('collector of half-thoughts', '半截想法的收藏家')}
              <span style={{ color: accent, margin: '0 24px' }}>✺</span>
            </span>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <section style={{ padding: '120px 32px', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 60 }}>
        <div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 24 }}>
            §02 — {t('About', '关于')}
          </div>
          <div style={{ display: 'grid', gap: 18, fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {[
              ['LOC', 'BEIJING, CN'],
              ['Y.O.B', '2003'],
              ['ROLE', t('Student', '学生')],
              ['ALIAS', 'BROCCOLI / 花椰菜'],
              ['SPK', 'ZH / EN'],
            ].map(([k, v], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${fg}22`, paddingBottom: 8 }}>
                <span style={{ opacity: 0.4 }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p style={{
            fontSize: 'clamp(28px, 3.2vw, 44px)', lineHeight: 1.2, margin: '0 0 32px',
            fontWeight: 200, letterSpacing: '-0.01em', textWrap: 'pretty',
          }}>
            {t(
              <>I'm <span style={{ color: accent, fontStyle: 'italic' }}>Hou Yuchao</span>, a student who treats curiosity like a full-time job — except nobody's paying and the deadlines are <span style={{ fontStyle: 'italic' }}>self-inflicted</span>.</>,
              <>我是 <span style={{ color: accent, fontStyle: 'italic' }}>侯雨超</span>,一个把好奇心当全职工作来做的学生 — 只不过没人付钱,而且截止日期都是 <span style={{ fontStyle: 'italic' }}>自找的</span>。</>
            )}
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.7, margin: '0 0 16px', maxWidth: 640, textWrap: 'pretty' }}>
            {t(
              'I make small things — essays, prototypes, half-finished tools — and post them here when they stop embarrassing me. The site is the index. The work is the work.',
              '我做一些小东西 — 文章、原型、半成品工具 — 当它们不再让我尴尬时,就发到这里。这个网站是索引。作品是作品。'
            )}
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.7, margin: 0, maxWidth: 640, textWrap: 'pretty' }}>
            {t(
              'My friends call me Broccoli. I refuse to explain why.',
              '朋友叫我花椰菜。我拒绝解释为什么。'
            )}
          </p>
        </div>
      </section>

      {/* WORKS */}
      <section style={{ padding: '60px 0' }}>
        <div style={{ padding: '0 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 40 }}>
          <h2 style={{ fontSize: 'clamp(80px, 14vw, 180px)', margin: 0, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.85 }}>
            {t('SELECTED', '精选')}<span style={{ color: accent }}>/</span>{t('WORK', '作品')}
          </h2>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, opacity: 0.5, letterSpacing: '0.1em' }}>04 ITEMS</div>
        </div>

        {works.map((w, i) => (
          <a key={i} href="#"
            onMouseEnter={() => setCursor((c) => ({ ...c, mode: 'view' }))}
            onMouseLeave={() => setCursor((c) => ({ ...c, mode: 'default' }))}
            style={{
              display: 'grid', gridTemplateColumns: '80px 1fr 200px 100px',
              alignItems: 'center', gap: 32,
              borderTop: `1px solid ${fg}22`,
              padding: '32px',
              color: fg, textDecoration: 'none',
              transition: 'background 0.3s, padding 0.3s',
              position: 'relative',
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = accent; e.currentTarget.style.color = bg; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = fg; }}
          >
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, letterSpacing: '0.06em' }}>{w.n}</div>
            <div style={{ fontSize: 'clamp(28px, 4vw, 56px)', fontWeight: 600, letterSpacing: '-0.02em' }}>{w.title}</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{w.tag}</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.06em', textAlign: 'right' }}>{w.year} →</div>
          </a>
        ))}
        <div style={{ borderTop: `1px solid ${fg}22` }} />
      </section>

      {/* CONTACT */}
      <section style={{ padding: '120px 32px 32px' }}>
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 24 }}>
          §04 — {t('Channels', '通道')}
        </div>
        <h2 style={{
          fontSize: 'clamp(80px, 16vw, 220px)', margin: '0 0 60px',
          fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.85,
        }}>
          {t('SAY', '打个')}<span style={{ color: accent, fontStyle: 'italic', fontWeight: 200 }}>{t(' hi.', '招呼')}</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 0, borderTop: `1px solid ${fg}22` }}>
          {[
            ['EMAIL', 'broccoli@yuchao.studio', '↗'],
            ['INSTAGRAM', '@huayecai_', '↗'],
            ['WECHAT', 'broccoli_2003', '↗'],
            ['GITHUB', '/houyuchao', '↗'],
          ].map(([k, v, a], i) => (
            <a key={i} href="#"
              onMouseEnter={() => setCursor((c) => ({ ...c, mode: 'view' }))}
              onMouseLeave={() => setCursor((c) => ({ ...c, mode: 'default' }))}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '32px', borderBottom: `1px solid ${fg}22`,
                borderRight: i % 2 === 0 ? `1px solid ${fg}22` : 'none',
                color: fg, textDecoration: 'none',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = `${accent}11`; }}
              onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', opacity: 0.5, marginBottom: 6 }}>{k}</div>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{v}</div>
              </div>
              <div style={{ fontSize: 28, color: accent }}>{a}</div>
            </a>
          ))}
        </div>

        <div style={{ marginTop: 60, display: 'flex', justifyContent: 'space-between', fontFamily: '"JetBrains Mono", monospace', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.4 }}>
          <div>© 2026 / HOU.YUCHAO</div>
          <div>BUILT IN BEIJING</div>
          <div>NO COOKIES, NO TRACKING</div>
        </div>
      </section>

      <style>{`
        @keyframes marqueeB {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

window.VariantB = VariantB;
