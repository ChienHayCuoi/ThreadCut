import { ipcMain, dialog, shell, BrowserWindow, session } from 'electron'
import { join } from 'path'
import { mkdirSync, existsSync, readdirSync, copyFileSync } from 'fs'
import { ThreadsCrawler } from '../modules/crawler/threads.crawler'
import { TtsService } from '../modules/tts/tts.service'
import { CardRendererService } from '../modules/card/card.service'
import { SettingsService } from '../modules/settings/settings.service'
import { AppUpdaterService } from '../modules/updater/updater.service'
import { PipelineOrchestratorService } from '../modules/pipeline/pipeline.service'
import { VideoRendererService } from '../modules/video/video.service'
import { FullPipelineParams, UpdateInfoState, ThreadsAuthStatus } from '../../shared/types'

const settingsService = new SettingsService()
const crawler = new ThreadsCrawler()
const tts = new TtsService()
const cardRenderer = new CardRendererService()
const updaterService = new AppUpdaterService()
const pipelineOrchestrator = new PipelineOrchestratorService(settingsService, cardRenderer, tts)

export function registerIpcHandlers(): void {
  // 0. Quản lý trạng thái xác thực Threads
  ipcMain.handle('auth:threads-status', async (): Promise<ThreadsAuthStatus> => {
    try {
      const ses = session.fromPartition('persist:threads')
      const cookies = await ses.cookies.get({})
      const threadsCookies = cookies.filter(
        (c) =>
          c.domain &&
          (c.domain.includes('threads.net') ||
            c.domain.includes('threads.com') ||
            c.domain.includes('instagram.com'))
      )
      const hasSession = threadsCookies.some((c) => c.name === 'sessionid')
      const dsUserCookie = threadsCookies.find((c) => c.name === 'ds_user_id')
      return {
        isLoggedIn: hasSession,
        userId: dsUserCookie ? dsUserCookie.value : undefined
      }
    } catch (e) {
      console.warn('[Handlers] Lỗi kiểm tra cookie Threads:', e)
      return { isLoggedIn: false }
    }
  })

  ipcMain.handle(
    'auth:threads-login',
    async (): Promise<{ success: boolean; isLoggedIn: boolean }> => {
      const focusedWindow = BrowserWindow.getFocusedWindow()
      return new Promise((resolve) => {
        let authWin: BrowserWindow | null = new BrowserWindow({
          width: 540,
          height: 750,
          title: 'Đăng nhập Threads / Instagram',
          parent: focusedWindow || undefined,
          modal: true,
          autoHideMenuBar: true,
          webPreferences: {
            partition: 'persist:threads',
            sandbox: false
          }
        })

        authWin.loadURL('https://www.threads.com/login')

        const ses = session.fromPartition('persist:threads')
        const checkLogin = async (): Promise<boolean> => {
          try {
            const cookies = await ses.cookies.get({})
            return cookies.some(
              (c) =>
                c.domain &&
                (c.domain.includes('threads.com') ||
                  c.domain.includes('threads.net') ||
                  c.domain.includes('instagram.com')) &&
                c.name === 'sessionid'
            )
          } catch {
            return false
          }
        }

        const interval = setInterval(async () => {
          const loggedIn = await checkLogin()
          if (loggedIn) {
            clearInterval(interval)
            if (authWin && !authWin.isDestroyed()) {
              authWin.close()
            }
            resolve({ success: true, isLoggedIn: true })
          }
        }, 1500)

        authWin.on('closed', async () => {
          clearInterval(interval)
          authWin = null
          const loggedIn = await checkLogin()
          resolve({ success: loggedIn, isLoggedIn: loggedIn })
        })
      })
    }
  )

  ipcMain.handle('auth:threads-logout', async (): Promise<boolean> => {
    try {
      const ses = session.fromPartition('persist:threads')
      await ses.clearStorageData()
      console.log('[Handlers] Đã xóa toàn bộ session Threads')
      return true
    } catch (e) {
      console.error('[Handlers] Lỗi đăng xuất Threads:', e)
      return false
    }
  })

  // Quản lý cấu hình Settings
  ipcMain.handle('settings:get', async () => {
    return settingsService.getSettings()
  })

  ipcMain.handle('settings:save', async (_event, newSettings) => {
    return settingsService.saveSettings(newSettings)
  })

  // 1. Cào bài viết & bình luận từ Threads
  ipcMain.handle('crawler:fetch-post', async (_event, url: string) => {
    return await crawler.crawlPost(url)
  })

  // 2. Tạo giọng đọc đơn lẻ
  ipcMain.handle('tts:generate', async (_event, { text, voice, destPath }) => {
    const currentSettings = settingsService.getSettings()
    const targetVoice = voice || currentSettings.defaultTtsVoice
    const targetPath =
      destPath || join(currentSettings.outputDir, 'temp', `speech_${Date.now()}.mp3`)
    return await tts.generateSpeech(text, targetVoice, targetPath)
  })

  // 4. Render thẻ Threads Card thành ảnh PNG
  ipcMain.handle('card:render', async (_event, { cardOptions, destPath }) => {
    const currentSettings = settingsService.getSettings()
    const targetPath = destPath || join(currentSettings.outputDir, 'temp', `card_${Date.now()}.png`)
    return await cardRenderer.renderThreadsCard(cardOptions, targetPath)
  })

  // 5. Chạy toàn bộ Pipeline sản xuất Video tự động
  ipcMain.handle('pipeline:run-full', async (event, params: FullPipelineParams) => {
    return await pipelineOrchestrator.runFullPipeline(params, (prog) => {
      event.sender.send('pipeline:progress', prog)
    })
  })

  // Trích xuất 1 khung hình (frame) từ video làm ảnh mở đầu / nền mờ
  ipcMain.handle(
    'video:extract-frame',
    async (_event, { videoPath, timeSec }: { videoPath: string; timeSec: number }) => {
      const currentSettings = settingsService.getSettings()
      const tempDir = join(currentSettings.outputDir, 'temp')
      if (!existsSync(tempDir)) {
        mkdirSync(tempDir, { recursive: true })
      }
      const outputPath = join(tempDir, `intro_frame_${Date.now()}.png`)
      const renderer = new VideoRendererService(currentSettings.customFfmpegPath)
      return await renderer.extractVideoFrame(videoPath, timeSec, outputPath)
    }
  )

  // Chọn thư mục lưu video
  ipcMain.handle('dialog:select-directory', async () => {
    const focusedWindow = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(
      focusedWindow || (undefined as unknown as BrowserWindow),
      {
        properties: ['openDirectory', 'createDirectory']
      }
    )
    return result.filePaths[0] || null
  })

  // Chọn video nền background
  ipcMain.handle('dialog:select-video', async () => {
    const focusedWindow = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(
      focusedWindow || (undefined as unknown as BrowserWindow),
      {
        properties: ['openFile'],
        filters: [{ name: 'Video Files', extensions: ['mp4', 'mov', 'webm', 'mkv'] }]
      }
    )
    return result.filePaths[0] || null
  })

  // Chọn file FFmpeg executable thủ công
  ipcMain.handle('dialog:select-ffmpeg', async () => {
    const focusedWindow = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(
      focusedWindow || (undefined as unknown as BrowserWindow),
      {
        properties: ['openFile'],
        filters: [
          { name: 'FFmpeg Executable', extensions: ['exe', '*'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      }
    )
    return result.filePaths[0] || null
  })

  // Mở thư mục hoặc video ngoài OS
  ipcMain.handle('shell:open-path', async (_event, targetPath: string) => {
    if (existsSync(targetPath)) {
      shell.showItemInFolder(targetPath)
      return true
    }
    return false
  })

  // Danh sách các video preset có sẵn
  ipcMain.handle('template:list-presets', async () => {
    const currentSettings = settingsService.getSettings()
    const templatesDir = currentSettings.backgroundTemplateDir
    if (!existsSync(templatesDir)) {
      mkdirSync(templatesDir, { recursive: true })
    }

    // Tự động sao chép các video loop mặc định sang nếu cần
    const resourcesTemplateDir = join(__dirname, '../../resources/templates')
    if (existsSync(resourcesTemplateDir)) {
      try {
        const files = readdirSync(resourcesTemplateDir)
        for (const file of files) {
          const dest = join(templatesDir, file)
          if (!existsSync(dest)) {
            copyFileSync(join(resourcesTemplateDir, file), dest)
          }
        }
      } catch (e) {
        console.warn('[Handlers] Không thể copy template mặc định:', e)
      }
    }

    const presets: Array<{ id: string; name: string; path: string }> = []
    try {
      const files = readdirSync(templatesDir)
      for (const f of files) {
        if (/\.(mp4|mov|webm|mkv)$/i.test(f)) {
          let label = f.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
          if (f.includes('nebula')) label = '🌌 ' + label
          else if (f.includes('cyber') || f.includes('neon')) label = '🔮 ' + label
          else if (f.includes('aurora') || f.includes('emerald')) label = '🌿 ' + label
          else if (f.includes('minecraft')) label = '🎮 ' + label
          else if (f.includes('subway')) label = '🏃 ' + label
          else label = '🎬 ' + label

          presets.push({
            id: f,
            name: label,
            path: join(templatesDir, f)
          })
        }
      }
    } catch (e) {
      console.warn('[Handlers] Lỗi đọc danh sách template:', e)
    }

    return presets
  })

  // Mở thư mục templates để user có thể kéo thả video gameplay vào
  ipcMain.handle('shell:open-templates-folder', async () => {
    const currentSettings = settingsService.getSettings()
    const dir = currentSettings.backgroundTemplateDir
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true })
    }
    shell.openPath(dir)
    return true
  })

  // 6. Quản lý Auto-Update tự động trong ứng dụng
  ipcMain.handle('updater:check', async (): Promise<UpdateInfoState> => {
    return await updaterService.checkForUpdates()
  })

  ipcMain.handle('updater:download', async (): Promise<void> => {
    await updaterService.downloadUpdate()
  })

  ipcMain.handle('updater:install', async (): Promise<void> => {
    updaterService.quitAndInstall()
  })

  ipcMain.handle('updater:get-state', async (): Promise<UpdateInfoState> => {
    return updaterService.getState()
  })

  // Mở liên kết ngoài trình duyệt hệ thống (nếu cần)
  ipcMain.handle('app:open-external', async (_event, targetUrl: string) => {
    if (targetUrl && (targetUrl.startsWith('http://') || targetUrl.startsWith('https://'))) {
      await shell.openExternal(targetUrl)
      return true
    }
    return false
  })
}
