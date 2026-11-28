import { describe, expect, it } from 'vitest'
import { hint } from './hint'

describe('hint', () => {
  it('초성 변환', () => {
    expect(hint('그러나 사실은', 'chosung')).toBe('ㄱㄹㄴ ㅅㅅㅇ')
  })
  it('문장부호와 숫자는 그대로', () => {
    expect(hint('믿겠느냐? "6일 동안은", 끝.', 'chosung')).toBe('ㅁㄱㄴㄴ? "6ㅇ ㄷㅇㅇ", ㄲ.')
  })
  it('ESV는 각 단어의 첫 글자', () => {
    expect(hint('Surely he has borne', 'chosung', true)).toBe('S h h b')
    expect(hint("Surely, he's borne our griefs.", 'chosung', true)).toBe('S, h b o g.')
  })
  it('첫 어절만 보이고 나머지는 ○○', () => {
    expect(hint('그러나 사실은 우리의', 'first')).toBe('그러나 ○○ ○○')
  })
  it('장절만이면 본문을 드러내지 않는다', () => {
    expect(hint('그러나 사실은', 'ref')).toBe('· · ·')
  })
})
