import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chevron, Tabs } from '../components/ui'
import { cards, translationLabel } from '../data'
import { t, type Lang } from '../i18n'
import type { HintLevel } from '../lib/hint'
import { exportData, importData, resetProgress } from '../lib/storage'
import { today } from '../now'
import { reload, update, useStore } from '../store'

const SAMPLE = cards.find((c) => c.id === 'ps23-1')?.texts.woorimal
const LANGS: [string, Lang][] = [['한국어', 'ko'], ['Eng', 'en']]

export default function Settings() {
  const { settings } = useStore()
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<typeof settings>) => update({ settings: { ...settings, ...patch } })
  const sizes: [string, number][] = [[t('작게', 'Small'), 0.9], [t('보통', 'Medium'), 1], [t('크게', 'Large'), 1.2]]
  const hints: [string, HintLevel][] = [[t('초성', 'Initials'), 'chosung'], [t('첫 어절', 'First word'), 'first'], [t('장절만', 'Reference'), 'ref']]

  const doExport = async () => {
    const f = new File([exportData()], `ast-progress-${today()}.json`, { type: 'application/json' })
    try {
      // 폰에서는 공유 시트(파일에 저장·나에게 보내기)가 다운로드보다 확실하다
      if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] })
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(f)
    a.download = f.name
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg(t('진도 파일을 저장했어요.', 'Progress file saved.'))
  }

  const doImport = async (f?: File) => {
    if (!f) return
    const text = await f.text()
    if (!confirm(t('이 기기의 진도를 가져온 파일의 내용으로 바꿀까요?', "Replace this device's progress with the imported file?"))) return
    const ok = importData(text)
    reload()
    setMsg(ok ? t('진도를 가져왔어요.', 'Progress imported.') : t('이 앱에서 내보낸 파일이 아닌 것 같아요. 다시 확인해 주세요.', "That doesn't look like a file exported from this app. Please check again."))
  }

  const doReset = () => {
    if (!confirm(t('지금까지의 학습 진도를 모두 지울까요? 되돌릴 수 없어요.\n(번역본·글자 크기 설정은 그대로 남아요)', "Erase all your study progress? This can't be undone.\n(Your translation and text size settings stay.)"))) return
    resetProgress()
    reload()
    setMsg(t('진도를 초기화했어요. 오늘 다시 시작해요.', "Progress reset. Let's start again today."))
  }

  return (
    <div className="screen">
      <div className="pad" style={{ gap: 20 }}>
        <h1>{t('설정', 'Settings')}</h1>
        <div className="col" style={{ gap: 8 }}>
          <div className="t13 muted">{t('글자 크기', 'Text size')}</div>
          <div className="seg">
            {sizes.map(([label, v]) => (
              <button key={v} aria-pressed={settings.fontScale === v} onClick={() => set({ fontScale: v })}>{label}</button>
            ))}
          </div>
          <div className="preview">{SAMPLE}</div>
        </div>
        <div className="col" style={{ gap: 8 }}>
          <div className="t13 muted">{t('카드 앞면 힌트', 'Card front hint')}</div>
          <div className="seg">
            {hints.map(([label, v]) => (
              <button key={v} aria-pressed={settings.hintLevel === v} onClick={() => set({ hintLevel: v })}>{label}</button>
            ))}
          </div>
        </div>
        <div className="col" style={{ gap: 8 }}>
          <div className="t13 muted">{t('언어', 'Language')}</div>
          <div className="seg">
            {LANGS.map(([label, v]) => (
              <button key={v} aria-pressed={settings.lang === v} onClick={() => { set({ lang: v }); setMsg('') }}>{label}</button>
            ))}
          </div>
        </div>
        <div className="card col list">
          <Link to="/translation"><span>{t('번역본', 'Translation')}</span><span className="muted">{translationLabel(settings.translation)}<Chevron /></span></Link>
          <button onClick={doExport}><span>{t('진도 내보내기', 'Export progress')}</span><Chevron /></button>
          <button onClick={() => file.current?.click()}><span>{t('진도 가져오기', 'Import progress')}</span><Chevron /></button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void doImport(e.target.files?.[0]); e.target.value = '' }} />
        <div className="card col list">
          <Link to="/copyright"><span>{t('저작권 정보', 'Copyright')}</span><Chevron /></Link>
          <button className="danger" onClick={doReset}><span>{t('진도 초기화', 'Reset progress')}</span></button>
        </div>
        <div className="t12 muted center" role="status">{msg || t('AST 암송 · 이 기기에만 저장돼요', 'AST · Saved only on this device')}</div>
      </div>
      <Tabs />
    </div>
  )
}
