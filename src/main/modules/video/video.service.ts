import { join, dirname } from 'path'
import { existsSync, writeFileSync, mkdirSync, statSync } from 'fs'
import { spawn } from 'child_process'
import {
  VideoTemplateConfig,
  VideoJobProgress,
  TtsSegment,
  WatermarkConfig,
  IntroImageFit
} from '../../../shared/types'

export class VideoRendererService {
  private ffmpegPath: string

  constructor(customPath?: string) {
    this.ffmpegPath = this.resolveFfmpegBinary(customPath)
    console.log(`[VideoRenderer] Khởi tạo với FFmpeg binary: ${this.ffmpegPath}`)
  }

  private isValidExecutable(filePath?: string): boolean {
    if (!filePath) return false
    try {
      if (!existsSync(filePath)) return false
      const stat = statSync(filePath)
      // File nhị phân hợp lệ phải có dung lượng tối thiểu (> 1MB), tránh trường hợp file rỗng 0 byte
      return stat.isFile() && stat.size > 1024 * 1024
    } catch {
      return false
    }
  }

  private resolveFfmpegBinary(customPath?: string): string {
    const isWin = process.platform === 'win32'
    const exeName = isWin ? 'ffmpeg.exe' : 'ffmpeg'

    if (customPath && this.isValidExecutable(customPath)) {
      return customPath
    }

    // Trong ứng dụng đóng gói, binary được unpack ra process.resourcesPath
    const resourcesDir = process.resourcesPath || ''
    const unpackedBin = join(resourcesDir, 'app.asar.unpacked', 'resources', 'bin', exeName)
    const directBin = join(resourcesDir, 'resources', 'bin', exeName)
    const devBin = join(process.cwd(), 'resources', 'bin', exeName)

    if (this.isValidExecutable(unpackedBin)) return unpackedBin
    if (this.isValidExecutable(directBin)) return directBin
    if (this.isValidExecutable(devBin)) return devBin

    // Các đường dẫn phổ biến trên Windows
    if (isWin) {
      const winFallbacks = [
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
        join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe'),
        join(process.env.USERPROFILE || '', 'scoop', 'shims', 'ffmpeg.exe'),
        join(process.env.ProgramData || '', 'chocolatey', 'bin', 'ffmpeg.exe')
      ]
      for (const p of winFallbacks) {
        if (this.isValidExecutable(p)) return p
      }
    }

    // Mặc định gọi lệnh hệ thống trong PATH
    return isWin ? 'ffmpeg.exe' : 'ffmpeg'
  }

  private resolveFfprobeBinary(): string {
    const isWin = process.platform === 'win32'
    const exeName = isWin ? 'ffprobe.exe' : 'ffprobe'

    // Ưu tiên tìm ffprobe cùng thư mục với ffmpeg đã tìm thấy
    if (this.ffmpegPath && this.ffmpegPath !== 'ffmpeg' && this.ffmpegPath !== 'ffmpeg.exe') {
      const siblingFfprobe = join(dirname(this.ffmpegPath), exeName)
      if (this.isValidExecutable(siblingFfprobe)) {
        return siblingFfprobe
      }
    }

    const resourcesDir = process.resourcesPath || ''
    const unpackedBin = join(resourcesDir, 'app.asar.unpacked', 'resources', 'bin', exeName)
    const directBin = join(resourcesDir, 'resources', 'bin', exeName)
    const devBin = join(process.cwd(), 'resources', 'bin', exeName)

    if (this.isValidExecutable(unpackedBin)) return unpackedBin
    if (this.isValidExecutable(directBin)) return directBin
    if (this.isValidExecutable(devBin)) return devBin

    if (isWin) {
      const winFallbacks = [
        'C:\\ffmpeg\\bin\\ffprobe.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffprobe.exe',
        join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffprobe.exe'),
        join(process.env.USERPROFILE || '', 'scoop', 'shims', 'ffprobe.exe'),
        join(process.env.ProgramData || '', 'chocolatey', 'bin', 'ffprobe.exe')
      ]
      for (const p of winFallbacks) {
        if (this.isValidExecutable(p)) return p
      }
    }

    return isWin ? 'ffprobe.exe' : 'ffprobe'
  }

  async getAudioDuration(audioPath: string): Promise<number> {
    return new Promise((resolve) => {
      if (!existsSync(audioPath)) {
        return resolve(3.0)
      }
      const ffprobePath = this.resolveFfprobeBinary()
      const proc = spawn(ffprobePath, [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        audioPath
      ])
      let stdout = ''
      proc.stdout.on('data', (d) => (stdout += d.toString()))
      proc.on('close', () => {
        const val = parseFloat(stdout.trim())
        resolve(isNaN(val) || val <= 0 ? 3.0 : val)
      })
      proc.on('error', () => resolve(3.0))
    })
  }

  /**
   * Trích xuất 1 frame PNG từ video tại thời điểm timeSec (giây)
   */
  async extractVideoFrame(videoPath: string, timeSec: number, outputPath: string): Promise<string> {
    if (!existsSync(videoPath)) {
      throw new Error('Không tìm thấy file video để chụp ảnh frame.')
    }
    const safeTime = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0
    return new Promise((resolve, reject) => {
      const proc = spawn(this.ffmpegPath, [
        '-ss',
        safeTime.toFixed(3),
        '-i',
        videoPath,
        '-frames:v',
        '1',
        '-q:v',
        '2',
        '-y',
        outputPath
      ])
      let stderr = ''
      proc.stderr.on('data', (d) => (stderr += d.toString()))
      proc.on('close', (code) => {
        if (code === 0 && existsSync(outputPath)) {
          resolve(outputPath)
        } else {
          reject(new Error(`Không thể chụp frame từ video (mã: ${code}): ${stderr.slice(-200)}`))
        }
      })
      proc.on('error', (err) => reject(err))
    })
  }

  /**
   * Tạo sẵn 2 ảnh nền tĩnh 1080x1920 (rõ nét & làm mờ + tối nhẹ) để ghép video nhanh
   */
  private async prepareIntroBackgroundImages(
    sourceImagePath: string,
    outputDir: string,
    fit: IntroImageFit = 'cover',
    scale = 1
  ): Promise<{ sharpPath: string; blurPath: string }> {
    const stamp = Date.now()
    const sharpPath = join(outputDir, `intro_bg_sharp_${stamp}.png`)
    const blurPath = join(outputDir, `intro_bg_blur_${stamp}.png`)

    const runFfmpeg = (args: string[], label: string): Promise<void> =>
      new Promise((resolve, reject) => {
        const proc = spawn(this.ffmpegPath, args)
        let stderr = ''
        proc.stderr.on('data', (d) => (stderr += d.toString()))
        proc.on('close', (code) => {
          if (code === 0) resolve()
          else reject(new Error(`Lỗi tạo ảnh nền ${label} (mã: ${code}): ${stderr.slice(-200)}`))
        })
        proc.on('error', (err) => reject(err))
      })

    // Luôn tạo nền mờ phủ kín 1080x1920 trước để làm nền cho toàn video và phần viền (nếu chọn contain/thu nhỏ)
    await runFfmpeg(
      [
        '-i',
        sourceImagePath,
        '-vf',
        'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=34,eq=brightness=-0.25:saturation=1.15,setsar=1',
        '-frames:v',
        '1',
        '-y',
        blurPath
      ],
      'làm mờ'
    )

    const safeScale = Number.isFinite(scale) ? Math.min(2.5, Math.max(0.4, scale)) : 1
    const targetW = Math.max(2, Math.round((1080 * safeScale) / 2) * 2)
    const targetH = Math.max(2, Math.round((1920 * safeScale) / 2) * 2)
    const fgFilter =
      fit === 'contain'
        ? `[1:v]scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,setsar=1[fg]`
        : `[1:v]scale=${targetW}:${targetH}:force_original_aspect_ratio=increase,crop=${targetW}:${targetH},setsar=1[fg]`

    await runFfmpeg(
      [
        '-i',
        blurPath,
        '-i',
        sourceImagePath,
        '-filter_complex',
        `${fgFilter};[0:v][fg]overlay=(W-w)/2:(H-h)/2:format=auto[out]`,
        '-map',
        '[out]',
        '-frames:v',
        '1',
        '-y',
        sharpPath
      ],
      'rõ nét'
    )

    return { sharpPath, blurPath }
  }

  /**
   * Ghép video 9:16:
   * Background template + chuỗi giọng đọc TTS + Card bài viết/comment + phụ đề nhảy chữ Karaoke
   */
  async renderFullVideo(
    segments: TtsSegment[],
    template: VideoTemplateConfig,
    outputFilePath: string,
    onProgress?: (progress: VideoJobProgress) => void,
    customPostVideoDurationSec?: number,
    customPostVideoStartSec?: number,
    watermark?: WatermarkConfig,
    introImagePath?: string,
    introImageFit?: IntroImageFit,
    introImageScale?: number
  ): Promise<string> {
    const outputDir = join(outputFilePath, '..')
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true })
    }

    onProgress?.({
      step: 'rendering_video',
      percent: 5,
      message: 'Chuẩn bị tài nguyên và kịch bản dựng video...'
    })

    // Kiểm tra xem bài viết gốc có video đính kèm hay không
    const postSegment = segments[0]
    const hasPostVideo = Boolean(
      postSegment?.mediaVideoPath && existsSync(postSegment.mediaVideoPath)
    )

    const requestedPostVideoDuration =
      typeof customPostVideoDurationSec === 'number' && Number.isFinite(customPostVideoDurationSec)
        ? Math.max(0, customPostVideoDurationSec)
        : 4
    const postVideoStartSec =
      typeof customPostVideoStartSec === 'number' && Number.isFinite(customPostVideoStartSec)
        ? Math.max(0, customPostVideoStartSec)
        : 0
    const postVideoPlayDuration = hasPostVideo ? requestedPostVideoDuration : 0
    let postVideoAudioPath: string | null = null

    if (hasPostVideo && postVideoPlayDuration > 0) {
      postVideoAudioPath = join(outputDir, `post_vid_audio_${Date.now()}.mp3`)
      await this.prepareVideoAudioClip(
        postSegment.mediaVideoPath!,
        postVideoPlayDuration,
        postVideoAudioPath,
        postVideoStartSec
      )
    }

    // 1. Tạo file danh sách nối audio (concat list) và hợp nhất toàn bộ giọng đọc + âm thanh video bài viết / meme
    const audioFilesToConcat: string[] = []
    const memeClipsBySegmentIdx = new Map<number, { audioPath: string; durationSec: number }>()

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i]
      audioFilesToConcat.push(seg.audioPath)
      // Chèn âm thanh gốc của video ngay sau giọng đọc của bài viết gốc
      if (i === 0 && postVideoAudioPath && existsSync(postVideoAudioPath)) {
        audioFilesToConcat.push(postVideoAudioPath)
      }
      // Chèn âm thanh video meme ngay sau giọng đọc bình luận nếu có
      if (i > 0 && seg.memeVideoPath && existsSync(seg.memeVideoPath)) {
        const customDur =
          typeof seg.memeDurationSec === 'number' &&
          Number.isFinite(seg.memeDurationSec) &&
          seg.memeDurationSec > 0
            ? seg.memeDurationSec
            : await this.getAudioDuration(seg.memeVideoPath)
        const memeAudioPath = join(outputDir, `meme_audio_${i}_${Date.now()}.mp3`)
        await this.prepareVideoAudioClip(seg.memeVideoPath, customDur, memeAudioPath)
        memeClipsBySegmentIdx.set(i, { audioPath: memeAudioPath, durationSec: customDur })
        audioFilesToConcat.push(memeAudioPath)
      }
    }

    const concatListPath = join(outputDir, `audio_list_${Date.now()}.txt`)
    const concatContent = audioFilesToConcat
      .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
      .join('\n')
    writeFileSync(concatListPath, concatContent, 'utf-8')

    const masterAudioPath = join(outputDir, `master_audio_${Date.now()}.mp3`)
    await this.concatAudioFiles(concatListPath, masterAudioPath)

    // Lấy thời lượng chuẩn từng mili-giây của master audio bằng ffprobe
    const masterAudioDuration = await this.getAudioDuration(masterAudioPath)

    // Nếu có ảnh mở đầu (intro): hiển thị rõ nét full 9:16 trong 1.5s,
    // sau đó chuyển mượt sang nền mờ + tối nhẹ trong 0.5s khi card & giọng đọc bắt đầu
    const hasIntroBg = Boolean(introImagePath && existsSync(introImagePath))
    const introHoldSec = hasIntroBg ? 1.5 : 0
    const introFadeSec = 0.5
    let introBgAssets: { sharpPath: string; blurPath: string } | null = null
    if (hasIntroBg) {
      introBgAssets = await this.prepareIntroBackgroundImages(
        introImagePath!,
        outputDir,
        introImageFit || 'cover',
        introImageScale ?? 1
      )
    }

    // 2. Tính toán chính xác thời gian bắt đầu và kết thúc của từng phân đoạn
    let currentTimeline = introHoldSec
    let postTtsDuration = 0
    const segmentTimings: Array<{
      segment: TtsSegment
      startSec: number
      endSec: number
      ttsEndSec?: number
      meme?: { videoPath: string; startSec: number; endSec: number }
    }> = []

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i]
      const realDur = await this.getAudioDuration(seg.audioPath)
      const startSec = currentTimeline

      if (i === 0) {
        postTtsDuration = realDur
        // Thẻ bài viết và khung video hiển thị suốt thời gian đọc + thời lượng chạy video bài viết
        const endSec = currentTimeline + realDur + postVideoPlayDuration
        segmentTimings.push({
          segment: { ...seg, durationSec: realDur },
          startSec,
          endSec,
          ttsEndSec: currentTimeline + realDur
        })
        currentTimeline = endSec
      } else {
        const ttsEndSec = currentTimeline + realDur
        const memeClip = memeClipsBySegmentIdx.get(i)
        const meme =
          memeClip && seg.memeVideoPath
            ? {
                videoPath: seg.memeVideoPath,
                startSec: ttsEndSec,
                endSec: ttsEndSec + memeClip.durationSec
              }
            : undefined
        const endSec = meme ? meme.endSec : ttsEndSec
        segmentTimings.push({
          segment: { ...seg, durationSec: realDur },
          startSec,
          endSec,
          ttsEndSec,
          meme
        })
        currentTimeline = endSec
      }
    }

    // Thời lượng video = thời lượng audio thực tế + thời lượng intro + 0.8s đệm tự nhiên cuối video để câu cuối đọc xong trọn vẹn
    const totalDuration = Math.max(currentTimeline, masterAudioDuration + introHoldSec) + 0.8

    console.log(
      `[VideoRenderer] Master audio: ${masterAudioDuration.toFixed(2)}s, Tổng thời lượng video: ${totalDuration.toFixed(2)}s`
    )

    // 3. Tạo file phụ đề karaoke .ass (và watermark nếu bật) đồng bộ chuẩn xác
    const assSubtitlePath = join(outputDir, `subtitles_${Date.now()}.ass`)
    this.generateAssSubtitles(segmentTimings, assSubtitlePath, totalDuration, watermark)

    onProgress?.({
      step: 'rendering_video',
      percent: 30,
      message: 'Đã tổng hợp file âm thanh, bắt đầu xuất khung hình 9:16...'
    })

    // 4. Xây dựng tham số FFmpeg Filtergraph
    // Input 0: Nền video hoặc Background Gradient generator
    // Input 1..N: Các ảnh Card của từng phân đoạn
    // Filter overlay: Chèn từng Card theo thời gian [startSec, endSec]
    // Filter ass: Chèn phụ đề karaoke
    const ffmpegArgs: string[] = []

    const hasBgVideo =
      !introBgAssets &&
      Boolean(template.backgroundVideoPath && existsSync(template.backgroundVideoPath))

    if (introBgAssets) {
      ffmpegArgs.push('-loop', '1', '-framerate', '30', '-i', introBgAssets.sharpPath)
    } else if (hasBgVideo) {
      ffmpegArgs.push('-stream_loop', '-1', '-i', template.backgroundVideoPath!)
    } else {
      // Nền mặc định: sọc caro lưới trắng mảnh trên nền đen kèm vignette nhẹ ở viền
      ffmpegArgs.push(
        '-f',
        'lavfi',
        '-i',
        `color=c=#080808:s=1080x1920:r=30:d=${Math.ceil(totalDuration) + 2},drawgrid=w=90:h=90:t=2:c=white@0.22,vignette=angle=PI/4,format=yuv420p`
      )
    }

    // Input master audio
    ffmpegArgs.push('-i', masterAudioPath)

    // Inputs ảnh Card
    const cardIndexStart = 2
    segmentTimings.forEach((st) => {
      if (st.segment.cardImagePath && existsSync(st.segment.cardImagePath)) {
        ffmpegArgs.push('-i', st.segment.cardImagePath)
      } else {
        // Fallback transparent 1x1 nếu card bị thiếu
        ffmpegArgs.push('-f', 'lavfi', '-i', 'color=c=black@0.0:s=10x10:d=1')
      }
    })

    // Input video của bài viết gốc (nếu bài viết có video đính kèm)
    let nextInputIdx = cardIndexStart + segmentTimings.length
    let postVideoInputIdx = -1
    if (hasPostVideo) {
      postVideoInputIdx = nextInputIdx++
      if (postVideoStartSec > 0) {
        ffmpegArgs.push('-ss', postVideoStartSec.toFixed(2), '-i', postSegment!.mediaVideoPath!)
      } else {
        ffmpegArgs.push('-stream_loop', '-1', '-i', postSegment!.mediaVideoPath!)
      }
      console.log(
        `[VideoRenderer] Đã thêm input video của bài viết gốc vào FFmpeg (từ ${postVideoStartSec.toFixed(2)}s, thời lượng ${postVideoPlayDuration.toFixed(2)}s): ${postSegment!.mediaVideoPath}`
      )
    }

    // Input video meme sau từng bình luận (nếu có)
    const memeInputIdxBySegIdx = new Map<number, number>()
    segmentTimings.forEach((st, idx) => {
      if (st.meme) {
        const inputIdx = nextInputIdx++
        memeInputIdxBySegIdx.set(idx, inputIdx)
        ffmpegArgs.push('-stream_loop', '-1', '-i', st.meme.videoPath)
      }
    })

    // Input ảnh nền mờ cho chế độ ảnh mở đầu (thêm ở cuối để không làm lệch index của audio/card/video)
    let introBlurInputIdx = -1
    if (introBgAssets) {
      introBlurInputIdx = nextInputIdx++
      ffmpegArgs.push('-loop', '1', '-framerate', '30', '-i', introBgAssets.blurPath)
    }

    // Xây dựng chuỗi filter
    let currentVideoLabel = 'v0'
    const filterParts: string[] = []

    // Scale / Crop video nền cho chuẩn 1080x1920 (9:16)
    if (introBgAssets && introBlurInputIdx !== -1) {
      filterParts.push(`[0:v]setsar=1,format=rgba[bg_sharp]`)
      filterParts.push(
        `[${introBlurInputIdx}:v]setsar=1,format=rgba,fade=t=in:st=${introHoldSec.toFixed(2)}:d=${introFadeSec.toFixed(2)}:alpha=1[bg_blur]`
      )
      filterParts.push(
        `[bg_sharp][bg_blur]overlay=0:0:format=auto,format=yuv420p[${currentVideoLabel}]`
      )
    } else if (hasBgVideo) {
      filterParts.push(
        `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[${currentVideoLabel}]`
      )
    } else {
      filterParts.push(`[0:v]setsar=1[${currentVideoLabel}]`)
    }

    // Ghép các thẻ Card, Video bài viết và Video meme lên video
    segmentTimings.forEach((st, idx) => {
      const inputIdx = cardIndexStart + idx
      const nextLabel = `v_card_${idx}`
      const isLast = idx === segmentTimings.length - 1
      const cardEndSec = isLast ? totalDuration : st.endSec
      const enableClause = `between(t,${st.startSec.toFixed(2)},${cardEndSec.toFixed(2)})`

      if (idx === 0 && hasPostVideo) {
        // Bài viết có video: Thẻ bài viết (chỉ có text) đặt ở phía trên (y = 120)
        filterParts.push(
          `[${currentVideoLabel}][${inputIdx}:v]overlay=(W-w)/2:120:enable='${enableClause}'[${nextLabel}]`
        )
        currentVideoLabel = nextLabel

        // Video của bài viết đặt ở ngay dưới Card (y = 440) với kích thước khung hình (scale 1000x820)
        // tpad giữ dừng ở frame đầu tiên (tại postVideoStartSec) trong lúc giọng TTS đọc nội dung bài viết (postTtsDuration)
        // Ngay khi đọc xong, video bắt đầu chạy chuyển động từ postVideoStartSec cùng âm thanh gốc
        const postVidLabel = 'v_post_vid'
        const vidEnable = `between(t,${st.startSec.toFixed(2)},${st.endSec.toFixed(2)})`
        const ptsOffsetFilter =
          st.startSec > 0 ? `setpts=PTS-STARTPTS+${st.startSec.toFixed(3)}/TB,` : ''
        const tpadFilter =
          postVideoStartSec > 0
            ? `tpad=start_mode=clone:start_duration=${postTtsDuration.toFixed(2)}:stop_mode=clone:stop_duration=2`
            : `tpad=start_mode=clone:start_duration=${postTtsDuration.toFixed(2)}`
        filterParts.push(
          `[${postVideoInputIdx}:v]${tpadFilter},${ptsOffsetFilter}scale=1000:820:force_original_aspect_ratio=decrease,setsar=1,format=yuva420p[${postVidLabel}_scaled]`
        )
        filterParts.push(
          `[${currentVideoLabel}][${postVidLabel}_scaled]overlay=(W-w)/2:440:enable='${vidEnable}'[${postVidLabel}]`
        )
        currentVideoLabel = postVidLabel
      } else {
        // Card bình thường (bài viết chỉ có ảnh / comment có ảnh / comment text only)
        const hasCardMedia = Boolean(
          st.segment.mediaImagePath && existsSync(st.segment.mediaImagePath)
        )
        const cardY = st.meme ? 120 : hasCardMedia ? 160 : 360
        filterParts.push(
          `[${currentVideoLabel}][${inputIdx}:v]overlay=(W-w)/2:${cardY}:enable='${enableClause}'[${nextLabel}]`
        )
        currentVideoLabel = nextLabel

        // Video meme phát ngay dưới thẻ bình luận sau khi đọc xong bình luận
        const memeInputIdx = memeInputIdxBySegIdx.get(idx)
        if (st.meme && memeInputIdx !== undefined) {
          const memeScaledLabel = `v_meme_scaled_${idx}`
          const memeOutLabel = `v_meme_${idx}`
          const memeEndSec = isLast ? totalDuration : st.meme.endSec
          const memeEnable = `between(t,${st.meme.startSec.toFixed(2)},${memeEndSec.toFixed(2)})`
          filterParts.push(
            `[${memeInputIdx}:v]setpts=PTS-STARTPTS+${st.meme.startSec.toFixed(3)}/TB,scale=1000:780:force_original_aspect_ratio=decrease,setsar=1,format=yuva420p[${memeScaledLabel}]`
          )
          filterParts.push(
            `[${currentVideoLabel}][${memeScaledLabel}]overlay=(W-w)/2:480:enable='${memeEnable}'[${memeOutLabel}]`
          )
          currentVideoLabel = memeOutLabel
        }
      }
    })

    // Áp dụng phụ đề karaoke ASS lên trên cùng
    // Chuẩn hóa đường dẫn tương thích FFmpeg filter trên cả Windows (escape dấu : và đổi \ thành /)
    const finalVideoLabel = 'v_final'
    const escapedAssPath = assSubtitlePath
      .replace(/\\/g, '/')
      .replace(/:/g, '\\:')
      .replace(/'/g, "\\'")
    filterParts.push(`[${currentVideoLabel}]ass=filename='${escapedAssPath}'[${finalVideoLabel}]`)

    const finalAudioMap = introHoldSec > 0 ? '[a_final]' : '1:a'
    if (introHoldSec > 0) {
      const delayMs = Math.round(introHoldSec * 1000)
      filterParts.push(`[1:a]adelay=${delayMs}|${delayMs}[a_final]`)
    }

    ffmpegArgs.push(
      '-filter_complex',
      filterParts.join(';'),
      '-map',
      `[${finalVideoLabel}]`,
      '-map',
      finalAudioMap,
      '-t',
      totalDuration.toFixed(2),
      '-c:v',
      'libx264',
      '-preset',
      'faster',
      '-crf',
      '22',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-y',
      outputFilePath
    )

    console.log(`[VideoRenderer] Đang thực thi FFmpeg lệnh ghép video...`)

    return new Promise((resolve, reject) => {
      const proc = spawn(this.ffmpegPath, ffmpegArgs)

      proc.stderr.on('data', (chunk) => {
        const text = chunk.toString()
        // Bắt tiến trình time=xx:xx:xx.xx
        const match = text.match(/time=(\d{2}):(\d{2}):(\d{2}\.\d{2})/)
        if (match) {
          const hours = parseFloat(match[1])
          const minutes = parseFloat(match[2])
          const seconds = parseFloat(match[3])
          const currentTime = hours * 3600 + minutes * 60 + seconds
          const percent = Math.min(98, Math.round(30 + (currentTime / totalDuration) * 65))

          onProgress?.({
            step: 'rendering_video',
            percent,
            message: `Đang render video: ${currentTime.toFixed(1)}s / ${totalDuration.toFixed(1)}s (${percent}%)`
          })
        }
      })

      proc.on('close', (code) => {
        if (code === 0) {
          onProgress?.({
            step: 'completed',
            percent: 100,
            message: 'Xuất video hoàn tất thành công!',
            outputFilePath
          })
          resolve(outputFilePath)
        } else {
          const err = new Error(`FFmpeg kết thúc với mã lỗi: ${code}`)
          onProgress?.({
            step: 'error',
            percent: 100,
            message: `Lỗi khi xuất video (mã: ${code})`
          })
          reject(err)
        }
      })

      proc.on('error', (err) => {
        reject(err)
      })
    })
  }

  /**
   * Kiểm tra file video/audio có luồng âm thanh hay không bằng ffprobe
   */
  private async hasAudioStream(filePath: string): Promise<boolean> {
    return new Promise((resolve) => {
      const ffprobePath = this.resolveFfprobeBinary()
      const proc = spawn(ffprobePath, [
        '-v',
        'error',
        '-select_streams',
        'a:0',
        '-show_entries',
        'stream=codec_type',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        filePath
      ])
      let stdout = ''
      proc.stdout.on('data', (d) => (stdout += d.toString()))
      proc.on('close', () => {
        resolve(stdout.trim().toLowerCase() === 'audio')
      })
      proc.on('error', () => resolve(false))
    })
  }

  /**
   * Chuẩn bị đoạn âm thanh của video (3.5s)
   * Nếu video có âm thanh: trích xuất 3.5s đầu
   * Nếu không có âm thanh: sinh audio im lặng 3.5s
   */
  private async prepareVideoAudioClip(
    videoPath: string,
    durationSec: number,
    outputPath: string,
    startSec = 0
  ): Promise<void> {
    const hasAudio = await this.hasAudioStream(videoPath)
    if (hasAudio) {
      try {
        await new Promise<void>((resolve, reject) => {
          const safeStart = Math.max(0, startSec)
          const ffmpegArgs =
            safeStart > 0
              ? [
                  '-y',
                  '-ss',
                  safeStart.toFixed(2),
                  '-t',
                  durationSec.toFixed(2),
                  '-i',
                  videoPath,
                  '-vn',
                  '-af',
                  `apad=whole_dur=${durationSec.toFixed(2)}`,
                  '-c:a',
                  'libmp3lame',
                  '-ar',
                  '24000',
                  '-ac',
                  '1',
                  '-b:a',
                  '192k',
                  outputPath
                ]
              : [
                  '-y',
                  '-stream_loop',
                  '-1',
                  '-ss',
                  '0',
                  '-t',
                  durationSec.toFixed(2),
                  '-i',
                  videoPath,
                  '-vn',
                  '-c:a',
                  'libmp3lame',
                  '-ar',
                  '24000',
                  '-ac',
                  '1',
                  '-b:a',
                  '192k',
                  outputPath
                ]
          const proc = spawn(this.ffmpegPath, ffmpegArgs)
          proc.on('close', (code) => {
            if (code === 0 && existsSync(outputPath)) resolve()
            else reject(new Error(`Trích xuất audio thất bại: code ${code}`))
          })
          proc.on('error', reject)
        })
        console.log(
          `[VideoRenderer] Trích xuất thành công ${durationSec}s âm thanh gốc từ video bài viết: ${outputPath}`
        )
        return
      } catch (err) {
        console.warn(
          `[VideoRenderer] Trích xuất âm thanh gốc video gặp lỗi, chuyển sang tạo âm thanh im lặng:`,
          err
        )
      }
    } else {
      console.log(
        `[VideoRenderer] Video bài viết không có âm thanh, tạo đoạn âm thanh im lặng ${durationSec}s`
      )
    }

    // Fallback nếu không có audio hoặc lỗi trích xuất: tạo audio im lặng
    await new Promise<void>((resolve, reject) => {
      const proc = spawn(this.ffmpegPath, [
        '-y',
        '-f',
        'lavfi',
        '-i',
        'anullsrc=r=24000:cl=mono',
        '-t',
        durationSec.toFixed(2),
        '-c:a',
        'libmp3lame',
        '-b:a',
        '192k',
        outputPath
      ])
      proc.on('close', (code) => {
        if (code === 0) resolve()
        else reject(new Error(`Tạo audio im lặng thất bại: code ${code}`))
      })
      proc.on('error', reject)
    })
  }

  private async concatAudioFiles(listFilePath: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const proc = spawn(this.ffmpegPath, [
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        listFilePath,
        '-c:a',
        'libmp3lame',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '192k',
        '-y',
        outputPath
      ])
      proc.on('close', (code) => {
        if (code === 0) resolve()
        else reject(new Error(`Nối audio thất bại với mã lỗi: ${code}`))
      })
      proc.on('error', reject)
    })
  }

  /**
   * Tạo phụ đề dạng ASS với hiệu ứng karaoke highlight từng chữ theo nhịp đọc
   */
  private generateAssSubtitles(
    timings: Array<{
      segment: TtsSegment
      startSec: number
      endSec: number
      ttsEndSec?: number
    }>,
    assPath: string,
    totalDurationSec: number,
    watermark?: WatermarkConfig
  ): void {
    const lines: string[] = []
    const wmText = watermark?.enabled ? (watermark.text || '').trim() : ''
    const hasWatermark = wmText.length > 0

    lines.push('[Script Info]')
    lines.push('ScriptType: v4.00+')
    lines.push('PlayResX: 1080')
    lines.push('PlayResY: 1920')
    lines.push('ScaledBorderAndShadow: yes')
    lines.push('')
    lines.push('[V4+ Styles]')
    lines.push(
      'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding'
    )
    // Style chữ nhảy: Font 58pt, màu trắng chữ thường, màu vàng chanh highlight khi hát/đọc (&H0000FFFF), viền đen dày 5px
    lines.push(
      'Style: Karaoke,Arial,60,&H00FFFFFF,&H0000FFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,5,3,2,60,60,340,1'
    )
    if (hasWatermark) {
      const clampedOpacity = Math.min(1, Math.max(0.1, Number(watermark?.opacity) || 0.45))
      const textAlpha = Math.round((1 - clampedOpacity) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase()
      const outlineAlpha = Math.round((1 - clampedOpacity * 0.75) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase()
      const alignment =
        watermark?.position === 'top-right' ? 9 : watermark?.position === 'top-center' ? 8 : 7
      lines.push(
        `Style: Watermark,Arial,34,&H${textAlpha}FFFFFF,&H${textAlpha}FFFFFF,&H${outlineAlpha}000000,&H00000000,1,0,0,0,100,100,0,0,1,2,0,${alignment},48,48,56,1`
      )
    }
    lines.push('')
    lines.push('[Events]')
    lines.push('Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text')

    if (hasWatermark) {
      const safeWmText = wmText.replace(/[{}\r\n]+/g, ' ').trim()
      const endStr = this.formatAssTimestamp(Math.round(totalDurationSec * 1000))
      lines.push(`Dialogue: 1,0:00:00.00,${endStr},Watermark,,0,0,0,,${safeWmText}`)
    }

    for (const t of timings) {
      const seg = t.segment
      const baseStartMs = Math.round(t.startSec * 1000)
      const effectiveTtsEndMs = Math.round((t.ttsEndSec ?? t.endSec) * 1000)

      if (seg.subtitles && seg.subtitles.length > 0) {
        // Gom các từ thành các cụm 3-5 từ để hiển thị vừa vặn trên màn hình dọc 9:16
        const chunkSize = 4
        for (let i = 0; i < seg.subtitles.length; i += chunkSize) {
          const chunk = seg.subtitles.slice(i, i + chunkSize)
          const chunkStartMs = baseStartMs + chunk[0].startMs
          const isLastChunk = i + chunkSize >= seg.subtitles.length
          const chunkEndMs = isLastChunk
            ? effectiveTtsEndMs
            : baseStartMs + chunk[chunk.length - 1].endMs + 100

          const startStr = this.formatAssTimestamp(chunkStartMs)
          const endStr = this.formatAssTimestamp(chunkEndMs)

          let karaokeText = ''
          for (let j = 0; j < chunk.length; j++) {
            const w = chunk[j]
            const durationCs = Math.max(10, Math.round((w.endMs - w.startMs) / 10))
            karaokeText += `{\\k${durationCs}}${w.word} `
          }

          lines.push(`Dialogue: 0,${startStr},${endStr},Karaoke,,0,0,0,,${karaokeText.trim()}`)
        }
      } else {
        // Fallback nếu không có timestamp chi tiết
        const startStr = this.formatAssTimestamp(Math.round(t.startSec * 1000))
        const endStr = this.formatAssTimestamp(effectiveTtsEndMs)
        lines.push(`Dialogue: 0,${startStr},${endStr},Karaoke,,0,0,0,,${seg.text}`)
      }
    }

    writeFileSync(assPath, lines.join('\n'), 'utf-8')
  }

  private formatAssTimestamp(ms: number): string {
    const totalSeconds = ms / 1000
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = Math.floor(totalSeconds % 60)
    const centiseconds = Math.floor((ms % 1000) / 10)

    const pad = (n: number, z = 2): string => String(n).padStart(z, '0')
    return `${hours}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`
  }
}
