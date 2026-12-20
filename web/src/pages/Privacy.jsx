/**
 * pages/Privacy.jsx - what this site actually does, which is close to nothing.
 *
 * The page names the two storage keys the theme writes and the two hosts that
 * serve the bytes, because a privacy page that says "we care" and nothing else
 * is a placeholder wearing a suit.
 */
import { Link } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta.js'
import site, { routeMeta } from '../site.js'

export default function Privacy() {
  const meta = routeMeta('/privacy')
  usePageMeta({
    path: '/privacy',
    title: meta.title,
    description: meta.description,
  })
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap legal">
        <h1>Privacy</h1>
        <p>
          There is no account, no form that submits anywhere, and no analytics script on this site.
          The content security policy allows only this origin, so a script from somewhere else
          cannot load even if one were added by mistake.
        </p>
        <p>
          Two things are stored in your browser, both by the theme and both under your control:
          your light or dark choice, and your paint scheme. They are kept in <code>localStorage</code>,
          never sent anywhere, and clearing the site's data removes them.
        </p>
        <p>
          The landing is served by Cloudflare Pages and the docs by GitHub Pages. Both keep request
          logs under their own privacy policies; this site adds nothing to them.
        </p>
        <p>
          <Link to="/" className="btn btn-ghost">Back home</Link>
        </p>
      </div>
    </section>
  )
}
