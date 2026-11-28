import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { currency, imageUrl } from '../data/clinicData'
import { Header, Footer, Button, Field, EmptyState } from '../components/shared'
import { useClinicContent } from '../context/ContentContext'

export function BookingPage({ user, onNotice, onSaveAppointment }) {
  const navigate = useNavigate()
  const { content } = useClinicContent()
  const { branches, services, doctors } = content
  const copy = content.pages.booking
  const params = new URLSearchParams(window.location.search)
  const [step, setStep] = useState(1)
  const [booking, setBooking] = useState({ type: 'In person', branch: branches[0]?.name || '', service: services.find(item => item.name === params.get('service'))?.name || services[0]?.name || '', doctor: doctors.find(item => item.id === params.get('doctor'))?.id || doctors[0]?.id || '', date: '', time: '', name: user?.name || '', email: user?.email || '', phone: '' })
  const [loading, setLoading] = useState(false)
  const activeBranch = branches.some(branch => branch.name === booking.branch) ? booking.branch : branches[0]?.name || ''
  const activeService = services.some(service => service.name === booking.service) ? booking.service : services[0]?.name || ''
  const activeDoctor = doctors.some(doctor => doctor.id === booking.doctor) ? booking.doctor : doctors[0]?.id || ''
  const chosenService = services.find(item => item.name === activeService)
  const slots = ['09:00 AM', '10:30 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM']
  const update = (key, value) => setBooking(current => ({ ...current, [key]: value }))
  const finish = event => {
    event.preventDefault()
    if (!chosenService || !doctors.length || (booking.type === 'In person' && !branches.length)) {
      onNotice('Booking is unavailable until services, clinicians and locations are configured.')
      return
    }
    setLoading(true)
    setTimeout(() => {
      const id = `NC-${Date.now().toString().slice(-6)}`
      const doctorName = doctors.find(item => item.id === activeDoctor)?.name || doctors[0]?.name || ''
      const confirmedBooking = { ...booking, branch: activeBranch, service: activeService, doctor: doctorName, id, doctorId: activeDoctor, doctorName, email: booking.email.trim().toLowerCase(), dateISO: booking.date, date: new Date(`${booking.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }), status: 'Confirmed', createdAt: new Date().toISOString() }
      sessionStorage.setItem('nourish-booking', JSON.stringify({ ...confirmedBooking, servicePrice: chosenService.price }))
      try {
        onSaveAppointment(confirmedBooking)
      } catch {
        onNotice('Your appointment could not be saved. Please try again.')
        setLoading(false)
        return
      }
      setLoading(false)
      navigate(`/book?confirmed=${id}`)
      setStep(5)
    }, 700)
  }
  const confirmed = new URLSearchParams(window.location.search).has('confirmed')
  return <><Header /><main className="booking-page"><div className="booking-top"><span className="eyebrow">{copy.eyebrow}</span><h1>{copy.title}<br /><em>{copy.accent}</em></h1><p>{copy.description}</p></div>{confirmed || step === 5 ? <BookingConfirmation /> : !services.length || !doctors.length || (booking.type === 'In person' && !branches.length) ? <EmptyState title="Booking is not available yet" text="Please check back after the clinic adds services, clinicians and locations." /> : <div className="booking-card"><div className="booking-steps">{['Visit', 'Care', 'Time', 'You'].map((label, index) => <div key={label} className={step >= index + 1 ? 'booking-step active' : 'booking-step'}><span>{step > index + 1 ? '✓' : `0${index + 1}`}</span><small>{label}</small></div>)}</div><form onSubmit={finish}><div className="booking-content">
    {step === 1 && <><span className="eyebrow">01 · HOW WOULD YOU LIKE TO MEET?</span><h2>Choose your kind of visit.</h2><div className="choice-grid">{['In person', 'Online'].map(type => <button type="button" key={type} className={booking.type === type ? 'choice-card selected' : 'choice-card'} onClick={() => update('type', type)}><span className="choice-icon">{type === 'Online' ? '⌁' : '⌖'}</span><strong>{type}</strong><small>{type === 'Online' ? 'Meet with your clinician from anywhere.' : 'Come in and settle into one of our clinics.'}</small><span className="choice-check">{booking.type === type ? '✓' : ''}</span></button>)}</div></>}
    {step === 2 && <><span className="eyebrow">02 · YOUR CARE</span><h2>Let’s find the right fit.</h2><div className="form-grid">{booking.type === 'In person' && <div className="field"><label>Clinic location</label><select value={activeBranch} onChange={e => update('branch', e.target.value)}>{branches.map(branch => <option key={branch.id} value={branch.name}>{branch.name}</option>)}</select></div>}<div className="field"><label>Service</label><select value={activeService} onChange={e => update('service', e.target.value)}>{services.map(service => <option key={service.id || service.name}>{service.name}</option>)}</select></div><div className="field field-wide"><label>Your clinician</label><div className="doctor-options">{doctors.map(doctor => <button type="button" key={doctor.id} onClick={() => update('doctor', doctor.id)} className={activeDoctor === doctor.id ? 'doctor-option chosen' : 'doctor-option'}><img src={imageUrl(doctor.image, 100)} alt="" /><span><strong>{doctor.name}</strong><small>{doctor.title}</small></span><span>{activeDoctor === doctor.id ? '✓' : '○'}</span></button>)}</div></div></div></>}
    {step === 3 && <><span className="eyebrow">03 · PICK A MOMENT</span><h2>When feels good?</h2><div className="field"><label>Choose a date</label><input type="date" min={new Date().toISOString().slice(0, 10)} required value={booking.date} onChange={e => update('date', e.target.value)} /></div><div className="slot-label"><label>Available times</label><span>{booking.date ? 'A few good times to choose from' : 'Choose a date to see available times'}</span></div><div className="slot-grid">{slots.map((time, index) => <button type="button" key={time} disabled={!booking.date || index === 2} onClick={() => update('time', time)} className={booking.time === time ? 'time-slot selected' : 'time-slot'}>{time}{index === 2 && <small>Booked</small>}</button>)}</div></>}
    {step === 4 && <><span className="eyebrow">04 · ALMOST THERE</span><h2>A few details, then you’re all set.</h2><div className="form-grid"><Field label="Full name" required value={booking.name} onChange={v => update('name', v)} placeholder="Your name" /><Field label="Email address" type="email" required value={booking.email} onChange={v => update('email', v)} placeholder="you@example.com" /><Field label="Phone number" required value={booking.phone} onChange={v => update('phone', v)} placeholder="+971 50 000 0000" /></div><div className="booking-summary"><div><span>Your visit</span><strong>{activeService} · {booking.type}</strong></div><div><span>When</span><strong>{booking.date} at {booking.time}</strong></div><div><span>Consultation fee</span><strong>{currency(chosenService?.price || 0)} <small>· Demo payment at clinic</small></strong></div></div></>}
  </div><div className="booking-footer">{step > 1 && <button className="button button-text" type="button" onClick={() => setStep(step - 1)}>← Back</button>}{step < 4 ? <Button type="button" disabled={step === 3 && !booking.time} onClick={() => setStep(step + 1)}>Continue <span>→</span></Button> : <Button disabled={loading}>{loading ? 'Confirming…' : 'Confirm appointment'} <span>↗</span></Button>}</div></form></div>}</main><Footer /></>
}

export function BookingConfirmation() {
  let booking = {}
  try { booking = JSON.parse(sessionStorage.getItem('nourish-booking') || '{}') } catch (error) { console.warn('Could not read the saved booking.', error) }
  if (!booking.id) return <div className="booking-confirm"><span className="eyebrow">BOOKING DETAILS UNAVAILABLE</span><h2>No saved booking found.</h2><p>Please start a new booking to choose a time.</p><Link to="/book" className="button button-primary">Start booking <span>↗</span></Link></div>
  return <div className="booking-confirm"><span className="success-check">✓</span><span className="eyebrow">YOU’RE ALL SET</span><h2>Your time is yours.</h2><p>Your appointment is saved to this demo. You can review its latest status in your patient portal.</p><div className="booking-summary"><div><span>Confirmation</span><strong>#{booking.id}</strong></div><div><span>Service</span><strong>{booking.service}</strong></div><div><span>Date & time</span><strong>{booking.date} · {booking.time}</strong></div><div><span>Clinician</span><strong>{booking.doctorName}</strong></div></div><Link to="/account/appointments" className="button button-primary">Go to patient portal <span>↗</span></Link></div>
}
