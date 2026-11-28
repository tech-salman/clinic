import { Link } from 'react-router-dom'
import { imageUrl } from '../data/clinicData'
import { EmptyState, Footer, Header, SectionTitle } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function AboutPage() {
  const { content } = useClinicContent()
  const { branches, doctors, pages, services } = content
  const copy = pages.about

  return <>
    <Header />
    <main className="standard-page about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1>{copy.title}<br /><em>{copy.accent}</em></h1>
          <p>{copy.description}</p>
          <div className="about-hero-actions">
            <Link className="button button-primary" to="/doctor">Meet our doctors <span>↗</span></Link>
            <Link className="text-link" to="/book">Book an appointment <span>↗</span></Link>
          </div>
        </div>
        <div className="about-hero-media">
          <img src={imageUrl(copy.image, 1400)} alt={copy.imageAlt} />
          <div className="about-image-caption"><span>OUR BELIEF</span><strong>The best care starts by listening.</strong></div>
        </div>
      </section>

      <div className="about-facts" aria-label="Nourish Clinic at a glance">
        <div><strong>{doctors.length}</strong><span>{doctors.length === 1 ? 'Doctor' : 'Doctors'}</span></div>
        <div><strong>{services.length}</strong><span>{services.length === 1 ? 'Care service' : 'Care services'}</span></div>
        <div><strong>{branches.length}</strong><span>{branches.length === 1 ? 'Location' : 'Locations'}</span></div>
      </div>

      <section className="about-values">
        <div className="about-values-intro">
          <span className="eyebrow">{copy.approachEyebrow}</span>
          <h2>{copy.approachTitle}</h2>
        </div>
        <div className="value-list">{copy.values.map((value, index) => <div key={`${value.title}-${index}`}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{value.title}</h3><p>{value.description}</p></div>
        </div>)}</div>
      </section>

      <section className="about-team">
        <SectionTitle eyebrow="OUR CARE TEAM" title="Meet the people behind your care." text="Get to know our clinicians and find the right person to support your next step." action={<Link className="text-link" to="/doctor">Meet all doctors ↗</Link>} />
        {doctors.length ? <div className="doctor-directory-grid">{doctors.slice(0, 3).map(doctor => <Link className="doctor-directory-card" to={`/doctors/${doctor.id}`} key={doctor.id}>
          <div className="doctor-directory-image"><img src={imageUrl(doctor.image, 650)} alt={doctor.name} /></div>
          <div className="doctor-directory-copy">
            <span className="eyebrow">{doctor.field}</span>
            <h2>{doctor.name}</h2>
            <p className="doctor-directory-title">{doctor.title}</p>
            <div className="doctor-directory-meta"><span>{doctor.experience} experience</span><strong>View profile ↗</strong></div>
          </div>
        </Link>)}</div> : <EmptyState title="Our care team is growing" text="Doctors added by the clinic will appear here." />}
      </section>

      <section className="branches-section">
        <SectionTitle eyebrow={copy.branchesEyebrow} title={copy.branchesTitle} text={copy.branchesDescription} />
        {branches.length ? <div className="branch-grid">{branches.map((branch, index) => <article className="branch-card" key={branch.id}>
          <div className="branch-map" aria-hidden="true">⌖<span>{String(index + 1).padStart(2, '0')}</span></div>
          <h3>{branch.name}</h3>
          <p>{branch.address}<br />{branch.hours}</p>
          <div className="branch-card-actions">
            {branch.phone && <a className="text-link" href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`}>Call {branch.phone}</a>}
            {branch.mapUrl && <a href={branch.mapUrl} target="_blank" rel="noreferrer" className="text-link">Directions ↗</a>}
          </div>
        </article>)}</div> : <EmptyState title="No clinic locations yet" text="Clinic locations added by the team will appear here." />}
      </section>

      <section className="about-cta">
        <div><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h2>Let’s find care that feels right for you.</h2><p>Start with a conversation. We’ll help you choose a practical next step.</p></div>
        <Link className="button button-light" to="/book">Book an appointment <span>↗</span></Link>
      </section>
    </main>
    <Footer />
  </>
}
