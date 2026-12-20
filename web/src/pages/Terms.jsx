/**
 * pages/Terms.jsx - the terms for the package and this site.
 *
 * Two sentences of substance: the package is MIT, the site is documentation
 * served as-is. Anything longer is a lawyer's job, not a template's.
 */
import { Link } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta.js'
import site, { routeMeta } from '../site.js'

export default function Terms() {
  const meta = routeMeta('/terms')
  usePageMeta({
    path: '/terms',
    title: meta.title,
    description: meta.description,
  })
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap legal">
        <h1>Terms</h1>
        <p>
          The <code>site-identity</code> package is released under the MIT license. The full text
          ships in the repository as <code>LICENSE</code>, and it is the only agreement this
          package makes.
        </p>
        <p>
          This site is documentation for that package. It is served as-is, with no warranty of any
          kind, and no promise that a page stays where it is. The name and the mark belong to their
          owner; the code and the words are yours to read, copy and reuse under the license.
        </p>
        <p>
          <Link to="/" className="btn btn-ghost">Back home</Link>
        </p>
      </div>
    </section>
  )
}
