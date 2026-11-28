import { useState } from 'react'
import { Link } from 'react-router-dom'
import { currency, serviceImage } from '../data/clinicData'
import { EmptyState, Footer, Header, PageIntro } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function ServicesPage() {
  const { content } = useClinicContent()
  const copy = content.pages.services
  const [selectedCategory, setSelectedCategory] = useState('All')
  const categories = [...new Set(content.services.map(service => service.category).filter(Boolean))]
  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All'
  const visibleServices = activeCategory === 'All'
    ? content.services
    : content.services.filter(service => service.category === activeCategory)

  return <>
    <Header />
    <main className="standard-page services-page">
      <PageIntro eyebrow={copy.eyebrow} title={copy.title} accent={copy.accent} text={copy.description} />

      <div className="services-overview-strip">
        <div><strong>{content.services.length}</strong><span>{content.services.length === 1 ? 'Care service' : 'Care services'}</span></div>
        <div><strong>{categories.length}</strong><span>{categories.length === 1 ? 'Area of care' : 'Areas of care'}</span></div>
        <Link className="text-link" to="/doctor">Meet our doctors ↗</Link>
      </div>

      <section className="services-catalog">
        <div className="services-catalog-heading">
          <div><span className="eyebrow">FIND YOUR NEXT STEP</span><h2>Care to fit your needs.</h2></div>
          <span className="services-result-count" aria-live="polite">{visibleServices.length} {visibleServices.length === 1 ? 'service' : 'services'}</span>
        </div>
        <div className="service-filters" role="group" aria-label="Filter services by category">
          {['All', ...categories].map(category => <button type="button" className={activeCategory === category ? 'chip active' : 'chip'} key={category} aria-pressed={activeCategory === category} onClick={() => setSelectedCategory(category)}>{category}</button>)}
        </div>

        {visibleServices.length ? <div className="service-catalog-grid">{visibleServices.map((service, index) => <article className="service-catalog-card" key={service.id || service.name}>
          <div className="service-catalog-image"><img src={serviceImage(service, index, 650)} alt={service.name} loading="lazy" /></div>
          <div className="service-catalog-copy">
            <div className="service-catalog-labels"><span className="eyebrow">{service.category || 'Care'}</span>{service.duration && <span>{service.duration}</span>}</div>
            <h2>{service.name}</h2>
            <p>{service.detail}</p>
            <div className="service-catalog-footer"><strong>{currency(service.price)}</strong><Link className="button button-outline" to={`/book?service=${encodeURIComponent(service.name)}`}>Book this service <span>↗</span></Link></div>
          </div>
        </article>)}</div> : <EmptyState title={activeCategory === 'All' ? 'No services available' : `No ${activeCategory.toLowerCase()} services`} text={activeCategory === 'All' ? 'Services added by the clinic will appear here.' : 'Try another category or see all available services.'} action={activeCategory !== 'All' ? <button className="button button-primary" onClick={() => setSelectedCategory('All')}>Show all services</button> : null} />}
      </section>

      <section className="services-cta">
        <div><span className="eyebrow">NOT SURE WHERE TO START?</span><h2>We’ll help you find a good first step.</h2><p>Meet the care team or book a conversation to explore what may work for you.</p></div>
        <div><Link className="button button-light" to="/doctor">Meet our doctors <span>↗</span></Link><Link className="services-cta-secondary" to="/book">Book an appointment</Link></div>
      </section>
    </main>
    <Footer />
  </>
}
