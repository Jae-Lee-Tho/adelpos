export type HintLevel = 'chosung' | 'first' | 'ref'

const CHOSUNG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'

/** 카드 앞면 힌트. english=true면 초성 대신 각 단어의 첫 글자. 문장부호와 숫자는 그대로 둔다. */
export function hint(text: string, level: HintLevel, english = false): string {
  if (level === 'ref') return '· · ·'
  if (level === 'first') {
    const [first, ...rest] = text.split(/\s+/)
    return [first, ...rest.map(() => '○○')].join(' ')
  }
  if (english) return text.replace(/[A-Za-z]+(?:['’][A-Za-z]+)*/g, (w) => w[0])
  return text.replace(/[가-힣]/g, (ch) => CHOSUNG[Math.floor((ch.charCodeAt(0) - 0xac00) / 588)])
}
