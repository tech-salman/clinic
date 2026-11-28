import { useState } from 'react'
import { Header, Footer, PageIntro, BlogCard, EmptyState } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function BlogPage() {
  const { content } = useClinicContent()
  const { posts } = content
  const copy = content.pages.journal
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const publishedPosts = posts.filter(post => post.status !== 'Draft')
  const categories = ['All', ...new Set(publishedPosts.map(post => post.category))]
  const filtered = publishedPosts.filter(post => (category === 'All' || post.category === category) && post.title.toLowerCase().includes(search.toLowerCase()))
  return <><Header /><main className="standard-page"><PageIntro eyebrow={copy.eyebrow} title={copy.title} accent={copy.accent} text={copy.description} /><div className="blog-tools"><label className="search-field"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search the journal..." /></label><div className="filter-chips">{categories.map(item => <button className={category === item ? 'chip active' : 'chip'} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div></div><div className="post-grid all-posts">{filtered.map(post => <BlogCard key={post.slug} post={post} />)}</div>{!filtered.length && <EmptyState title="No stories found" text="Try another search or category." />}</main><Footer /></>
}
