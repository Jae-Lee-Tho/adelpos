import type { ReactNode } from 'react'
import { t } from '../i18n'

/** 탭하면 뒤집히는 카드. 3D flip 300ms, prefers-reduced-motion이면 페이드 (theme.css) */
export default function FlipCard(p: { flipped: boolean; onFlip: () => void; front: ReactNode; back: ReactNode }) {
  return (
    <button className={'flip' + (p.flipped ? ' flipped' : '')} onClick={p.onFlip} aria-label={t('카드 뒤집기', 'Flip card')}>
      <span className="flip-inner">
        <span className="face card" aria-hidden={p.flipped}>{p.front}</span>
        <span className="face back card" aria-hidden={!p.flipped}>{p.back}</span>
      </span>
    </button>
  )
}
