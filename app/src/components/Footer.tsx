import { SITE } from '../data/site'

export function Footer() {
  return (
    <footer className="foot">
      <p className="fl"><span className="lg-s">{SITE.brand.script}</span><span>{SITE.footer.left}</span></p>
      <p>{SITE.footer.center}</p>
      <p>{SITE.footer.right}</p>
    </footer>
  )
}
