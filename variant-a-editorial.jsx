// Variant A — Editorial Brutalist
// Cream/parchment ground, oversized serif display, grain, soft warm sepia
// Cursor: small dot + delayed ring, ring scales on hover
// Image treatment: mono-treated photos with dotted grid

function VariantA({ lang = 'EN', onLangChange }) {
  const { useState, useEffect, useRef } = React;
  const t = (en, zh) => (lang === 'EN' ? en : zh);
  const [cursor, setCursor] = useState({ x: -100, y: -100, hover: false });
  const [scrollY, setScrollY] = useState(0);
  const scrollRef = useRef(null);
  const ringRef = useRef(null);
  const ringPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const onMove = (e) => {
      const r = root.getBoundingClientRect();
      setCursor((c) => ({ ...c, x: e.clientX - r.left, y: e.clientY - r.top }));
    };
    const onScroll = () => setScrollY(root.scrollTop);
    root.addEventListener('mousemove', onMove);
    root.addEventListener('scroll', onScroll);
    return () => {
      root.removeEventListener('mousemove', onMove);
      root.removeEventListener('scroll', onScroll);
    };
  }, []);

  // ring follows with delay
  useEffect(() => {
    let raf;
    const loop = () => {
      ringPos.current.x += (cursor.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (cursor.y - ringPos.current.y) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ringPos.current.x - 18}px, ${ringPos.current.y - 18}px) scale(${cursor.hover ? 2.4 : 1})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cursor.x, cursor.y, cursor.hover]);

  const setHover = (v) => setCursor((c) => ({ ...c, hover: v }));

  const cream = '#ECE5D8';
  const ink = '#1A1612';
  const accent = '#A33B1F';

  const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

  const works = [
    { n: '01', title: t('A Field Study', '田野研究'), year: '2025', tag: t('Research', '研究'), bg: 'linear-gradient(135deg,#3E2A1F 0%,#7A4A2A 100%)' },
    { n: '02', title: t('Soft Machines', '柔软机器'), year: '2025', tag: t('Installation', '装置'), bg: 'linear-gradient(135deg,#5B4632 0%,#A0795A 100%)' },
    { n: '03', title: t('Notes on Slowness', '关于缓慢的笔记'), year: '2024', tag: t('Writing', '写作'), bg: 'linear-gradient(135deg,#2A2620 0%,#5C544A 100%)' },
    { n: '04', title: t('Untitled Garden', '无题花园'), year: '2024', tag: t('Photo', '影像'), bg: 'linear-gradient(135deg,#4A3A28 0%,#8C6F4F 100%)' },
  ];

  const heroLetters = t('YUCHAO', '侯雨超').split('');

  return (
    <div
      ref={scrollRef}
      style={{
        position: 'absolute', inset: 0,
        background: cream,
        color: ink,
        fontFamily: '"Cormorant Garamond", "Source Han Serif SC", "Noto Serif SC", serif',
        overflowY: 'auto',
        overflowX: 'hidden',
        cursor: 'none',
      }}
    >
      {/* grain overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: grain, mixBlendMode: 'multiply', opacity: 0.5, zIndex: 100,
      }} />

      {/* custom cursor */}
      <div style={{
        position: 'absolute',
        left: 0, top: 0,
        width: 6, height: 6, borderRadius: '50%',
        background: ink,
        transform: `translate(${cursor.x - 3}px, ${cursor.y - 3}px)`,
        pointerEvents: 'none', zIndex: 200,
      }} />
      <div ref={ringRef} style={{
        position: 'absolute',
        left: 0, top: 0,
        width: 36, height: 36, borderRadius: '50%',
        border: `1px solid ${ink}`,
        pointerEvents: 'none', zIndex: 200,
        mixBlendMode: 'multiply',
        transition: 'transform 0.18s cubic-bezier(.2,.7,.2,1)',
      }} />

      {/* Top bar */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '24px 48px',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase',
        mixBlendMode: 'multiply',
      }}>
        <div>{t('Hou Yuchao', '侯雨超')} <span style={{ opacity: 0.5 }}>· {t('Broccoli', '花椰菜')}</span></div>
        <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <span style={{ opacity: 0.5 }}>{t('Beijing · 22:14', '北京 · 22:14')}</span>
          <button
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
            onClick={() => onLangChange && onLangChange(lang === 'EN' ? '中' : 'EN')}
            style={{
              background: 'transparent', border: `1px solid ${ink}`, color: ink,
              padding: '4px 10px', fontFamily: 'inherit', fontSize: 11, letterSpacing: '0.08em',
              cursor: 'none',
            }}
          >{lang === 'EN' ? 'EN / 中' : '中 / EN'}</button>
        </div>
      </div>

      {/* HERO */}
      <section style={{ padding: '60px 48px 120px', position: 'relative' }}>
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
          opacity: 0.6, marginBottom: 40,
        }}>
          № 001 — {t('Personal Index, Vol. I', '个人索引,卷一')}
        </div>

        <h1 style={{
          fontSize: 'clamp(120px, 22vw, 280px)',
          lineHeight: 0.85,
          fontWeight: 400,
          margin: 0,
          letterSpacing: '-0.04em',
          fontStyle: 'italic',
        }}>
          {heroLetters.map((c, i) => (
            <span key={i} style={{
              display: 'inline-block',
              transform: `translateY(${Math.sin((scrollY + i * 60) * 0.01) * 8}px)`,
              transition: 'transform 0.1s',
            }}>{c}</span>
          ))}
        </h1>

        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, marginTop: 80,
        }}>
          <div style={{
            fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase',
            fontFamily: '"JetBrains Mono", monospace',
            opacity: 0.7,
          }}>
            <div>{t('A Student', '一名学生')}</div>
            <div>{t('Also known as', '又名')} <span style={{ color: accent }}>{t('Broccoli', '花椰菜')}</span></div>
            <div>{t('B. 2003 —', '生于 2003 —')}</div>
          </div>
          <div style={{
            fontSize: 22, lineHeight: 1.4, fontStyle: 'italic',
            maxWidth: 520, marginLeft: 'auto',
          }}>
            {t(
              '"A small inventory of obsessions, half-finished thoughts, and the occasional respectable artifact."',
              '"一份小小的清单,记录着痴迷、未完成的念头,以及偶尔体面的产物。"'
            )}
          </div>
        </div>
      </section>

      {/* divider */}
      <div style={{ borderTop: `1px solid ${ink}`, margin: '0 48px', opacity: 0.2 }} />

      {/* ABOUT */}
      <section style={{ padding: '120px 48px', display: 'grid', gridTemplateColumns: '180px 1fr', gap: 60 }}>
        <div style={{
          fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
          letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.6,
          position: 'sticky', top: 80, alignSelf: 'start',
        }}>
          ¶ {t('About', '关于')}
        </div>
        <div style={{ maxWidth: 720 }}>
          <p style={{ fontSize: 36, lineHeight: 1.25, margin: '0 0 36px', fontStyle: 'italic', textWrap: 'pretty' }}>
            {t(
              'I am a student who collects ideas the way other people collect stamps — earnestly, without a plan, and with a quiet hope that one day they will tell me what they are for.',
              '我是一个学生,以收集邮票的方式收集想法 — 认真、毫无计划,并且默默期待有一天它们会告诉我它们的用途。'
            )}
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.7, opacity: 0.75, margin: '0 0 18px', textWrap: 'pretty' }}>
            {t(
              'Currently studying — and unstudying — the spaces between things: the line between a finished work and an abandoned one, between a tool and a toy, between an essay and a confession.',
              '目前正在学习 — 也在 反学习 — 事物之间的空隙:成品与弃稿之间、工具与玩具之间、文章与忏悔之间的那条线。'
            )}
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.7, opacity: 0.75, margin: 0, textWrap: 'pretty' }}>
            {t(
              'Friends, perhaps unkindly, call me Broccoli. I have learned to enjoy it.',
              '朋友们 — 也许并不友善地 — 叫我花椰菜。我已经学会享受这件事。'
            )}
          </p>

          <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {[
              [t('Studying', '在读'), t('Undisclosed', '保密中')],
              [t('Reading', '在读'), 'Calvino, Berger'],
              [t('Listening', '在听'), 'Ryuichi Sakamoto'],
            ].map(([k, v], i) => (
              <div key={i}>
                <div style={{ opacity: 0.5, marginBottom: 6 }}>{k}</div>
                <div>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: `1px solid ${ink}`, margin: '0 48px', opacity: 0.2 }} />

      {/* WORKS */}
      <section style={{ padding: '120px 0 60px' }}>
        <div style={{
          padding: '0 48px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 60,
        }}>
          <h2 style={{
            fontSize: 'clamp(80px, 14vw, 180px)',
            margin: 0, fontWeight: 400, fontStyle: 'italic',
            letterSpacing: '-0.03em', lineHeight: 0.9,
          }}>
            {t('Works', '作品')}
          </h2>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.6 }}>
            ↳ 04 {t('selected', '精选')}
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${ink}`, margin: '0 48px', opacity: 0.2 }} />

        {works.map((w, i) => (
          <div
            key={i}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
              borderBottom: `1px solid ${ink}33`,
              margin: '0 48px',
              padding: '28px 0',
              display: 'grid',
              gridTemplateColumns: '60px 1fr 200px 80px',
              alignItems: 'center', gap: 32,
              position: 'relative',
              transition: 'padding 0.4s',
            }}
            onMouseOver={(e) => { e.currentTarget.style.padding = '40px 12px'; }}
            onMouseOut={(e) => { e.currentTarget.style.padding = '28px 0'; }}
          >
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', opacity: 0.5 }}>{w.n}</div>
            <div style={{ fontSize: 32, fontStyle: 'italic', letterSpacing: '-0.01em' }}>{w.title}</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.6 }}>{w.tag}</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', opacity: 0.5, textAlign: 'right' }}>{w.year}</div>

            {/* hover preview thumbnail */}
            <div style={{
              position: 'absolute', right: 100, top: '50%', transform: 'translateY(-50%) rotate(-2deg)',
              width: 120, height: 80, background: w.bg, opacity: 0,
              border: `1px solid ${ink}`,
              transition: 'opacity 0.3s',
              pointerEvents: 'none',
            }} className="thumb" />
          </div>
        ))}
      </section>

      <div style={{ borderTop: `1px solid ${ink}`, margin: '0 48px', opacity: 0.2 }} />

      {/* CONTACT */}
      <section style={{ padding: '120px 48px 60px' }}>
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.6, marginBottom: 40 }}>
          ¶ {t('Correspondence', '通信')}
        </div>
        <h2 style={{
          fontSize: 'clamp(80px, 14vw, 180px)',
          margin: '0 0 48px', fontWeight: 400, fontStyle: 'italic',
          letterSpacing: '-0.03em', lineHeight: 0.9,
        }}>
          {t('Write to me.', '写信给我。')}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 800 }}>
          {[
            ['Email', 'broccoli@yuchao.studio'],
            ['Instagram', '@huayecai_'],
            ['WeChat', 'broccoli_2003'],
            ['RSS', '/feed.xml'],
          ].map(([k, v], i) => (
            <a key={i} href="#"
              onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                padding: '20px 0', borderBottom: `1px solid ${ink}33`,
                color: ink, textDecoration: 'none',
              }}
            >
              <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.6 }}>{k}</span>
              <span style={{ fontSize: 22, fontStyle: 'italic' }}>{v}</span>
            </a>
          ))}
        </div>

        <div style={{
          marginTop: 120,
          display: 'flex', justifyContent: 'space-between',
          fontFamily: '"JetBrains Mono", monospace', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.5,
        }}>
          <div>© 2026 {t('Hou Yuchao', '侯雨超')}</div>
          <div>{t('Set in Cormorant & JetBrains Mono', '使用 Cormorant 与 JetBrains Mono 排版')}</div>
          <div>{t('Made with care', '用心制作')}</div>
        </div>
      </section>
    </div>
  );
}

window.VariantA = VariantA;
