import { useState } from 'react'
import { Link } from 'react-router-dom'
import Img from '../components/Img'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { POSTS, BLOG_CATEGORIES, formatPostDate } from '../data/blog'
import { CONTACT } from '../data/site'
import { useSeo, graph, absolute } from '../hooks/useSeo'

export default function Blog() {
  const [cat, setCat] = useState('All')
  const shown = cat === 'All' ? POSTS : POSTS.filter((p) => p.category === cat)
  const [lead, ...rest] = shown

  useSeo(
    'Study Abroad Guides for Pakistani Students',
    'Straight answers for Pakistani students on attestation, fully funded scholarships, student visas, real costs and intake deadlines for Italy and France.',
    {
      path: '/blog',
      image: IMAGES.blogApply.src,
      jsonLd: graph({
        '@type': 'Blog',
        name: 'VL Study Abroad guides',
        description: 'Guides for Pakistani students applying to universities in Italy and France.',
        url: absolute('/blog'),
        inLanguage: 'en',
        blogPost: POSTS.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          url: absolute(`/blog/${p.slug}`),
          datePublished: p.date,
          dateModified: p.updated || p.date,
          author: { '@type': 'Organization', name: 'VL Study Abroad Consultants' },
        })),
      }),
    },
  )

  return (
    <div className="site-page">
      <section className="page-hero">
        <Container className="page-hero-inner lg:max-w-6xl">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">
              Straight answers before you spend money or submit an application
            </h1>
            <p className="page-hero-text">
              Everything here is written for a student applying from Pakistan, so it names IBCC, HEC, MOFA,
              Campus France and the embassies in Islamabad rather than talking in general international terms.
              These are the questions students actually ask us on the first call.
            </p>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES.blogHero} loading="eager" fetchPriority="high" className="w-full h-full" />
          </div>
        </Container>
      </section>

      <div className="px-5 sm:px-8 lg:px-12 pt-4">
        <Container>
          <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
            {BLOG_CATEGORIES.map((c) => {
              const active = c === cat
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCat(c)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-semibold text-navy ${
                    active ? 'border-gold bg-gold-soft' : 'border-line bg-white'
                  }`}
                >
                  {c}
                </button>
              )
            })}
          </div>
        </Container>
      </div>

      <section className="px-5 sm:px-8 lg:px-12 pb-4">
        <Container>
          {lead && <LeadCard post={lead} />}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {rest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>

          {shown.length === 0 && (
            <div className="text-sm text-slate text-center py-10 border border-dashed border-line rounded-lg">
              Nothing in that category yet.
            </div>
          )}
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 mt-6 mb-10 lg:mb-16">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg bg-navy p-[28px_22px] lg:p-10 text-center">
            <h2 className="font-display font-semibold text-xl lg:text-3xl text-white m-0 mb-2 leading-tight">
              Still not sure where you stand?
            </h2>
            <p className="text-sm lg:text-base leading-relaxed text-on-navy m-0 mb-5 max-w-md mx-auto">
              Send us your marks and your budget and we will tell you honestly which intake is realistic and
              what a fully funded route would look like for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:justify-center sm:max-w-md mx-auto">
              <Link to="/contact" className="btn-primary sm:flex-1">
                Book a free consultation
              </Link>
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="bg-white/10 border border-white/25 text-white font-semibold text-base py-3 px-6 rounded-md sm:flex-1"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}

function LeadCard({ post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="block rounded-lg overflow-hidden border border-line bg-white lg:flex"
    >
      <div className="h-[180px] sm:h-[230px] lg:h-auto lg:w-[46%] shrink-0">
        <Img image={IMAGES[post.image]} loading="eager" className="w-full h-full min-h-[180px]" />
      </div>
      <div className="p-5 lg:p-8 flex flex-col justify-center">
        <p className="m-0 mb-2 text-sm font-semibold text-gold-ink">
          {post.category}, {post.read} min read
        </p>
        <h2 className="font-display font-semibold text-xl sm:text-2xl lg:text-3xl text-navy m-0 mb-2 leading-snug">
          {post.title}
        </h2>
        <p className="text-sm leading-relaxed text-slate m-0 mb-3">{post.excerpt}</p>
        <span className="font-semibold text-sm text-gold-ink">Read the guide</span>
      </div>
    </Link>
  )
}

function PostCard({ post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="flex flex-col rounded-lg overflow-hidden border border-line bg-white"
    >
      <div className="h-[140px]">
        <Img image={IMAGES[post.image]} className="w-full h-full" />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="m-0 mb-1.5 text-sm font-semibold text-gold-ink">
          {post.category}, {post.read} min read
        </p>
        <h3 className="font-display font-semibold text-base text-navy m-0 mb-1.5 leading-snug">
          {post.title}
        </h3>
        <p className="text-sm leading-normal text-slate m-0 mb-3 flex-1">{post.excerpt}</p>
        <time dateTime={post.updated || post.date} className="text-xs text-mist">
          {formatPostDate(post.updated || post.date)}
        </time>
      </div>
    </Link>
  )
}
