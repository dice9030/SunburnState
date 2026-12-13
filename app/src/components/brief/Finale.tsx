import { useRef, useState, type FormEvent } from 'react'
import { SITE } from '../../data/site'
import { useInView } from '../../hooks/useInView'

const RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** "NO WITNESSES." + neon "Only fits." (flickers on when it enters) and the drop list form (demo, nothing is sent). */
export function Finale() {
  const ref = useRef<HTMLDivElement>(null)
  const lit = useInView(ref, { once: true, margin: 0.05 })
  const b = SITE.brief
  const [email, setEmail] = useState('')
  const [state, setState] = useState<{ cls: '' | 'ok' | 'err'; msg: string }>({ cls: '', msg: b.note })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = email.trim(), ok = RE.test(v)
    setState({ cls: ok ? 'ok' : 'err', msg: ok ? `You're on the list, ${v.split('@')[0]}. Keep your head down.` : v ? "That address won't hold up in court. Try again." : 'We need an address to send the drop to.' })
    if (ok) setEmail('')
  }
  return (
    <>
      <div className={`finale${lit ? ' lit' : ''}`} ref={ref}>
        <h2 className="nw">{b.headline}</h2>
        <p className="only neon glow" data-text={b.script}>{b.script}</p>
      </div>
      <form className="drop-form" noValidate onSubmit={submit}>
        <label htmlFor="email">{b.formLabel}</label>
        <div className="df-row">
          <input id="email" name="email" type="email" placeholder={b.placeholder} autoComplete="email" required aria-describedby="dfNote"
            aria-invalid={state.cls === 'err' ? true : undefined} value={email}
            onChange={e => { setEmail(e.target.value); if (state.cls === 'err') setState({ cls: '', msg: b.note }) }} />
          <button className="btn btn-grad" type="submit">{b.button}</button>
        </div>
        <p className={`df-note${state.cls ? ' ' + state.cls : ''}`} id="dfNote" aria-live="polite">{state.msg}</p>
      </form>
    </>
  )
}
