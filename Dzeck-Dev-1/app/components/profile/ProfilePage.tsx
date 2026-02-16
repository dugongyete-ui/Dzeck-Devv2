import { useState } from 'react';

interface ProfileUser {
  id: number;
  username: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface ProfilePageProps {
  user: ProfileUser;
}

export function ProfilePage({ user }: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'settings'>('overview');

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const displayName = user.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user.username;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bolt-elements-bg-depth-1)', color: 'var(--bolt-elements-textPrimary)' }}>
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, backdropFilter: 'blur(16px)', background: 'color-mix(in srgb, var(--bolt-elements-bg-depth-1) 92%, transparent)', borderBottom: '1px solid var(--bolt-elements-borderColor)' }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '56px' }}>
            <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, #2BA6FF, #0D6FE8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="i-ph:code-bold" style={{ color: 'white', fontSize: '12px' }} />
              </div>
              <span style={{ fontSize: '18px', fontWeight: 'bold', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                dzeck.dev
              </span>
            </a>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <a
                href="/"
                style={{ fontSize: '14px', padding: '8px 16px', borderRadius: '10px', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', color: 'white', fontWeight: 500, textDecoration: 'none' }}
              >
                Mulai Ngoding
              </a>
              <a
                href="/api/logout"
                style={{ fontSize: '13px', padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--bolt-elements-borderColor)', color: 'var(--bolt-elements-textSecondary)', textDecoration: 'none' }}
              >
                Keluar
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: '1024px', margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          {user.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.username}
              style={{ width: '96px', height: '96px', borderRadius: '50%', border: '3px solid rgba(43, 166, 255, 0.3)', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '96px', height: '96px', borderRadius: '50%', background: 'linear-gradient(135deg, #2BA6FF, #0D6FE8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: 'bold', color: 'white' }}>
              {(user.firstName || user.username || '?')[0].toUpperCase()}
            </div>
          )}
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>{displayName}</h1>
            <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)' }}>@{user.username}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '32px', borderBottom: '1px solid var(--bolt-elements-borderColor)', paddingBottom: '0' }}>
          {(['overview', 'projects', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: activeTab === tab ? 600 : 400,
                color: activeTab === tab ? '#2BA6FF' : 'var(--bolt-elements-textSecondary)',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid #2BA6FF' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {tab === 'overview' ? 'Ringkasan' : tab === 'projects' ? 'Proyek' : 'Pengaturan'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="i-ph:user-bold" style={{ color: '#2BA6FF', fontSize: '18px' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Informasi Akun</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <InfoRow label="Username" value={`@${user.username}`} />
                <InfoRow label="Nama" value={displayName} />
                <InfoRow label="Email" value={user.email || 'Tidak diatur'} />
                <InfoRow label="Bergabung" value={formatDate(user.createdAt)} />
                <InfoRow label="Terakhir diperbarui" value={formatDate(user.updatedAt)} />
              </div>
            </div>

            <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="i-ph:chart-bar-bold" style={{ color: '#2BA6FF', fontSize: '18px' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Statistik</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <StatCard icon="i-ph:chat-circle-bold" label="Chat" value="0" />
                <StatCard icon="i-ph:code-bold" label="Proyek" value="0" />
                <StatCard icon="i-ph:clock-bold" label="Hari Aktif" value={getDaysActive(user.createdAt)} />
                <StatCard icon="i-ph:star-bold" label="Level" value="Pemula" />
              </div>
            </div>

            <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-2)', gridColumn: '1 / -1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="i-ph:rocket-launch-bold" style={{ color: '#2BA6FF', fontSize: '18px' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Mulai Cepat</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <QuickAction href="/" icon="i-ph:plus-bold" title="Proyek Baru" desc="Mulai chat baru dengan AI" />
                <QuickAction href="/" icon="i-ph:book-open-bold" title="Template" desc="Gunakan template siap pakai" />
                <QuickAction href="/" icon="i-ph:question-bold" title="Bantuan" desc="Pelajari cara menggunakan" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <div className="i-ph:folder-dashed-bold" style={{ color: '#2BA6FF', fontSize: '28px' }} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Belum Ada Proyek</h3>
            <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px' }}>
              Proyek yang Anda buat dengan AI akan muncul di sini. Mulai dengan menjelaskan apa yang ingin Anda bangun.
            </p>
            <a
              href="/"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 28px', borderRadius: '12px', background: 'linear-gradient(90deg, #2BA6FF, #1488FC)', color: 'white', fontWeight: 500, fontSize: '14px', textDecoration: 'none' }}
            >
              <div className="i-ph:plus-bold" style={{ fontSize: '14px' }} />
              Buat Proyek Pertama
            </a>
          </div>
        )}

        {activeTab === 'settings' && (
          <div style={{ maxWidth: '560px', margin: '0 auto' }}>
            <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--bolt-elements-borderColor)', background: 'var(--bolt-elements-bg-depth-2)', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Akun</h3>
              <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', lineHeight: 1.6 }}>
                Akun Anda dikelola melalui Replit. Untuk mengubah informasi profil seperti nama, email, atau foto profil, silakan perbarui di akun Replit Anda.
              </p>
            </div>
            <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'var(--bolt-elements-bg-depth-2)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', color: '#EF4444' }}>Zona Bahaya</h3>
              <p style={{ fontSize: '14px', color: 'var(--bolt-elements-textSecondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                Menghapus akun akan menghapus semua data Anda termasuk riwayat chat dan proyek. Tindakan ini tidak dapat dibatalkan.
              </p>
              <button
                style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}
                onClick={() => alert('Fitur ini belum tersedia.')}
              >
                Hapus Akun
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '13px', color: 'var(--bolt-elements-textSecondary)' }}>{label}</span>
      <span style={{ fontSize: '13px', fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--bolt-elements-bg-depth-3)', textAlign: 'center' }}>
      <div className={icon} style={{ color: '#2BA6FF', fontSize: '20px', margin: '0 auto 6px' }} />
      <div style={{ fontSize: '20px', fontWeight: 700, marginBottom: '2px' }}>{value}</div>
      <div style={{ fontSize: '11px', color: 'var(--bolt-elements-textSecondary)' }}>{label}</div>
    </div>
  );
}

function QuickAction({ href, icon, title, desc }: { href: string; icon: string; title: string; desc: string }) {
  return (
    <a
      href={href}
      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '12px', border: '1px solid var(--bolt-elements-borderColor)', textDecoration: 'none', color: 'inherit', transition: 'all 0.2s' }}
    >
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(43, 166, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <div className={icon} style={{ color: '#2BA6FF', fontSize: '16px' }} />
      </div>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 500 }}>{title}</div>
        <div style={{ fontSize: '12px', color: 'var(--bolt-elements-textSecondary)' }}>{desc}</div>
      </div>
    </a>
  );
}

function getDaysActive(createdAt: string | null): string {
  if (!createdAt) return '0';
  const created = new Date(createdAt);
  const now = new Date();
  const diff = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  return diff < 1 ? '1' : String(diff);
}
