const FEATURES = [
  {
    icon: 'i-ph:lightning-bold',
    title: 'Bangun dalam Hitungan Detik',
    description: 'Jelaskan ide Anda dalam bahasa sehari-hari. AI kami menghasilkan aplikasi lengkap dan siap produksi secara instan.',
  },
  {
    icon: 'i-ph:code-bold',
    title: 'Kekuatan Full-Stack',
    description: 'Dari frontend hingga backend, database hingga deployment. Bangun aplikasi web lengkap tanpa menulis satu baris kode pun.',
  },
  {
    icon: 'i-ph:eye-bold',
    title: 'Pratinjau Langsung',
    description: 'Lihat aplikasi Anda hidup secara real-time. Edit, iterasi, dan sempurnakan proyek Anda dengan umpan balik visual instan.',
  },
  {
    icon: 'i-ph:rocket-launch-bold',
    title: 'Deploy di Mana Saja',
    description: 'Ekspor proyek Anda atau deploy langsung. Kode Anda bersih, modern, dan siap produksi.',
  },
  {
    icon: 'i-ph:brain-bold',
    title: 'Mesin AI Pintar',
    description: 'Didukung oleh AI canggih yang memahami konteks, mengikuti praktik terbaik, dan menghasilkan kode yang dioptimalkan dan mudah dipelihara.',
  },
  {
    icon: 'i-ph:device-mobile-bold',
    title: 'Responsif di Mobile',
    description: 'Setiap aplikasi yang dibangun adalah mobile-first dan sepenuhnya responsif. Tampil indah di semua ukuran layar.',
  },
];

const STEPS = [
  { step: '01', title: 'Jelaskan', desc: 'Ceritakan kepada AI apa yang ingin Anda bangun dalam bahasa sehari-hari.' },
  { step: '02', title: 'Hasilkan', desc: 'Saksikan AI membuat aplikasi lengkap Anda secara real-time.' },
  { step: '03', title: 'Luncurkan', desc: 'Tinjau, edit, dan deploy proyek jadi Anda.' },
];

export function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bolt-elements-bg-depth-1)', color: 'var(--bolt-elements-textPrimary)', overflowX: 'hidden' }}>
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, backdropFilter: 'blur(16px)', background: 'color-mix(in srgb, var(--bolt-elements-bg-depth-1) 92%, transparent)', borderBottom: '1px solid var(--bolt-elements-borderColor)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
            <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #2BA6FF, #0D6FE8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="i-ph:code-bold" style={{ color: 'white', fontSize: '14px' }} />
              </div>
              <span style={{ fontSize: '20px', fontWeight: 'bold', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                dzeck.dev
              </span>
            </a>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }} className="hidden md:flex">
              <a href="#features" style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', textDecoration: 'none' }}>
                Fitur
              </a>
              <a href="#how-it-works" style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', textDecoration: 'none' }}>
                Cara Kerja
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <a
                href="/api/login"
                style={{ fontSize: '14px', padding: '8px 16px', color: 'var(--bolt-elements-textSecondary)', textDecoration: 'none' }}
              >
                Masuk
              </a>
              <a
                href="/api/login"
                style={{ fontSize: '14px', padding: '10px 20px', borderRadius: '12px', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', color: 'white', fontWeight: 500, textDecoration: 'none', boxShadow: '0 4px 14px rgba(43, 166, 255, 0.25)' }}
              >
                Mulai Sekarang
              </a>
            </div>
          </div>
        </div>
      </nav>

      <section style={{ paddingTop: '160px', paddingBottom: '80px', padding: '160px 16px 80px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '80px', left: '25%', width: '384px', height: '384px', background: 'rgba(43, 166, 255, 0.08)', borderRadius: '50%', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', bottom: 0, right: '25%', width: '320px', height: '320px', background: 'rgba(20, 136, 252, 0.06)', borderRadius: '50%', filter: 'blur(80px)' }} />
        </div>

        <div style={{ maxWidth: '896px', margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '9999px', background: 'rgba(43, 166, 255, 0.1)', color: '#2BA6FF', fontSize: '14px', fontWeight: 500, marginBottom: '24px' }}>
            <div className="i-ph:sparkle-bold" style={{ fontSize: '12px' }} />
            Pengembangan Berbasis AI
          </div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 'bold', lineHeight: 1.1, marginBottom: '24px' }}>
            Bangun Aplikasi Web{' '}
            <span style={{ background: 'linear-gradient(90deg, #53C4FF, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              dengan AI
            </span>
          </h1>

          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--bolt-elements-textSecondary)', maxWidth: '640px', margin: '0 auto 40px', lineHeight: 1.6 }}>
            Jelaskan ide Anda, dan lihat bagaimana ide tersebut menjadi aplikasi nyata. dzeck.dev adalah developer full-stack berbasis AI yang membangun, melihat pratinjau, dan mendeploy aplikasi web lengkap.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
              <a
                href="/api/login"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '12px', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', color: 'white', fontWeight: 600, fontSize: '16px', textDecoration: 'none', boxShadow: '0 8px 24px rgba(43, 166, 255, 0.3)' }}
              >
                Mulai Gratis
                <div className="i-ph:arrow-right-bold" style={{ fontSize: '14px' }} />
              </a>
              <a
                href="#how-it-works"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '12px', border: '1px solid var(--bolt-elements-borderColor)', color: 'var(--bolt-elements-textSecondary)', fontWeight: 500, textDecoration: 'none' }}
              >
                Lihat Cara Kerjanya
              </a>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '32px', fontSize: '12px', color: 'var(--bolt-elements-textTertiary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div className="i-ph:check-circle-bold" style={{ color: '#22C55E' }} />
              Gratis
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div className="i-ph:check-circle-bold" style={{ color: '#22C55E' }} />
              Tanpa kartu kredit
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div className="i-ph:check-circle-bold" style={{ color: '#22C55E' }} />
              Langsung mulai
            </span>
          </div>
        </div>
      </section>

      <section style={{ padding: '64px 16px', borderTop: '1px solid var(--bolt-elements-borderColor)' }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
          <div style={{ background: 'var(--bolt-elements-bg-depth-2)', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderBottom: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-3)' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f87171' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#FDB022' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#4ADE80' }} />
              <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--bolt-elements-textTertiary)' }}>dzeck.dev</span>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '24px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div className="i-ph:user-bold" style={{ color: '#2BA6FF' }} />
                </div>
                <div style={{ background: 'var(--bolt-elements-bg-depth-3)', borderRadius: '12px', padding: '12px 16px', fontSize: '14px' }}>
                  Buatkan saya aplikasi todo modern dengan React dan Tailwind CSS. Sertakan dark mode, animasi, dan penyimpanan lokal.
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #2BA6FF, #0D6FE8)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div className="i-ph:code-bold" style={{ color: 'white', fontSize: '12px' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ background: 'var(--bolt-elements-bg-depth-3)', borderRadius: '12px', padding: '12px 16px', fontSize: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2BA6FF', fontWeight: 500, marginBottom: '8px' }}>
                      <div className="i-ph:sparkle-bold" style={{ fontSize: '12px' }} />
                      Membuat aplikasi todo Anda...
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: 'var(--bolt-elements-textSecondary)', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="i-ph:check-bold" style={{ color: '#22C55E' }} />
                        Menyiapkan proyek React + Vite
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="i-ph:check-bold" style={{ color: '#22C55E' }} />
                        Menambahkan Tailwind CSS dengan dark mode
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="i-ph:check-bold" style={{ color: '#22C55E' }} />
                        Membuat komponen TodoList dengan animasi
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="i-ph:spinner" style={{ color: '#2BA6FF' }} />
                        Menerapkan penyimpanan localStorage...
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 'bold', marginBottom: '16px' }}>
              Semua yang Anda Butuhkan untuk{' '}
              <span style={{ background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Rilis Cepat</span>
            </h2>
            <p style={{ color: 'var(--bolt-elements-textSecondary)', fontSize: '18px', maxWidth: '640px', margin: '0 auto' }}>
              dzeck.dev menggabungkan kekuatan AI dengan lingkungan pengembangan lengkap untuk membantu Anda membangun dan meluncurkan lebih cepat dari sebelumnya.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {FEATURES.map((feature, i) => (
              <div
                key={i}
                style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-2)' }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <div className={feature.icon} style={{ color: '#2BA6FF', fontSize: '20px' }} />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>{feature.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', lineHeight: 1.6 }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" style={{ padding: '80px 16px', borderTop: '1px solid var(--bolt-elements-borderColor)' }}>
        <div style={{ maxWidth: '896px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 'bold', marginBottom: '16px' }}>
              Tiga Langkah{' '}
              <span style={{ background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Mudah</span>
            </h2>
            <p style={{ color: 'var(--bolt-elements-textSecondary)', fontSize: '18px' }}>
              Dari ide menjadi aplikasi yang berjalan dalam hitungan menit.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
            {STEPS.map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', color: 'rgba(43, 166, 255, 0.15)', marginBottom: '16px' }}>{item.step}</div>
                <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>{item.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 16px' }}>
        <div style={{ maxWidth: '768px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ padding: '56px 40px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(43, 166, 255, 0.08), rgba(20, 136, 252, 0.04))', border: '1px solid rgba(43, 166, 255, 0.15)' }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 'bold', marginBottom: '16px' }}>Siap Membangun Sesuatu yang Luar Biasa?</h2>
            <p style={{ color: 'var(--bolt-elements-textSecondary)', fontSize: '18px', marginBottom: '32px', maxWidth: '560px', margin: '0 auto 32px' }}>
              Bergabung dengan developer yang menggunakan AI untuk membangun aplikasi web lebih cepat dari sebelumnya.
            </p>
            <a
              href="/api/login"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '16px 40px', borderRadius: '12px', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', color: 'white', fontWeight: 600, fontSize: '18px', textDecoration: 'none', boxShadow: '0 8px 24px rgba(43, 166, 255, 0.3)' }}
            >
              Mulai Gratis
              <div className="i-ph:arrow-right-bold" />
            </a>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--bolt-elements-borderColor)', padding: '32px 16px' }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'linear-gradient(135deg, #2BA6FF, #0D6FE8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="i-ph:code-bold" style={{ color: 'white', fontSize: '10px' }} />
            </div>
            <span style={{ fontWeight: 600, background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>dzeck.dev</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--bolt-elements-textTertiary)' }}>
            &copy; {new Date().getFullYear()} dzeck.dev. Hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
