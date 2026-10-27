import { Link, useParams } from 'react-router-dom'
import NotFound from './NotFound'
import Img from '../components/Img'
import Faq from '../components/Faq'
import PostBody from '../components/PostBody'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { POST_BY_SLUG, formatPostDate } from '../data/blog'
import { BODY_BY_SLUG } from '../data/postBodies'
import { CONTACT } from '../data/site'
import { AUTHOR_BY_KEY } from '../data/about'
import { Avatar } from '../components/ui'
import { useSeo, graph, absolute } from '../hooks/useSeo'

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

  return (
    <div>
      <article>
        <section className="px-5 sm:px-8 lg:px-12 pt-6 pb-5 lg:pt-10">
          <Container className="lg:max-w-3xl">
            <p className="m-0 mb-2.5 text-sm font-semibold text-gold-ink">
              {post.category}, {post.read} min read
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-4xl leading-tight text-navy m-0 mb-3">
              {post.title}
            </h1>
            <p className="text-base sm:text-base leading-relaxed text-slate m-0 mb-4">{post.excerpt}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mist">
              {author ? (
                <span>
                  By{' '}
                  <Link to="/about" className="text-gold-ink font-medium">
                    {author.name}
                  </Link>
                  , {author.role}
                </span>
              ) : (
                <span>By the VL Study Abroad team</span>
              )}
              <span>
                Published <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              </span>
              {post.updated && post.updated !== post.date && (
                <span>
                  Updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time>
                </span>
              )}
            </div>
          </Container>
        </section>

        <div className="px-5 sm:px-8 lg:px-12">
          <Container className="lg:max-w-3xl">
            <div className="rounded-lg overflow-hidden h-[190px] sm:h-[280px] lg:h-[340px]">
              <Img image={image} loading="eager" fetchPriority="high" className="w-full h-full" />
            </div>
          </Container>
        </div>

        <section className="px-5 sm:px-8 lg:px-12 pt-6">
          <Container className="lg:max-w-3xl">
            <PostBody blocks={post.body} />
          </Container>
        </section>

        {post.faqs?.length > 0 && (
          <section className="px-5 sm:px-8 lg:px-12 pt-6">
            <Container className="lg:max-w-3xl">
              <h2 className="font-display font-semibold text-xl sm:text-2xl text-navy mt-4 mb-3">
                Common questions
              </h2>
              <Faq items={post.faqs} defaultOpen={0} />
            </Container>
          </section>
        )}
      </article>

      {author && <AuthorBox author={author} />}

      <section className="px-5 sm:px-8 lg:px-12 pt-8">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg border border-line bg-surface p-5 lg:p-7">
            <h2 className="font-display font-semibold text-lg lg:text-xl text-navy m-0 mb-1.5">
              Want this checked against your own file?
            </h2>
            <p className="text-sm leading-relaxed m-0 mb-4">
              Send us your marks, your budget and your intended intake. We will tell you which universities
              are realistic, whether a fully funded route is open to you, and exactly what your documents
              need. There is no charge for the first conversation.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link to="/apply" className="btn-primary sm:flex-1">
                Start your application
              </Link>
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="border border-line bg-white text-navy text-center font-semibold text-base py-3 px-6 rounded-md sm:flex-1"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="px-5 sm:px-8 lg:px-12 pt-9">
          <Container className="lg:max-w-3xl">
            <h2 className="font-display font-semibold text-xl text-navy m-0 mb-3.5">Read next</h2>
            <div className="grid sm:grid-cols-3 gap-3.5">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/blog/${r.slug}`}
                  className="flex flex-col rounded-md border border-line bg-white overflow-hidden"
                >
                  <div className="h-[96px]">
                    <Img image={IMAGES[r.image]} className="w-full h-full" />
                  </div>
                  <div className="p-3.5">
                    <div className="text-xs font-semibold text-gold-ink mb-1">{r.category}</div>
                    <div className="font-semibold text-sm text-navy leading-snug">{r.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="px-5 sm:px-8 lg:px-12 pt-8 pb-10 lg:pb-16">
        <Container className="lg:max-w-3xl">
          <Link to="/blog" className="text-sm font-semibold text-gold-ink">
            Back to all guides
          </Link>
        </Container>
      </section>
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
  const photo = author.image ? IMAGES[author.image] : null
  return (
    <section className="px-5 sm:px-8 lg:px-12 pt-9">
      <Container className="lg:max-w-3xl">
        <div className="border-t border-line pt-6 flex gap-4">
          <div className="w-[68px] h-[68px] rounded-full overflow-hidden shrink-0 bg-surface">
            {photo ? (
              <Img image={photo} className="w-full h-full" />
            ) : (
              <Avatar initials={author.initials} tone={author.tone} className="w-full h-full text-xl" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-mist mb-1">Written by</div>
            <div className="font-semibold text-base text-navy leading-tight">{author.name}</div>
            <p className="text-sm leading-relaxed text-ink m-0 mt-1.5">{author.credential}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              <Link to="/about" className="text-sm font-semibold text-gold-ink">
                More about {author.name.split(' ')[0]}
              </Link>
              <a
                href={author.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-ink"
              >
                LinkedIn
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
