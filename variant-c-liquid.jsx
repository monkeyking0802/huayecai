// Variant C — Liquid Distortion
// Light grey/white ground, generous whitespace, warm orange accent
// Image hover causes liquid SVG distortion via feTurbulence + feDisplacementMap
// Smooth scroll feel via CSS, magnetic buttons

function VariantC({ lang = 'EN', onLangChange }) {
  const { useState, useEffect, useRef } = React;
  const t = (en, zh) => (lang === 'EN' ? en : zh);
  const scrollRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  const [cursor, setCursor] = useState({ x: -200, y: -200 });
  const [hoverIdx, setHoverIdx] = useState(null);
  const [turbScale, setTurbScale] = useState(0);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const onScroll = () => setScrollY(root.scrollTop);
    const onMove = (e) => {
      const r = root.getBoundingClientRect();
      setCursor({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    root.addEventListener('scroll', onScroll);
    root.addEventListener('mousemove', onMove);
    return () => { root.removeEventListener('scroll', onScroll); root.removeEventListener('mousemove', onMove); };
  }, []);

  // animate turbulence on hover
  useEffect(() => {
    let raf;
    const target = hoverIdx !== null ? 60 : 0;
    const loop = () => {
      setTurbScale((s) => {
        const next = s + (target - s) * 0.12;
        if (Math.abs(next - target) > 0.5) raf = requestAnimationFrame(loop);
        return next;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [hoverIdx]);

  const bg = '#F2EFE9';
  const fg = '#1C1A17';
  const muted = '#8A8478';
  const accent = '#E8612A';

  const works = [
    { n: '01', title: t('Field Study', '田野研究'), year: '2025', tag: t('Research', '研究'), grad: 'linear-gradient(135deg,#E8612A 0%,#F4A574 100%)' },
    { n: '02', title: t('Soft Machines', '柔软机器'), year: '2025', tag: t('Installation', '装置'), grad: 'linear-gradient(135deg,#3A4A52 0%,#7A8A92 100%)' },
    { n: '03', title: t('Notes on Slowness', '关于缓慢的笔记'), year: '2024', tag: t('Writing', '写作'), grad: 'linear-gradient(135deg,#2C2820 0%,#5C5448 100%)' },
    { n: '04', title: t('Untitled Garden', '无题花园'), year: '2024', tag: t('Photo', '影像'), grad: 'linear-gradient(135deg,#5A6B3A 0%,#A8B884 100%)' },
  ];

  return (
    <div
      ref={scrollRef}
      style={{
        position: 'absolute', inset: 0,
        background: bg, color: fg,
        fontFamily: '"Inter", "PingFang SC", -apple-system, sans-serif',
        overflowY: 'auto', overflowX: 'hidden',
        cursor: 'none',
      }}
    >
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="liquidC" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale={turbScale} />
          </filter>
        </defs>
      </svg>

      {/* blob cursor */}
      <div style={{
        position: 'absolute', left: 0, top: 0, zIndex: 200,
        width: 24, height: 24, borderRadius: '50%',
        background: accent,
        transform: `translate(${cursor.x - 12}px, ${cursor.y - 12}px) scale(${hoverIdx !== null ? 3 : 1})`,
        mixBlendMode: 'multiply', pointerEvents: 'none',
        transition: 'transform 0.3s cubic-bezier(.2,.8,.2,1)',
      }} />

      {/* Top bar */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '28px 56px',
        fontSize: 13, letterSpacing: '0.01em',
      }}>
        <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
          <span style={{ fontWeight: 600 }}>{t('Hou Yuchao', '侯雨超')}</span>
          <span style={{ color: muted }}>—</span>
          <span style={{ color: muted, fontStyle: 'italic' }}>{t('a small studio of one', '一人小工作室')}</span>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', fontSize: 12 }}>
          <span style={{ color: muted }}>{t('Available — 2026', '档期开放 — 2026')}</span>
          <button
            onClick={() => onLangChange && onLangChange(lang === 'EN' ? '中' : 'EN')}
            style={{
              background: 'transparent', border: `1px solid ${fg}`, color: fg,
              padding: '6px 14px', borderRadius: 999,
              fontFamily: 'inherit', fontSize: 12, fontWeight: 500,
              cursor: 'none',
            }}
          >{lang === 'EN' ? 'EN · 中文' : '中文 · EN'}</button>
        </div>
      </div>

      {/* HERO */}
      <section style={{ padding: '80px 56px 160px', position: 'relative' }}>
        <div style={{
          display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 60,
          fontSize: 13, color: muted, letterSpacing: '0.04em',
        }}>
          <span style={{ width: 40, height: 1, background: muted, display: 'inline-block' }} />
          <span>① {t('Introducing', '介绍')}</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(80px, 12vw, 168px)', margin: 0, fontWeight: 300,
          letterSpacing: '-0.04em', lineHeight: 0.95, textWrap: 'balance',
        }}>
          {t(<>A student of <span style={{ fontStyle: 'italic', color: accent }}>small,<br/>strange things.</span></>,
             <>一个 <span style={{ fontStyle: 'italic', color: accent }}>微小、<br/>奇异之物</span> 的学生。</>)}
        </h1>

        <div style={{
          marginTop: 80,
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 40,
        }}>
          <div style={{ gridColumn: 'span 2' }}>
            <p style={{ fontSize: 22, lineHeight: 1.4, fontWeight: 300, margin: 0, maxWidth: 640, textWrap: 'pretty' }}>
              {t(
                <>I'm <strong style={{ fontWeight: 500 }}>Hou Yuchao</strong> — friends know me as <strong style={{ fontWeight: 500 }}>Broccoli</strong>. Currently a student, perpetually distracted, occasionally productive.</>,
                <>我是 <strong style={{ fontWeight: 500 }}>侯雨超</strong> — 朋友们叫我 <strong style={{ fontWeight: 500 }}>花椰菜</strong>。目前是一个学生,长期分心,偶尔高产。</>
              )}
            </p>
          </div>
          <div style={{ display: 'grid', gap: 14, fontSize: 13, alignSelf: 'end' }}>
            {[
              [t('Based in', '所在'), t('Beijing, CN', '北京')],
              [t('Born', '出生'), '2003'],
              [t('Speaks', '语言'), '中文 · English'],
            ].map(([k, v], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${muted}33`, paddingBottom: 8 }}>
                <span style={{ color: muted }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          position: 'absolute', right: 56, top: 80,
          width: 200, height: 280,
          background: accent, borderRadius: 4,
          transform: `translateY(${scrollY * 0.3}px) rotate(${-3 + scrollY * 0.01}deg)`,
          filter: 'url(#liquidC)',
          display: 'flex', alignItems: 'flex-end', padding: 20,
          color: bg, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          {t('— self portrait, blurred', '— 自画像,模糊')}
        </div>
      </section>

      {/* ABOUT */}
      <section style={{ padding: '120px 56px', background: fg, color: bg }}>
        <div style={{ fontSize: 13, color: `${bg}99`, marginBottom: 40, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 40, height: 1, background: `${bg}66`, display: 'inline-block' }} />
          ② {t('About', '关于')}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 80 }}>
          <div>
            <h3 style={{ fontSize: 'clamp(40px, 5vw, 72px)', margin: 0, fontWeight: 300, letterSpacing: '-0.03em', lineHeight: 1, textWrap: 'balance' }}>
              {t(<>The <span style={{ color: accent, fontStyle: 'italic' }}>long</span> version.</>, <>长 <span style={{ color: accent, fontStyle: 'italic' }}>一点</span> 的版本。</>)}
            </h3>
          </div>
          <div style={{ paddingTop: 12 }}>
            <p style={{ fontSize: 19, lineHeight: 1.6, margin: '0 0 24px', textWrap: 'pretty' }}>
              {t(
                'I make things in the gaps between classes — short essays, design experiments, half-working prototypes. Most of them never reach a real audience, which is fine; the making is the point.',
                '我在课与课的间隙里做东西 — 短文、设计实验、半成品原型。大多数从未抵达真正的观众,但这也无所谓;制作本身就是意义。'
              )}
            </p>
            <p style={{ fontSize: 19, lineHeight: 1.6, margin: '0 0 24px', color: `${bg}AA`, textWrap: 'pretty' }}>
              {t(
                'I am drawn to interfaces that feel like they were made by a person, not a committee. Things that are slightly wrong on purpose. Books with too many footnotes. Cities at 4 a.m.',
                '我被那些感觉像是出自一个人之手 — 而非委员会 — 的界面所吸引。那些故意"略微错误"的东西。注脚过多的书。凌晨四点的城市。'
              )}
            </p>
            <p style={{ fontSize: 19, lineHeight: 1.6, margin: 0, color: `${bg}AA`, textWrap: 'pretty' }}>
              {t(
                'If any of this resonates, I would like to hear from you.',
                '如果这些让你产生共鸣,我希望能收到你的来信。'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* WORKS */}
      <section style={{ padding: '160px 0 80px' }}>
        <div style={{
          padding: '0 56px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 80,
        }}>
          <div>
            <div style={{ fontSize: 13, color: muted, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 40, height: 1, background: muted }} />
              ③ {t('Selected Works', '精选作品')}
            </div>
            <h2 style={{ fontSize: 'clamp(60px, 10vw, 140px)', margin: 0, fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 0.95 }}>
              {t(<>Things I've <span style={{ fontStyle: 'italic', color: accent }}>actually</span> finished.</>,
                 <>真正 <span style={{ fontStyle: 'italic', color: accent }}>完成</span> 过的东西。</>)}
            </h2>
          </div>
          <div style={{ fontSize: 12, color: muted, letterSpacing: '0.1em' }}>04 / 04</div>
        </div>

        <div style={{
          padding: '0 56px',
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 48,
        }}>
          {works.map((w, i) => (
            <a key={i} href="#"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ color: fg, textDecoration: 'none', display: 'block' }}
            >
              <div style={{
                aspectRatio: '4/3',
                background: w.grad,
                borderRadius: 4,
                marginBottom: 20,
                position: 'relative',
                overflow: 'hidden',
                filter: hoverIdx === i ? 'url(#liquidC)' : 'none',
                transform: hoverIdx === i ? 'scale(1.02)' : 'scale(1)',
                transition: 'transform 0.6s cubic-bezier(.2,.8,.2,1)',
              }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
                  padding: 24, color: bg,
                  fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
                }}>
                  <span>{w.n} / {w.tag}</span>
                  <span>{w.year}</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h3 style={{ fontSize: 28, margin: 0, fontWeight: 400, letterSpacing: '-0.01em' }}>{w.title}</h3>
                <span style={{ fontSize: 13, color: muted }}>{t('View →', '查看 →')}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section style={{ padding: '120px 56px 56px' }}>
        <div style={{ fontSize: 13, color: muted, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 40, height: 1, background: muted }} />
          ④ {t('Get in touch', '联系')}
        </div>
        <h2 style={{
          fontSize: 'clamp(80px, 14vw, 200px)',
          margin: '0 0 60px', fontWeight: 300, letterSpacing: '-0.05em', lineHeight: 0.9, textWrap: 'balance',
        }}>
          {t(<>Let's <span style={{ fontStyle: 'italic', color: accent }}>talk.</span></>, <>聊聊 <span style={{ fontStyle: 'italic', color: accent }}>吧。</span></>)}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, marginBottom: 80 }}>
          <a href="mailto:broccoli@yuchao.studio"
            style={{
              display: 'block', padding: 32,
              background: fg, color: bg, borderRadius: 8,
              textDecoration: 'none', position: 'relative', overflow: 'hidden',
            }}
          >
            <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 12 }}>{t('Primary', '主要')}</div>
            <div style={{ fontSize: 36, fontWeight: 300, letterSpacing: '-0.02em' }}>broccoli@yuchao.studio</div>
            <div style={{ marginTop: 24, fontSize: 13, opacity: 0.7 }}>{t('I read everything. I reply to most.', '我读所有信。回复大多数。')}</div>
          </a>
          <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            {[
              ['Instagram', '@huayecai_'],
              ['WeChat', 'broccoli_2003'],
              ['GitHub', '/houyuchao'],
              ['Letterboxd', '/broccoli'],
            ].map(([k, v], i) => (
              <a key={i} href="#" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                padding: '16px 20px', background: '#fff', borderRadius: 6,
                color: fg, textDecoration: 'none',
              }}>
                <span style={{ color: muted, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k}</span>
                <span style={{ fontSize: 18 }}>{v} <span style={{ color: accent }}>↗</span></span>
              </a>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: muted, letterSpacing: '0.06em', textTransform: 'uppercase', borderTop: `1px solid ${muted}44`, paddingTop: 24 }}>
          <div>© 2026 {t('Hou Yuchao · Broccoli', '侯雨超 · 花椰菜')}</div>
          <div>{t('Last updated 2026.5', '最后更新 2026.5')}</div>
          <div>{t('Made with too much coffee', '用过量咖啡制作')}</div>
        </div>
      </section>
    </div>
  );
}

window.VariantC = VariantC;
