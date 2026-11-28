import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { imageUrl } from '../data/clinicData'
import { Header, Footer, NotFound } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function BlogPostPage() {
  const { slug } = useParams()
  const { content } = useClinicContent()
  const post = content.posts.find(item => item.slug === slug && item.status !== 'Draft')
  const copy = content.pages.journal
  const [copied, setCopied] = useState(false)
  if (!post) return <NotFound />
  return <><Header /><main className="standard-page article-page"><div className="article-heading"><span className="eyebrow">{post.category} · {post.date}</span><h1>{post.title}</h1><p>By {post.author}</p></div><img className="article-cover" src={imageUrl(post.image, 1400)} alt="" /><article className="article-body"><p className="article-lede">{post.text}</p><h2>{copy.articleSectionTitle}</h2><p>{copy.articleClosing}</p><div className="article-share"><strong>Pass this along</strong><button className="button button-outline" onClick={() => { navigator.clipboard?.writeText(window.location.href); setCopied(true) }}>{copied ? 'Link copied ✓' : 'Copy article link ↗'}</button></div></article></main><Footer /></>
}
