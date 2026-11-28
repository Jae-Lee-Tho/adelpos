import { Link } from 'react-router-dom'
import { program, totalVerses, weeks } from '../data'

const kDate = (d: string) => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`

export default function Welcome() {
  const { themeVerse } = program
  return (
    <div className="screen">
      <div className="pad end" style={{ padding: 'calc(env(safe-area-inset-top) + 48px) 32px calc(env(safe-area-inset-bottom) + 40px)', gap: 0 }}>
        <div className="eyebrow">ADELPOS SCRIPTURE TRAINING</div>
        <h1 style={{ marginTop: 12, fontSize: 34, lineHeight: 1.3 }}>100일, 말씀을<br />마음판에</h1>
        <div className="rule" style={{ margin: '28px 0' }} />
        <div className="card col" style={{ padding: '24px 22px', gap: 14 }}>
          <p className="serif" style={{ fontSize: 17, lineHeight: 1.9 }}>{themeVerse.text}</p>
          <div className="ref">{themeVerse.ref}</div>
        </div>
        <div className="col muted t14" style={{ marginTop: 28, gap: 8, lineHeight: 1.6 }}>
          <div>{kDate(program.start)} – {kDate(program.end)} · {weeks.length}주</div>
          <div>성경 {totalVerses}절과 사도신경</div>
        </div>
        <div className="spacer" style={{ minHeight: 28 }} />
        <Link className="btn" to="/translation">시작하기</Link>
        <div className="center t12 muted" style={{ marginTop: 14 }}>로그인 없이 이 기기에 진도가 저장돼요</div>
      </div>
    </div>
  )
}
