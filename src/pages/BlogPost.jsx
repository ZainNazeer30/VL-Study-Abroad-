import { Link, useParams } from 'react-router-dom'
import NotFound from './NotFound'
import Img from '../components/Img'
import Faq from '../components/Faq'
import People from '../components/People'
import PostBody from '../components/PostBody'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { POST_BY_SLUG, formatPostDate } from '../data/blog'
import { BODY_BY_SLUG } from '../data/postBodies'
import { AUTHOR_BY_KEY } from '../data/about'
import { useSeo, graph, absolute } from '../hooks/useSeo'
import { slugify } from '../lib/slug'
import { whatsappLink } from '../lib/whatsapp'
import { pageChoice, withChoice } from '../lib/choice'

export default function BlogPost() {
  const { slug } = useParams()
  const meta = POST_BY_SLUG[slug]
  const post = meta ? { ...meta, ...(BODY_BY_SLUG[slug] || { body: [], faqs: [] }) } : undefined

  if (!post) return <NotFound />

  return <Article key={post.slug} post={post} />
}

function Article({ post }) {
  const image = IMAGES[post.image]
  const author = AUTHOR_BY_KEY[post.author]
  const related = (post.related || []).map((s) => POST_BY_SLUG[s]).filter(Boolean)

  useSeo(post.seoTitle || post.title, post.description, {
    path: `/blog/${post.slug}`,
    image: image?.src,
    imageAlt: image?.alt,
    type: 'article',
    published: post.date,
    modified: post.updated || post.date,
    author: author?.name,
    section: post.category,
    jsonLd: graph({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      image: absolute(image?.src),
      datePublished: post.date,
      dateModified: post.updated || post.date,
      inLanguage: 'en',
      keywords: (post.keywords || []).join(', '),
      wordCount: countWords(post),
      timeRequired: `PT${post.read}M`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(`/blog/${post.slug}`) },
      author: author
        ? {
            '@type': 'Person',
            name: author.name,
            jobTitle: author.role,
            description: author.credential,
            url: absolute('/about'),
            sameAs: [author.linkedin],
            image: author.image && IMAGES[author.image] ? absolute(IMAGES[author.image].src) : undefined,
            worksFor: { '@id': absolute('/#organisation') },
          }
        : { '@type': 'Organization', name: 'VL Study Abroad Consultants', url: absolute('/') },
      publisher: {
        '@type': 'Organization',
        name: 'VL Study Abroad Consultants',
        logo: { '@type': 'ImageObject', url: absolute('/logo.png') },
      },
    }),
  })

  const contents = post.body.filter((b) => b.h2).map((b) => b.h2)

  return (
    <div>
      <article className="px-5 pb-14 pt-8 lg:pb-20 lg:pt-12">
        <Container>
          <header className="max-w-3xl">
            <h1 className="m-0 mb-5 text-[2.625rem] leading-[0.98] text-navy lg:text-[4.25rem] lg:leading-[0.94]">
              {post.title}
            </h1>
            <p className="m-0 mb-4 max-w-2xl text-xl">{post.excerpt}</p>
            <p className="m-0 text-sm text-mist">
              {author ? (
                <>
                  By{' '}
                  <Link to="/about" className="font-medium link">
                    {author.name}
                  </Link>
                </>
              ) : (
                'By the VL Study Abroad team'
              )}
              , {post.read} minute read.{' '}
              {post.updated && post.updated !== post.date ? 'Updated' : 'Published'}{' '}
              <time dateTime={post.updated || post.date}>{formatPostDate(post.updated || post.date)}</time>.
            </p>
          </header>
          <Img
            image={image}
            loading="eager"
            fetchPriority="high"
            className="mt-8 aspect-[4/3] w-full rounded-[28px] sm:aspect-[16/9] lg:aspect-[5/2]"
            sizes="(min-width: 1200px) 1152px, 100vw"
          />
        </Container>

        <Container className="guide-layout mt-10 lg:mt-14">
          <div>
            <PostBody blocks={post.body} />
            {post.faqs?.length > 0 && (
              <>
                <h2 className="mb-4 mt-12 text-3xl text-navy">Common questions</h2>
                <Faq items={post.faqs} defaultOpen={0} />
              </>
            )}
            {author && <AuthorBox author={author} />}
          </div>

          <aside className="guide-aside is-toc" aria-label="On this page">
            <ul className="guide-toc is-long">
              {contents.map((h) => (
                <li key={h}>
                  <a href={`#${slugify(h)}`}>{h}</a>
                </li>
              ))}
            </ul>
            <div className="aside-card max-[1000px]:hidden">
              <h2>Stuck on a step?</h2>
              <p>Send us a photo of the paper on WhatsApp and we will look at it.</p>
              <a
                href={whatsappLink(`/blog/${post.slug}`, { topic: `your guide "${post.title}"` })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark w-full"
              >
                Ask on WhatsApp
              </a>
              <Link
                to={withChoice('/contact', pageChoice(`/blog/${post.slug}`))}
                className="link mt-3 block text-center"
              >
                Or book a free 30-minute call
              </Link>
            </div>
          </aside>
        </Container>
      </article>

      {related.length > 0 && (
        <section className="section pt-0!">
          <Container>
            <h2 className="m-0 mb-7 text-[2.25rem] text-navy sm:text-[3.25rem]">Read next</h2>
            <ul className="card-row is-three">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link to={`/blog/${r.slug}`}>
                    <Img
                      image={IMAGES[r.image]}
                      className="card-photo"
                      sizes="(min-width: 640px) 33vw, 50vw"
                    />
                    <h3>{r.title}</h3>
                  </Link>
                  <p>{r.read} minute read</p>
                </li>
              ))}
            </ul>
            <p className="more-link">
              <Link to="/blog" className="link">
                All guides
              </Link>
            </p>
          </Container>
        </section>
      )}

      <People />
    </div>
  )
}

function countWords(post) {
  const parts = post.body.flatMap((b) => {
    if (b.p) return [b.p]
    if (b.h2) return [b.h2]
    if (b.h3) return [b.h3]
    if (b.note) return [b.note]
    if (b.ul) return b.ul
    if (b.ol) return b.ol
    if (b.table) return [...b.table.head, ...b.table.rows.flat()]
    return []
  })
  return parts.join(' ').split(/\s+/).filter(Boolean).length
}

function AuthorBox({ author }) {
  return (
    <div className="mt-12 flex gap-5 rounded-[22px] bg-surface p-5">
      <Img image={IMAGES[author.image]} className="h-28 w-24 shrink-0 rounded-md" sizes="80px" />
      <div className="min-w-0">
        <p className="m-0 text-2xl font-bold leading-tight text-navy">{author.name}</p>
        <p className="m-0 mt-1.5 text-[0.9375rem] leading-relaxed">{author.credential}</p>
        <p className="m-0 mt-2 flex flex-wrap gap-x-5 text-sm">
          <Link to="/about" className="link">
            More about {author.name.split(' ')[0]}
          </Link>
          <a href={author.linkedin} target="_blank" rel="noreferrer" className="link">
            LinkedIn
          </a>
        </p>
      </div>
    </div>
  )
}
