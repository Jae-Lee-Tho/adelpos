import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chevron, Tabs } from '../components/ui'
import { cards, translationLabel } from '../data'
import type { HintLevel } from '../lib/hint'
import { exportData, importData, resetProgress } from '../lib/storage'
import { today } from '../now'
import { reload, update, useStore } from '../store'

const SIZES = [['작게', 0.9], ['보통', 1], ['크게', 1.2]] as const
const HINTS: [string, HintLevel][] = [['초성', 'chosung'], ['첫 어절', 'first'], ['장절만', 'ref']]
const SAMPLE = cards.find((c) => c.id === 'ps23-1')?.texts.woorimal

export default function Settings() {
  const { settings } = useStore()
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<typeof settings>) => update({ settings: { ...settings, ...patch } })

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
    setMsg('진도 파일을 저장했어요.')
  }

  const doImport = async (f?: File) => {
    if (!f) return
    const text = await f.text()
    if (!confirm('이 기기의 진도를 가져온 파일의 내용으로 바꿀까요?')) return
    const ok = importData(text)
    reload()
    setMsg(ok ? '진도를 가져왔어요.' : '이 앱에서 내보낸 파일이 아닌 것 같아요. 다시 확인해 주세요.')
  }

  const doReset = () => {
    if (!confirm('지금까지의 학습 진도를 모두 지울까요? 되돌릴 수 없어요.\n(번역본·글자 크기 설정은 그대로 남아요)')) return
    resetProgress()
    reload()
    setMsg('진도를 초기화했어요. 오늘 다시 시작해요.')
  }

  return (
    <div className="screen">
      <div className="pad" style={{ gap: 20 }}>
        <h1>설정</h1>
        <div className="col" style={{ gap: 8 }}>
          <div className="t13 muted">글자 크기</div>
          <div className="seg">
            {SIZES.map(([label, v]) => (
              <button key={label} aria-pressed={settings.fontScale === v} onClick={() => set({ fontScale: v })}>{label}</button>
            ))}
          </div>
          <div className="preview">{SAMPLE}</div>
        </div>
        <div className="col" style={{ gap: 8 }}>
          <div className="t13 muted">카드 앞면 힌트</div>
          <div className="seg">
            {HINTS.map(([label, v]) => (
              <button key={v} aria-pressed={settings.hintLevel === v} onClick={() => set({ hintLevel: v })}>{label}</button>
            ))}
          </div>
        </div>
        <div className="card col list">
          <Link to="/translation"><span>번역본</span><span className="muted">{translationLabel(settings.translation)}<Chevron /></span></Link>
          <button onClick={doExport}><span>진도 내보내기</span><Chevron /></button>
          <button onClick={() => file.current?.click()}><span>진도 가져오기</span><Chevron /></button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void doImport(e.target.files?.[0]); e.target.value = '' }} />
        <div className="card col list">
          <Link to="/copyright"><span>저작권 정보</span><Chevron /></Link>
          <button className="danger" onClick={doReset}><span>진도 초기화</span></button>
        </div>
        <div className="t12 muted center" role="status">{msg || 'AST 암송 · 이 기기에만 저장돼요'}</div>
      </div>
      <Tabs />
    </div>
  )
}
