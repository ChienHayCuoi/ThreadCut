import {
  AppSettings,
  ThreadsAuthStatus,
  UpdateInfoState,
  WatermarkConfig,
  WatermarkPosition
} from '../../../shared/types'

interface SettingsModalProps {
  open: boolean
  settings: AppSettings
  settingsSavedMsg: string
  threadsAuth: ThreadsAuthStatus
  updateState: UpdateInfoState | null
  checkingUpdate: boolean
  updateCheckMsg: string
  onClose: () => void
  onChangeSettings: (next: AppSettings) => void
  onSelectOutputDir: () => void
  onSelectCustomFfmpeg: () => void
  onThreadsLogin: () => void
  onThreadsLogout: () => void
  onManualCheckUpdate: () => void
  onDownloadUpdate: () => void
  onInstallUpdate: () => void
  onSave: () => void
}

export function SettingsModal({
  open,
  settings,
  settingsSavedMsg,
  threadsAuth,
  updateState,
  checkingUpdate,
  updateCheckMsg,
  onClose,
  onChangeSettings,
  onSelectOutputDir,
  onSelectCustomFfmpeg,
  onThreadsLogin,
  onThreadsLogout,
  onManualCheckUpdate,
  onDownloadUpdate,
  onInstallUpdate,
  onSave
}: SettingsModalProps): React.JSX.Element | null {
  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        backdropFilter: 'blur(4px)'
      }}
    >
      <div
        style={{
          width: '540px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#111827',
          borderRadius: '16px',
          border: '1px solid #374151',
          padding: '24px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.8)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}
        >
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>⚙️ Cài đặt hệ thống</h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#9ca3af',
              fontSize: '20px',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#e2e8f0',
                marginBottom: '6px'
              }}
            >
              Thư mục xuất video (Output Directory):
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={settings.outputDir}
                onChange={(e) => onChangeSettings({ ...settings, outputDir: e.target.value })}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #374151',
                  background: '#030712',
                  color: '#fff',
                  fontSize: '13px'
                }}
              />
              <button
                onClick={onSelectOutputDir}
                style={{
                  background: '#1f2937',
                  color: '#fff',
                  border: '1px solid #374151',
                  padding: '0 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                Chọn
              </button>
            </div>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#e2e8f0',
                marginBottom: '6px'
              }}
            >
              Đường dẫn FFmpeg (Tự động nhận diện nếu để trống):
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Mặc định tự động nhận diện từ hệ thống (ffmpeg.exe)..."
                value={settings.customFfmpegPath || ''}
                onChange={(e) =>
                  onChangeSettings({ ...settings, customFfmpegPath: e.target.value })
                }
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #374151',
                  background: '#030712',
                  color: settings.customFfmpegPath ? '#38bdf8' : '#9ca3af',
                  fontSize: '13px'
                }}
              />
              <button
                onClick={onSelectCustomFfmpeg}
                style={{
                  background: '#1f2937',
                  color: '#fff',
                  border: '1px solid #374151',
                  padding: '0 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  whiteSpace: 'nowrap'
                }}
              >
                Chọn file
              </button>
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
              Nếu máy Windows chưa cài FFmpeg, bạn có thể tải file ffmpeg.exe về và chọn vào ô này.
            </div>
          </div>

          {/* Phần cấu hình Watermark kênh */}
          {(() => {
            const watermark: WatermarkConfig = settings.watermark || {
              enabled: false,
              text: '',
              position: 'top-left',
              opacity: 0.45
            }
            const updateWatermark = (patch: Partial<WatermarkConfig>): void => {
              onChangeSettings({
                ...settings,
                watermark: { ...watermark, ...patch }
              })
            }
            return (
              <div
                style={{
                  borderTop: '1px solid #1f2937',
                  paddingTop: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>
                      Watermark kênh (Shorts / TikTok / Reels):
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      Chèn chữ mờ tự động ở vùng an toàn phía trên video (tránh bị nút Shorts che).
                    </div>
                  </div>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: watermark.enabled ? '#4ade80' : '#9ca3af',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={watermark.enabled}
                      onChange={(e) => updateWatermark({ enabled: e.target.checked })}
                      style={{ cursor: 'pointer' }}
                    />
                    {watermark.enabled ? 'Đang bật' : 'Tắt'}
                  </label>
                </div>

                {watermark.enabled && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Ví dụ: @thread_city2k3"
                      value={watermark.text}
                      onChange={(e) => updateWatermark({ text: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '9px 10px',
                        borderRadius: '8px',
                        border: '1px solid #374151',
                        background: '#030712',
                        color: '#fff',
                        fontSize: '13px'
                      }}
                    />
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                          Vị trí:
                        </div>
                        <select
                          value={watermark.position}
                          onChange={(e) =>
                            updateWatermark({ position: e.target.value as WatermarkPosition })
                          }
                          style={{
                            width: '100%',
                            padding: '8px',
                            borderRadius: '8px',
                            border: '1px solid #374151',
                            background: '#030712',
                            color: '#fff',
                            fontSize: '12px'
                          }}
                        >
                          <option value="top-left">Góc trên trái</option>
                          <option value="top-center">Giữa phía trên</option>
                          <option value="top-right">Góc trên phải</option>
                        </select>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '11px',
                            color: '#94a3b8',
                            marginBottom: '4px'
                          }}
                        >
                          <span>Độ mờ:</span>
                          <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
                            {Math.round(watermark.opacity * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={watermark.opacity}
                          onChange={(e) => updateWatermark({ opacity: parseFloat(e.target.value) })}
                          style={{ width: '100%', cursor: 'pointer' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })()}

          {/* Phần quản lý tài khoản Threads */}
          <div
            style={{
              borderTop: '1px solid #1f2937',
              paddingTop: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>
                  Tài khoản Threads:
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: threadsAuth.isLoggedIn ? '#4ade80' : '#9ca3af',
                    marginTop: '2px'
                  }}
                >
                  {threadsAuth.isLoggedIn
                    ? `● Đã kết nối phiên đăng nhập ${threadsAuth.userId ? `(User ID: ${threadsAuth.userId})` : ''}`
                    : '○ Chưa đăng nhập (Không cào được bài viết 18+ / giới hạn độ tuổi)'}
                </div>
              </div>
              {threadsAuth.isLoggedIn ? (
                <button
                  type="button"
                  onClick={onThreadsLogout}
                  style={{
                    background: '#7f1d1d',
                    color: '#fca5a5',
                    border: '1px solid #991b1b',
                    padding: '6px 14px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Đăng xuất
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onThreadsLogin}
                  style={{
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    padding: '6px 14px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Đăng nhập Threads
                </button>
              )}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              Đăng nhập tài khoản giúp ThreadCut vượt qua kiểm tra giới hạn tuổi (18+) và các bài
              viết yêu cầu đăng nhập từ Meta.
            </div>
          </div>

          {/* Phần kiểm tra phiên bản cập nhật tự động */}
          <div
            style={{
              borderTop: '1px solid #1f2937',
              paddingTop: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>
                  Phiên bản ứng dụng: v{updateState?.currentVersion || '1.0.0'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  Cập nhật ứng dụng tự động trực tiếp trong app
                </div>
              </div>
              <button
                type="button"
                onClick={onManualCheckUpdate}
                disabled={checkingUpdate || updateState?.status === 'downloading'}
                style={{
                  background: '#1f2937',
                  color: '#38bdf8',
                  border: '1px solid #38bdf8',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  cursor:
                    checkingUpdate || updateState?.status === 'downloading'
                      ? 'not-allowed'
                      : 'pointer',
                  fontWeight: 600,
                  fontSize: '12px'
                }}
              >
                {checkingUpdate
                  ? 'Đang kiểm tra...'
                  : updateState?.status === 'downloading'
                    ? 'Đang tải...'
                    : '🔄 Kiểm tra cập nhật'}
              </button>
            </div>

            {updateCheckMsg && (
              <div
                style={{
                  fontSize: '12px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background:
                    updateState?.status === 'available'
                      ? '#1e3a8a'
                      : updateState?.status === 'error'
                        ? '#7f1d1d'
                        : '#064e3b',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <span>{updateCheckMsg}</span>
                {updateState?.status === 'available' && (
                  <button
                    type="button"
                    onClick={onDownloadUpdate}
                    style={{
                      background: '#fff',
                      color: '#1d4ed8',
                      border: 'none',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      fontWeight: 700,
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    Cập nhật ngay
                  </button>
                )}
              </div>
            )}

            {updateState?.status === 'downloading' && (
              <div
                style={{
                  padding: '10px 12px',
                  background: '#1e293b',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    color: '#93c5fd'
                  }}
                >
                  <span>Đang tải bản cập nhật v{updateState.latestVersion}...</span>
                  <span style={{ fontWeight: 700 }}>{updateState.progress?.percent || 0}%</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '6px',
                    background: '#0f172a',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${updateState.progress?.percent || 0}%`,
                      background: '#38bdf8',
                      transition: 'width 0.2s ease'
                    }}
                  />
                </div>
              </div>
            )}

            {updateState?.status === 'downloaded' && (
              <div
                style={{
                  padding: '10px 12px',
                  background: '#064e3b',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <span style={{ fontSize: '12px', color: '#fff', fontWeight: 600 }}>
                  🎉 Bản cập nhật v{updateState.latestVersion} đã sẵn sàng!
                </span>
                <button
                  type="button"
                  onClick={onInstallUpdate}
                  style={{
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 14px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Khởi động lại ngay 🔄
                </button>
              </div>
            )}
          </div>

          {settingsSavedMsg && (
            <div
              style={{
                color: '#4ade80',
                fontSize: '13px',
                textAlign: 'center',
                fontWeight: 600
              }}
            >
              {settingsSavedMsg}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '10px'
            }}
          >
            <button
              onClick={onClose}
              style={{
                background: '#1f2937',
                color: '#9ca3af',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px'
              }}
            >
              Đóng
            </button>
            <button
              onClick={onSave}
              style={{
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '13px'
              }}
            >
              Lưu cấu hình
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
