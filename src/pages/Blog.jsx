import { useState } from 'react'
import { Link } from 'react-router-dom'
import Img from '../components/Img'
import People from '../components/People'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { POSTS, BLOG_CATEGORIES, formatPostDate } from '../data/blog'
import { useSeo, graph, absolute } from '../hooks/useSeo'

export default function Blog() {
  const [cat, setCat] = useState('All')
  const shown = cat === 'All' ? POSTS : POSTS.filter((p) => p.category === cat)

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
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Guides for students in Pakistan</h1>
            <p className="page-hero-text">
              How to apply, get your papers attested, find a scholarship and prepare the visa. Free to read.
            </p>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES.blogHero} loading="eager" fetchPriority="high" className="w-full h-full" />
          </div>
        </Container>
      </section>

      <section className="px-5 pb-20 pt-8">
        <Container>
          <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5">
            {BLOG_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === cat}
                onClick={() => setCat(c)}
                className="pill"
              >
                {c}
              </button>
            ))}
          </div>

          <ul className="m-0 grid list-none gap-x-5 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`} className="group block">
                  <Img
                    image={IMAGES[post.image]}
                    className="aspect-[4/3] w-full rounded-lg"
                    sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"
                  />
                  <h2 className="m-0 mt-4 text-2xl tracking-tight group-hover:text-blue">{post.title}</h2>
                  <p className="m-0 mt-1.5 text-slate">
                    {post.category}, {post.read} minutes. Updated {formatPostDate(post.updated || post.date)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="m-0 text-lg">Nothing in this category yet.</p>}
        </Container>
      </section>

      <People />
    </div>
  )
}
