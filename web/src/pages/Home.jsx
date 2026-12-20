/**
 * pages/Home.jsx - the landing. usePageMeta lives in the component BODY
 * (calling it inside another effect was an invalid hook call), and the .code
 * pre carries the token classes the docs Rouge output shares.
 */
import usePageMeta from '../hooks/usePageMeta.js'
import site, { routeMeta } from '../site.js'

export default function Home() {
  const meta = routeMeta('/')
  usePageMeta({ siteUrl: site.url, path: '/', title: meta.title, description: meta.description })
  return (
    <section className="hero">
      <div className="wrap">
        <p className="eyebrow">{site.name}</p>
        <h1>{site.tagline}</h1>
        <p className="lede">{site.description}</p>
        <div className="cta-row">
          <a className="btn btn-primary" href={site.npm}>Install from npm</a>
          <a className="btn btn-ghost" href={`${site.docs.url}/`}>Read the docs</a>
        </div>
        <pre className="code">
          <span className="cm"># one identity, checked once</span>{'\n'}
          npm i <span className="k">site-identity</span>{'\n\n'}
          <span className="k">import</span> {'{ defineSite }'} <span className="k">from</span> <span className="s">'site-identity'</span>{'\n\n'}
          <span className="k">export default</span> defineSite({'{'}
          {'\n'}
          {'  '}name: <span className="s">'acme'</span>,{'\n'}
          {'  '}url: <span className="s">'https://acme.example.com'</span>,{'\n'}
          {'}'})
        </pre>
      </div>
    </section>
  )
}
