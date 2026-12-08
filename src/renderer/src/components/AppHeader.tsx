import { ThreadsAuthStatus } from '../../../shared/types'

interface AppHeaderProps {
  threadsAuth: ThreadsAuthStatus
  onThreadsLogin: () => void
  onOpenSettings: () => void
}

export function AppHeader({
  threadsAuth,
  onThreadsLogin,
  onOpenSettings
}: AppHeaderProps): React.JSX.Element {
  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #1e293b',
        paddingBottom: '14px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px'
          }}
        >
          🎬
        </div>
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: '20px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ThreadCut
          </h1>
          <p style={{ margin: '2px 0 0 0', color: '#94a3b8', fontSize: '13px' }}>
            Tự động hóa sản xuất Video 9:16 (Shorts/TikTok/Reels) từ Threads
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={onThreadsLogin}
          title={
            threadsAuth.isLoggedIn
              ? 'Tài khoản Threads đã kết nối (Bấm để đăng nhập lại)'
              : 'Đăng nhập tài khoản Threads để cào được các bài viết 18+ / giới hạn độ tuổi'
          }
          style={{
            background: threadsAuth.isLoggedIn ? 'rgba(34, 197, 94, 0.15)' : '#1e293b',
            color: threadsAuth.isLoggedIn ? '#4ade80' : '#94a3b8',
            border: `1px solid ${threadsAuth.isLoggedIn ? 'rgba(34, 197, 94, 0.4)' : '#334155'}`,
            padding: '8px 14px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>{threadsAuth.isLoggedIn ? '🟢' : '⚪'}</span>
          {threadsAuth.isLoggedIn ? 'Threads đã kết nối' : 'Đăng nhập Threads'}
        </button>

        <button
          onClick={onOpenSettings}
          style={{
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          ⚙️ Cài đặt
        </button>
      </div>
    </header>
  )
}
