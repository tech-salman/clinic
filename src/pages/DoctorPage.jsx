import { Link, useParams } from 'react-router-dom'
import { imageUrl } from '../data/clinicData'
import { Header, Footer, NotFound } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function DoctorPage() {
  const { id } = useParams()
  const { content } = useClinicContent()
  const doctor = content.doctors.find(item => item.id === id)
  if (!doctor) return <NotFound />
  const locations = doctor.branches?.split('·').map(location => location.trim()).filter(Boolean) || []

  return <>
    <Header />
    <main className="standard-page doctor-profile-page">
      <div className="doctor-profile-breadcrumb"><Link to="/doctor">← All doctors</Link><span>{doctor.name}</span></div>
      <section className="doctor-profile">
        <div className="profile-photo">
          <img src={imageUrl(doctor.image, 900)} alt={doctor.name} />
          <span className="profile-photo-caption">NOURISH CARE TEAM</span>
        </div>
        <div className="profile-copy">
          <span className="eyebrow">{doctor.field || 'MEET YOUR CARE TEAM'}</span>
          <h1>{doctor.name}</h1>
          <p className="profile-title">{doctor.title}</p>
          <p>{doctor.bio}</p>
          <div className="doctor-profile-highlights">
            <div><span>EXPERIENCE</span><strong>{doctor.experience || 'Not listed'}</strong></div>
            <div><span>SPECIALTY</span><strong>{doctor.field || 'Not listed'}</strong></div>
          </div>
          <Link className="button button-primary" to={`/book?doctor=${doctor.id}`}>Book an appointment <span>↗</span></Link>
        </div>
      </section>

      <section className="doctor-profile-information">
        <div><span className="eyebrow">QUALIFICATIONS</span><h2>Training and credentials.</h2><p>{doctor.qualifications || 'Not listed.'}</p></div>
        <div><span className="eyebrow">CARE LOCATIONS</span><h2>Available at.</h2>{locations.length ? <div className="doctor-location-tags">{locations.map(location => <span key={location}>⌖ {location}</span>)}</div> : <p>Not listed.</p>}</div>
      </section>

      <section className="doctor-profile-cta">
        <div><span className="eyebrow">YOUR NEXT STEP</span><h2>Ready to talk with {doctor.name}?</h2><p>Choose an appointment time that works for you.</p></div>
        <Link className="button button-light" to={`/book?doctor=${doctor.id}`}>Book an appointment <span>↗</span></Link>
      </section>
    </main>
    <Footer />
  </>
}
