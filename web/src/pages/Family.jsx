/**
 * pages/Family.jsx - the struct family, and where the identity sits in it.
 *
 * The prose lives once, in `web/src/shared/family.md`: this page renders it and
 * `coreforge sync` projects the same file into the docs lane.
 */
import usePageMeta from '../hooks/usePageMeta.js'
import site, { routeMeta } from '../site.js'
import Markdown from '../components/Markdown.jsx'
import source from '../shared/family.md?raw'

export default function Family() {
  const meta = routeMeta('/family')
  usePageMeta({ siteUrl: site.url, path: '/family', title: meta.title, description: meta.description })
  return (
    <>
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">family</p>
          <h1>{meta.title}</h1>
          <p className="lede">{meta.description}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Markdown source={source} />
        </div>
      </section>
    </>
  )
}
