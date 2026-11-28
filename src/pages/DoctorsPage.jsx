import { useState } from 'react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../data/clinicData'
import { EmptyState, Footer, Header, PageIntro } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function DoctorsPage() {
  const { content } = useClinicContent()
  const [query, setQuery] = useState('')
  const [selectedField, setSelectedField] = useState('All')
  const fields = [...new Set(content.doctors.map(doctor => doctor.field).filter(Boolean))]
  const activeField = fields.includes(selectedField) ? selectedField : 'All'
  const normalizedQuery = query.trim().toLowerCase()
  const visibleDoctors = content.doctors.filter(doctor => {
    const matchesField = activeField === 'All' || doctor.field === activeField
    const searchable = [doctor.name, doctor.title, doctor.field, doctor.bio, doctor.qualifications, doctor.branches].filter(Boolean).join(' ').toLowerCase()
    return matchesField && (!normalizedQuery || searchable.includes(normalizedQuery))
  })

  return <>
    <Header />
    <main className="standard-page doctors-directory">
      <PageIntro
        eyebrow="MEET YOUR CARE TEAM"
        title="Find your doctor."
        text="Meet our clinicians and explore the care they provide. Choose a doctor to learn more about their experience and specialties."
      />
      <div className="doctor-directory-summary">
        <div><strong>{content.doctors.length}</strong><span>{content.doctors.length === 1 ? 'clinician' : 'clinicians'}</span></div>
        <div><strong>{fields.length}</strong><span>{fields.length === 1 ? 'specialty' : 'specialties'}</span></div>
        <Link className="text-link" to="/book">Book an appointment ↗</Link>
      </div>
      {content.doctors.length > 0 && <div className="doctor-directory-controls">
        <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search doctors" placeholder="Search by name, specialty or location" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="doctor-field-filters" role="group" aria-label="Filter doctors by specialty">
          {['All', ...fields].map(field => <button type="button" className={activeField === field ? 'chip active' : 'chip'} key={field} aria-pressed={activeField === field} onClick={() => setSelectedField(field)}>{field}</button>)}
        </div>
        <p className="doctor-directory-result-count" aria-live="polite">{visibleDoctors.length} {visibleDoctors.length === 1 ? 'doctor' : 'doctors'}</p>
      </div>}
      {visibleDoctors.length ? <div className="doctor-directory-grid">
        {visibleDoctors.map(doctor => <Link className="doctor-directory-card" to={`/doctors/${doctor.id}`} key={doctor.id}>
          <div className="doctor-directory-image"><img src={imageUrl(doctor.image, 650)} alt={doctor.name} /></div>
          <div className="doctor-directory-copy">
            <span className="eyebrow">{doctor.field || 'Care team'}</span>
            <h2>{doctor.name}</h2>
            <p className="doctor-directory-title">{doctor.title}</p>
            <p className="doctor-directory-bio">{doctor.bio}</p>
            <div className="doctor-directory-details">
              {doctor.qualifications && <span><strong>QUALIFICATIONS</strong>{doctor.qualifications}</span>}
              {doctor.branches && <span><strong>AVAILABLE AT</strong>{doctor.branches}</span>}
            </div>
            <div className="doctor-directory-meta"><span>{doctor.experience ? `${doctor.experience} experience` : 'Meet the care team'}</span><strong>View profile ↗</strong></div>
          </div>
        </Link>)}
      </div> : content.doctors.length ? <EmptyState title="No matching doctors" text="Try another search or specialty." action={<button className="button button-primary" onClick={() => { setQuery(''); setSelectedField('All') }}>Clear filters</button>} /> : <EmptyState title="No doctors available" text="Our care team will appear here when doctors are added." />}
    </main>
    <Footer />
  </>
}
