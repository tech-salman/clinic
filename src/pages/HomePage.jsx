import { useState } from 'react'
import { Link } from 'react-router-dom'
import { currency, imageUrl } from '../data/clinicData'
import { useClinicContent } from '../context/ContentContext'
import { Header } from '../components/shared'

function HomePhoto({ src, fallback, width = 1000, alt = '', ...props }) {
  const [failed, setFailed] = useState(false)
  const primary = imageUrl(src, width)
  const backup = imageUrl(fallback, width)
  return <img {...props} src={failed || !src ? backup : primary} alt={alt} onError={() => {
    if (!failed && primary !== backup) setFailed(true)
  }} />
}

function SectionLabel({ children }) {
  return <span className="home-label">{children}</span>
}

function EditorialStatement({ copy }) {
  return <section className="home-statement home-wrap" id="approach">
    <div><SectionLabel>OUR APPROACH</SectionLabel></div>
    <div>
      <h2>Not just how you feel today.<br />How you want to feel tomorrow.</h2>
      <p>{copy.doctorDescription}</p>
    </div>
  </section>
}

function ServicesPanel({ services, branches }) {
  const [selectedId, setSelectedId] = useState(services[0]?.id || services[0]?.name || '')
  const selected = services.find(item => (item.id || item.name) === selectedId) || services[0]
  return <section className="home-services home-wrap" id="care">
    <div className="home-services-heading">
      <SectionLabel>CARE THAT CONNECTS</SectionLabel>
      <h2>Different needs.<br />One connected approach.</h2>
    </div>
    <div className="home-services-layout">
      <div className="home-service-list" role="tablist" aria-label="Clinic services">
        {services.slice(0, 5).map((service, index) => {
          const id = service.id || service.name
          const active = selected && (selected.id || selected.name) === id
          return <button key={id} type="button" role="tab" aria-selected={active} className={active ? 'home-service-tab is-active' : 'home-service-tab'} onClick={() => setSelectedId(id)}>
            <span>{String(index + 1).padStart(2, '0')}</span><strong>{service.name}</strong><span aria-hidden="true">↗</span>
          </button>
        })}
        {!services.length && <p className="home-empty">Services will appear here when the clinic adds them.</p>}
      </div>
      {selected && <article className="home-service-detail" role="tabpanel">
        <SectionLabel>{selected.category || 'Personalised care'}</SectionLabel>
        <h3>{selected.name}.</h3>
        <p>{selected.detail}</p>
        <div className="home-service-facts">
          <div><span>FORMAT</span><strong>{selected.category === 'Online' ? 'Online consultation' : 'In clinic or online'}</strong></div>
          <div><span>DURATION</span><strong>{selected.duration || 'Discuss at booking'}</strong></div>
          <div><span>LOCATIONS</span><strong>{branches.length ? branches.slice(0, 2).map(branch => branch.name).join(' · ') : 'Online'}</strong></div>
        </div>
        <Link to={`/book?service=${encodeURIComponent(selected.name)}`} className="home-text-link">Book consultation <span>↗</span></Link>
        <span className="home-detail-orbit" aria-hidden="true"><i /><i /><i /></span>
      </article>}
    </div>
  </section>
}

function CareJourney() {
  return <section className="home-journey home-wrap" id="experience">
    <div className="home-journey-heading">
      <SectionLabel>YOUR CARE, CONNECTED</SectionLabel>
      <h2>Your care.<br />Connected from visit to visit.</h2>
    </div>
    <div className="home-journey-card">
      <div className="home-journey-steps" aria-label="Care journey">
        <span>01 <small>Meet your doctor</small></span>
        <span>02 <small>Understand your needs</small></span>
        <span>03 <small>Follow your plan</small></span>
      </div>
      <div className="home-journey-content">
        <div><h3>One step at a time.</h3><p>Start with a conversation. Your clinician will work with you on practical next steps and support that fits your life.</p><Link to="/book" className="home-text-link">Find your starting point <span>↗</span></Link></div>
        <div className="home-journey-visual" aria-label="Consultation, care plan, follow-up">
          <div className="home-journey-line" />
          <span className="journey-node node-one"><i>01</i><b>Consultation</b></span>
          <span className="journey-node node-two"><i>02</i><b>Your care plan</b></span>
          <span className="journey-node node-three"><i>03</i><b>Follow-up</b></span>
        </div>
      </div>
    </div>
  </section>
}

function PersonalCareImage({ image, fallback, alt, copy }) {
  return <section className="home-personal">
    <div className="home-wrap">
      <div className="home-personal-heading"><SectionLabel>CARE, WITH A HUMAN TOUCH</SectionLabel><h2>Less clinical.<br /><span>More personal.</span></h2></div>
      <div className="home-personal-image">
        <HomePhoto src={image} fallback={fallback} width={1600} alt={alt} />
        <div className="home-personal-copy"><SectionLabel>PERSONALISED HEALTHCARE</SectionLabel><h3>A conversation.<br />Not a checklist.</h3><p>{copy}</p></div>
        <Link to="/about" className="home-round-link" aria-label="Explore our approach">↗</Link>
      </div>
    </div>
  </section>
}

function BenefitsSection() {
  return <section className="home-benefits home-wrap">
    <div><SectionLabel>WHAT GOOD CARE MAKES ROOM FOR</SectionLabel><h2>More room<br />for what matters.</h2></div>
    <div className="home-benefit-pair">
      <article className="home-benefit"><span className="home-line-icon" aria-hidden="true">—</span><h3>Time to talk.</h3><p>A thoughtful conversation about your needs, goals and everyday life.</p></article>
      <article className="home-benefit home-benefit-soft"><span className="home-line-icon" aria-hidden="true">↗</span><h3>A shared direction.</h3><p>Clear next steps, shaped together with your care team.</p></article>
    </div>
  </section>
}

function FeaturedProducts({ products, addToCart, inventory, copy }) {
  const featured = products.slice(0, 3)
  return <section className="home-products home-wrap">
    <div className="home-section-heading"><div><SectionLabel>{copy.shopEyebrow || 'THE NOURISH PHARMACY'}</SectionLabel><h2>{copy.shopTitle || 'Everyday medicines. Thoughtfully chosen.'}</h2><p>{copy.shopDescription}</p></div><Link to="/shop" className="home-text-link">Explore medicines <span>↗</span></Link></div>
    <div className="home-product-grid">
      {featured.map(product => {
        const stock = inventory[product.id] ?? product.stock
        return <article className="home-product" key={product.id}>
          <Link to={`/shop/${product.id}`} className="home-product-image"><HomePhoto src={product.image} fallback={products[0]?.image} width={700} alt={product.name} /><span aria-hidden="true">↗</span></Link>
          <div className="home-product-copy"><span>{product.category}</span><Link to={`/shop/${product.id}`}><h3>{product.name}</h3></Link><strong>{currency(product.price)}</strong><button type="button" onClick={() => addToCart(product)} disabled={!stock} aria-label={`Add ${product.name} to bag`}>{stock ? 'Add to bag +' : 'Unavailable'}</button></div>
        </article>
      })}
      {!featured.length && <p className="home-empty">Products will appear here when the clinic adds them.</p>}
    </div>
  </section>
}

function HealthInsights({ posts }) {
  const [featured, ...more] = posts.slice(0, 3)
  return <section className="home-insights home-wrap">
    <div className="home-section-heading"><div><SectionLabel>HEALTH INSIGHTS</SectionLabel><h2>Useful guidance.<br />A clearer way forward.</h2></div><Link to="/blog" className="home-text-link">Visit the journal <span>↗</span></Link></div>
    {featured ? <div className="home-insight-layout">
      <Link to={`/blog/${featured.slug}`} className="home-insight-feature">
        <div className="home-insight-image"><HomePhoto src={featured.image} fallback={posts[0]?.image} width={1000} alt="" /></div>
        <span>{featured.category} <i>{featured.date}</i></span><h3>{featured.title}</h3><b>Read story ↗</b>
      </Link>
      <div className="home-insight-list">{more.map(post => <Link to={`/blog/${post.slug}`} className="home-insight-item" key={post.slug}>
        <div className="home-insight-thumb"><HomePhoto src={post.image} fallback={featured.image} width={400} alt="" /></div>
        <div><span>{post.category} <i>{post.date}</i></span><h3>{post.title}</h3><b>Read story ↗</b></div>
      </Link>)}</div>
    </div> : <p className="home-empty">Health insights will appear here when an article is published.</p>}
  </section>
}

function GettingStarted({ doctor }) {
  return <section className="home-start home-wrap">
    <div className="home-start-heading"><SectionLabel>A GOOD PLACE TO BEGIN</SectionLabel><h2>You don’t need all<br />the answers.<br /><span>Just somewhere to start.</span></h2></div>
    <div className="home-start-content">
      <div className="home-start-options">
        <Link to="/book"><span>01</span>Book a consultation <b>↗</b></Link>
        <Link to="/services"><span>02</span>Explore our services <b>↗</b></Link>
        {doctor ? <Link to={`/doctors/${doctor.id}`}><span>03</span>Find your doctor <b>↗</b></Link> : <Link to="/services"><span>03</span>Find your doctor <b>↗</b></Link>}
      </div>
      <div className="home-next-step"><SectionLabel>WHAT HAPPENS NEXT</SectionLabel><p>Choose the option that feels right. We’ll help you take the next step and find care that fits.</p><Link to="/book" className="home-text-link">Book your first visit <span>↗</span></Link></div>
    </div>
  </section>
}

function HomeFooter({ settings }) {
  return <footer className="home-footer">
    <div className="home-footer-main home-wrap">
      <Link to="/" className="home-brand"><span className="home-brand-mark">n</span><span>{settings.brandLabel || 'nourish.'}<small>{settings.brandTagline || 'CLINIC & WELLNESS'}</small></span></Link>
      <div className="home-footer-links"><Link to="/services">Our care</Link><Link to="/about">Our approach</Link><Link to="/shop">Shop</Link><Link to="/blog">Journal</Link><Link to="/login">Patient login</Link></div>
      <Link to="/book" className="home-footer-book">{settings.bookButtonLabel || 'Book an appointment'} <span>↗</span></Link>
    </div>
    <div className="home-footer-bottom home-wrap"><span>{settings.clinicName} · © {new Date().getFullYear()}</span><span>{settings.contactEmail} · {settings.phone}</span><span>Privacy · Terms</span></div>
  </footer>
}

export function HomePage({ addToCart, inventory }) {
  const { content } = useClinicContent()
  const { doctors, products, services, branches, pages, settings } = content
  const posts = content.posts.filter(post => post.status !== 'Draft')
  const copy = pages.home
  const leadDoctor = doctors[0]
  return <>
    <Header />
    <main className="home-page">
      <section className="home-hero home-wrap">
        <div className="home-hero-copy">
          <SectionLabel>{copy.heroEyebrow || 'PERSONALISED HEALTHCARE'}</SectionLabel>
          <h1>{copy.heroTitle || 'Your health.'}<br /><span>{copy.heroAccent || 'Better connected.'}</span></h1>
          <div className="home-hero-intro"><p>{copy.heroDescription}</p><Link to="/book" className="home-primary-link">{settings.bookButtonLabel || 'Book your appointment'} <span>↗</span></Link></div>
        </div>
        <div className="home-hero-media">
          <div className="home-hero-photo"><HomePhoto src={copy.heroImage} fallback={pages.about.image || leadDoctor?.image} width={1500} alt={copy.heroImageAlt || 'A clinician speaking with a patient'} /></div>
          <aside className="home-hero-panel"><span className="home-panel-mark" aria-hidden="true"><i /><i /><i /></span><SectionLabel>CARE THAT CONNECTS</SectionLabel><h2>Care that sees<br />the whole picture.</h2><p>Thoughtful support, shaped around your health, your goals and your life.</p><a href="#approach" className="home-panel-link">Explore our approach <span>↗</span></a></aside>
        </div>
      </section>
      <EditorialStatement copy={copy} />
      <ServicesPanel services={services} branches={branches} />
      <CareJourney />
      <PersonalCareImage image={copy.personalImage} fallback={pages.about.image || leadDoctor?.image} alt={copy.personalImageAlt || 'A reassuring, human moment in care'} copy={copy.doctorDescription} />
      <BenefitsSection />
      <FeaturedProducts products={products} addToCart={addToCart} inventory={inventory} copy={copy} />
      <HealthInsights posts={posts} />
      <GettingStarted doctor={leadDoctor} />
      <section className="home-cta">
        <div className="home-cta-inner home-wrap"><div><SectionLabel>YOUR NEXT STEP STARTS HERE</SectionLabel><h2>Let’s make care personal.</h2><p>{copy.closingDescription}</p></div><Link to="/book">Book a consultation <span>↗</span></Link></div>
      </section>
    </main>
    <HomeFooter settings={settings} />
  </>
}
