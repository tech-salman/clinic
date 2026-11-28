import { useContext, useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { currency, imageUrl } from '../data/clinicData'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'
import { useClinicContent } from '../context/ContentContext'

export function Icon({ children }) { return <span className="icon" aria-hidden="true">{children}</span> }

export function Button({ children, variant = 'primary', className = '', ...props }) { return <button className={`button button-${variant} ${className}`} {...props}>{children}</button> }

export function Badge({ children, tone = 'green' }) { return <span className={`badge badge-${tone}`}>{children}</span> }

function SiteLink({ item, children }) {
  return /^https?:\/\//i.test(item.path)
    ? <a href={item.path} target="_blank" rel="noreferrer">{children}</a>
    : <Link to={item.path}>{children}</Link>
}

function HeaderNavLink({ item, children, pathname }) {
  if (/^https?:\/\//i.test(item.path)) return <a className="nav-link" href={item.path} target="_blank" rel="noreferrer">{children}</a>
  const isDoctorProfile = item.path === '/doctor' && /^\/doctors(?:\/|$)/.test(pathname)
  return <NavLink aria-current={isDoctorProfile ? 'page' : undefined} className={({ isActive }) => `nav-link${isActive || isDoctorProfile ? ' active' : ''}`} end={item.path === '/'} to={item.path}>{children}</NavLink>
}

export function SectionTitle({ eyebrow, title, text, action }) {
  return <div className="section-title"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2>{text && <p>{text}</p>}</div>{action}</div>
}

export function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const user = useContext(AuthContext)
  const cartCount = useContext(CartContext)
  const { content } = useClinicContent()
  const settings = content.settings
  const portalPath = user?.role === 'Patient' ? '/account' : '/admin'
  const portalLabel = user?.role === 'Patient' ? 'My account' : 'Clinic console'
  const navLinks = settings.navLinks
    .map(item => item.path === '/book' || /appointment/i.test(item.label)
      ? { ...item, label: 'Appointment', path: '/book' }
      : item.path === '/blog' || /^(journal|blogs?)$/i.test(item.label)
        ? { ...item, label: 'Blogs', path: '/blog' }
        : item)
  const doctorsLinkIndex = navLinks.findIndex(item => item.path === '/doctor' || /^doctors?$/i.test(item.label))
  if (doctorsLinkIndex === -1) navLinks.splice(Math.min(3, navLinks.length), 0, { label: 'Doctors', path: '/doctor' })
  else navLinks[doctorsLinkIndex] = { label: 'Doctors', path: '/doctor' }
  if (!navLinks.some(item => item.path === '/book')) navLinks.push({ label: 'Appointment', path: '/book' })
  const navOrder = ['/', '/about', '/services', '/doctor', '/book', '/shop', '/blog']
  navLinks.sort((left, right) => {
    const leftIndex = navOrder.indexOf(left.path)
    const rightIndex = navOrder.indexOf(right.path)
    return (leftIndex === -1 ? navOrder.length : leftIndex) - (rightIndex === -1 ? navOrder.length : rightIndex)
  })
  return <header className="site-header"><div className="header-inner"><Link to="/" className="brand"><span className="brand-mark">n</span><span>{settings.brandLabel || 'nourish.'}<small>{settings.brandTagline}</small></span></Link>
    <NavLink end className={({ isActive }) => isActive ? 'header-cart active' : 'header-cart'} to="/cart" aria-label={`Shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}>Bag <span className="header-cart-count">{cartCount}</span></NavLink>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? '×' : '☰'}</button>
    <nav onClick={() => setOpen(false)} className={open ? 'main-nav nav-open' : 'main-nav'}>{navLinks.map(item => <HeaderNavLink key={`${item.label}-${item.path}`} item={item} pathname={pathname}>{item.label}</HeaderNavLink>)}<NavLink className={({ isActive }) => `nav-login${isActive ? ' active' : ''}`} to={user ? portalPath : '/login'}>{user ? portalLabel : 'Login'}</NavLink></nav>
  </div></header>
}

export function Footer() {
  const { content } = useClinicContent()
  const settings = content.settings
  const phoneLink = settings.phone.replace(/[^\d+]/g, '')
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Link to="/" className="brand"><span className="brand-mark">n</span><span>{settings.brandLabel || 'nourish.'}<small>{settings.brandTagline}</small></span></Link><p>{settings.footerTagline}</p><div className="social-links">{settings.socialLinks.map(item => <a href={item.url} key={item.label} aria-label={item.label} target="_blank" rel="noreferrer">{item.label.slice(0, 1)}</a>)}</div></div>
    <div><h4>Explore</h4>{settings.footerLinks.map(item => <SiteLink key={`${item.label}-${item.path}`} item={item}>{item.label}</SiteLink>)}</div>
    <div><h4>Care</h4><Link to="/book">{settings.bookButtonLabel || 'Book a visit'}</Link><Link to="/login">Patient portal</Link><a href={`mailto:${settings.contactEmail}`}>Contact us</a><a href={`tel:${phoneLink}`}>{settings.phone}</a></div>
    <div><h4>{settings.clinicName}</h4><p>{settings.address}<br />{settings.openingHours}</p><p className="muted">{settings.contactEmail}</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {settings.clinicName}.</span><span>Privacy · Terms · Patient care</span></div></footer>
}

export function PageIntro({ eyebrow, title, accent, text }) { return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}{accent && <><br /><em>{accent}</em></>}</h1>{text && <p>{text}</p>}</div> }

export function ProductCard({ product, addToCart, inventory }) {
  const stock = inventory[product.id] ?? product.stock
  return <article className="product-card"><div className="product-image"><Link to={`/shop/${product.id}`}><img src={imageUrl(product.image, 500)} alt={product.name} />{!stock && <Badge tone="grey">Out of stock</Badge>}</Link><button className="quick-add" onClick={() => addToCart(product)} disabled={!stock} aria-label={`Add ${product.name} to cart`}>+</button></div><div className="product-details"><span className="eyebrow">{product.category}</span><Link to={`/shop/${product.id}`}><h3>{product.name}</h3></Link><div><strong>{currency(product.price)}</strong><span>{stock ? `${stock} in stock` : 'Currently unavailable'}</span></div></div></article>
}

export function Field({ label, value, onChange, type = 'text', placeholder, required, disabled = false }) {
  const id = useId()
  return <div className="field"><label htmlFor={id}>{label}{required && <span> *</span>}</label><input id={id} type={type} required={required} disabled={disabled} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></div>
}

export function BlogCard({ post }) { return <Link to={`/blog/${post.slug}`} className="blog-card"><div className="blog-image"><img src={imageUrl(post.image, 700)} alt="" /></div><div className="blog-meta"><span>{post.category}</span><span>{post.date}</span></div><h3>{post.title}</h3><span className="text-link">Read the story <span>↗</span></span></Link> }

export function AdminTable({ headers, rows, actions, onAction }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}{actions && <th></th>}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}{actions && <td><button className="more-button" onClick={onAction} aria-label="Open row actions">···</button></td>}</tr>) : <tr><td colSpan={headers.length + (actions ? 1 : 0)} className="empty-table">No records match this search.</td></tr>}</tbody></table></div>
}

export function EmptyState({ title, text, action }) { return <div className="empty-state"><span>✳</span><h3>{title}</h3><p>{text}</p>{action}</div> }

export function NotFound() { return <><Header /><main className="not-found"><span className="eyebrow">A LITTLE DETOUR</span><h1>We can’t find that page.</h1><p>Let's find a good way forward.</p><Link className="button button-primary" to="/">Back to Nourish <span>↗</span></Link></main><Footer /></> }
