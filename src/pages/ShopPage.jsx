import { useMemo, useState } from 'react'
import { Header, Footer, PageIntro, ProductCard, EmptyState } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function ShopPage({ addToCart, inventory }) {
  const { content } = useClinicContent()
  const { products } = content
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('Featured')
  const [page, setPage] = useState(1)
  const categories = ['All', ...new Set(products.map(product => product.category))]
  const filtered = useMemo(() => products.filter(product => (category === 'All' || product.category === category) && product.name.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === 'Price: low to high' ? a.price - b.price : sort === 'Price: high to low' ? b.price - a.price : 0), [category, products, search, sort])
  const copy = content.pages.shop
  return <>
    <Header />
    <main className="standard-page">
      <PageIntro eyebrow={copy.eyebrow} title={copy.title} accent={copy.accent} text={copy.description} />
      <aside className="medicine-safety-note" aria-label="Medicine safety information">
        <span aria-hidden="true">!</span>
        <div><strong>Use medicines safely</strong><p>These are sample non-prescription listings for this demo. Read package directions and warnings, check local availability, and ask a pharmacist or clinician if unsure.</p></div>
      </aside>
      <div className="shop-tools">
        <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search medicines" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder="Search medicines..." /></label>
        <div className="filter-chips">{categories.map(item => <button type="button" key={item} className={category === item ? 'chip active' : 'chip'} onClick={() => { setCategory(item); setPage(1) }}>{item}</button>)}</div>
        <select className="sort-select" value={sort} onChange={event => setSort(event.target.value)} aria-label="Sort medicines"><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select>
      </div>
      <div className="product-grid shop-grid">{filtered.slice((page - 1) * 4, page * 4).map(product => <ProductCard key={product.id} product={product} addToCart={addToCart} inventory={inventory} />)}</div>
      {filtered.length === 0 && <EmptyState title="No medicines found" text="Try another search or choose a different category." />}
      <div className="pagination"><span>Showing {Math.min(filtered.length, (page - 1) * 4 + 1)}–{Math.min(filtered.length, page * 4)} of {filtered.length} medicines</span><div><button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page">←</button><button type="button" className="page-current" aria-current="page">{page}</button><button type="button" disabled={page * 4 >= filtered.length} onClick={() => setPage(page + 1)} aria-label="Next page">→</button></div></div>
    </main>
    <Footer />
  </>
}
