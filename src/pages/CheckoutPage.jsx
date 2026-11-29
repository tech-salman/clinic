import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { currency } from '../data/clinicData'
import { Header, Footer, PageIntro, EmptyState, Field, Button } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function CheckoutPage({ cart, saveOrder, user, onNotice, inventory }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { content } = useClinicContent()
  const { products } = content
  const buyNowId = searchParams.get('buyNow')
  const buyNowProduct = buyNowId ? products.find(product => product.id === buyNowId) : null
  const requestedQuantity = Number(searchParams.get('quantity'))
  const buyNowQuantity = Number.isSafeInteger(requestedQuantity) && requestedQuantity > 0 ? requestedQuantity : 1
  const isBuyNow = Boolean(buyNowId)
  const buyNowStock = buyNowProduct ? inventory[buyNowProduct.id] ?? buyNowProduct.stock : 0
  const buyNowUnavailable = isBuyNow && (!buyNowProduct || buyNowQuantity > buyNowStock)
  const checkoutItems = isBuyNow
    ? buyNowUnavailable ? [] : [{ ...buyNowProduct, quantity: buyNowQuantity }]
    : cart
  const total = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const [loading, setLoading] = useState(false)
  const [payment, setPayment] = useState('Card (demo)')
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '', address: '', city: 'Dubai' })
  const submit = (event) => {
    event.preventDefault()
    if (!checkoutItems.length) { onNotice(isBuyNow ? 'This product or quantity is no longer available.' : 'Your bag is empty. Add an item before checking out.'); return }
    if (checkoutItems.some(item => item.quantity > (inventory[item.id] ?? products.find(product => product.id === item.id)?.stock ?? 0))) {
      onNotice('One of your items no longer has enough stock. Please review your order.')
      navigate(isBuyNow ? `/shop/${buyNowId}` : '/cart')
      return
    }
    setLoading(true)
    setTimeout(() => {
      const id = `NR-${Date.now().toString().slice(-6)}`
      saveOrder({ id, items: checkoutItems, total, status: 'Placed', paymentStatus: payment === 'Card (demo)' ? 'Paid' : 'Pending', payment, date: new Date().toLocaleDateString('en-GB'), customer: form.name, email: form.email, address: `${form.address}, ${form.city}` })
      setLoading(false)
      navigate(`/order/${id}`)
    }, 850)
  }
  return <><Header /><main className="standard-page"><PageIntro eyebrow="ALMOST THERE" title="A little something, on its way." text="Share a few details and we'll take care of the rest." />{!checkoutItems.length ? <EmptyState title={isBuyNow ? 'This medicine is unavailable' : 'Your bag is empty'} text={isBuyNow ? 'The selected medicine or quantity is no longer in stock. Choose another available item to continue.' : 'Add an item before checking out.'} action={<Link className="button button-primary" to="/shop">Visit the shop</Link>} /> : <form onSubmit={submit} className="checkout-layout"><div className="checkout-form"><div className="form-panel"><h2><span>01</span> Delivery details</h2><div className="form-grid"><Field label="Full name" required value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Your name" /><Field label="Email address" type="email" required value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="you@example.com" /><Field label="Phone number" required value={form.phone} onChange={v => setForm({ ...form, phone: v })} placeholder="+971 50 000 0000" /><Field label="City" required value={form.city} onChange={v => setForm({ ...form, city: v })} placeholder="Dubai" /><div className="field field-wide"><label htmlFor="delivery-address">Delivery address</label><textarea id="delivery-address" required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Building, street and area" /></div></div></div><div className="form-panel"><h2><span>02</span> Payment method</h2><div className="payment-options">{['Card (demo)', 'Manual payment'].map(method => <label key={method} className={payment === method ? 'payment-option selected' : 'payment-option'}><input type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} /><span><strong>{method}</strong><small>{method === 'Card (demo)' ? 'Simulated secure checkout' : 'Pay at the clinic or by bank transfer'}</small></span><i>{payment === method ? '●' : '○'}</i></label>)}</div></div></div><aside className="summary-card"><h3>{isBuyNow ? 'Buy now' : 'Your order'}</h3>{checkoutItems.map(item => <div key={item.id} className="checkout-item"><span>{item.quantity} × {item.name}</span><strong>{currency(item.quantity * item.price)}</strong></div>)}<hr /><div className="summary-total"><span>Total</span><strong>{currency(total)}</strong></div><Button className="full-button" disabled={loading}>{loading ? 'Placing your order…' : 'Place order'} {!loading && <span>↗</span>}</Button><p className="secure-note">✓ Your details are only used to fulfil this demo order.</p></aside></form>}</main><Footer /></>
}
