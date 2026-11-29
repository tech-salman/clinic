import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { currency, imageUrl } from '../data/clinicData'
import { Header, Footer, Badge, Button, NotFound } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function ProductPage({ addToCart, inventory }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { content } = useClinicContent()
  const product = content.products.find(item => item.id === slug)
  const [quantity, setQuantity] = useState(1)
  if (!product) return <NotFound />
  const stock = inventory[product.id] ?? product.stock
  return <>
    <Header />
    <main className="standard-page">
      <div className="product-detail">
        <div className="product-detail-image"><img src={imageUrl(product.image, 1100)} alt={product.name} /></div>
        <div className="product-detail-copy">
          <span className="eyebrow">{product.category} · NON-PRESCRIPTION MEDICINE</span>
          <h1>{product.name}</h1>
          <strong className="detail-price">{currency(product.price)}</strong>
          <p>{product.desc}</p>
          <aside className="medicine-detail-note"><strong>Before use</strong><p>Follow the package directions and warnings. Check the ingredients, age restrictions and local availability, and ask a pharmacist or clinician if you are unsure.</p></aside>
          <div className="stock-line">{stock ? <Badge>In stock · {stock} available</Badge> : <Badge tone="grey">Out of stock</Badge>}<span>Complimentary delivery over PKR 250</span></div>
          <div className="quantity-row">
            <div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(Math.min(stock || 1, quantity + 1))}>+</button></div>
            <Button disabled={!stock} onClick={() => addToCart(product, quantity)}>Add to bag <span>↗</span></Button>
            <Button variant="outline" className="buy-now-button" disabled={!stock} onClick={() => navigate(`/checkout?buyNow=${encodeURIComponent(product.id)}&quantity=${quantity}`)}>Buy Now <span>↗</span></Button>
          </div>
          <Link className="text-link" to="/shop">← Back to medicines</Link>
        </div>
      </div>
    </main>
    <Footer />
  </>
}
