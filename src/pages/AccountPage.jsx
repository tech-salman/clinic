import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { currency } from '../data/clinicData'
import { Icon, Badge, Field, EmptyState } from '../components/shared'
import { patientIdentifier } from '../data/patientIdentifier'
import { PrescriptionCenter } from './PrescriptionCenter'

export function AccountPage({ user, onSignOut, onUpdateUser, appointments, orders, prescriptions = [], clinicSettings, onAppointmentStatusChange }) {
  const [accountNavOpen, setAccountNavOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const tab = location.pathname.split('/')[2] || 'overview'
  if (!user || user.role !== 'Patient') return <Navigate to="/login" replace />
  const links = [['Overview', '/account', '◫'], ['My appointments', '/account/appointments', '▦'], ['Prescriptions & reports', '/account/records', '▤'], ['Invoices', '/account/invoices', '▧'], ['My orders', '/account/orders', '▣'], ['Profile', '/account/profile', '♙']]
  const siteLinks = [['Home', '/', '⌂'], ['About', '/about', '◌'], ['Services', '/services', '✳'], ['Shop', '/shop', '▣'], ['Journal', '/blog', '▧']]
  const title = links.find(([, path]) => path.endsWith(tab) || (tab === 'overview' && path === '/account'))?.[0] || 'Overview'
  const displayName = user.name?.trim() || user.email
  const initials = displayName?.split(/[\s@._-]+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'U'
  return <div className="portal-shell"><aside className="portal-sidebar"><div className="portal-sidebar-top"><Link to="/" className="brand"><span className="brand-mark">n</span><span>nourish<span className="brand-dot">.</span><small>PATIENT PORTAL</small></span></Link><button type="button" className="account-menu-toggle" aria-label={accountNavOpen ? 'Close account navigation' : 'Open account navigation'} aria-expanded={accountNavOpen} aria-controls="account-navigation" onClick={() => setAccountNavOpen(open => !open)}><span aria-hidden="true">{accountNavOpen ? '×' : '☰'}</span></button></div><div className="portal-user"><span>{initials}</span><div><strong>{displayName}</strong><small>Patient account</small></div></div><nav id="account-navigation" className={accountNavOpen ? 'portal-nav-open' : ''} onClick={() => setAccountNavOpen(false)}>{links.map(([label, path, icon]) => <Link key={label} to={path} className={(path === '/account' ? tab === 'overview' : location.pathname === path) ? 'portal-link selected' : 'portal-link'}><Icon>{icon}</Icon>{label}</Link>)}<div className="portal-site-links"><span className="portal-menu-heading">Explore the website</span>{siteLinks.map(([label, path, icon]) => <Link key={label} to={path} className="portal-link portal-site-link"><Icon>{icon}</Icon>{label}</Link>)}</div></nav><button onClick={() => { onSignOut(); navigate('/') }} className="portal-signout">↪ Sign out</button><Link className="portal-back" to="/">← Back to website</Link></aside><main className="portal-main"><div className="portal-topbar"><div><span className="eyebrow">YOUR NOURISH SPACE</span><h1>{title}</h1></div><button className="icon-button" aria-label="Notifications">♧<i></i></button></div><AccountContent tab={tab} user={user} orders={orders} appointments={appointments} prescriptions={prescriptions} clinicSettings={clinicSettings} onUpdateUser={onUpdateUser} onAppointmentStatusChange={onAppointmentStatusChange} /></main></div>
}

function AccountContent({ tab, user, orders, appointments, prescriptions, clinicSettings, onUpdateUser, onAppointmentStatusChange }) {
  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState(() => ({ name: user.name || '', email: user.email || '', phone: user.phone || '', address: user.address || '' }))
  const upcoming = appointments.filter(item => ['Confirmed', 'Pending'].includes(item.status)).sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || ''))
  const past = appointments.filter(item => ['Completed', 'Cancelled'].includes(item.status))
  const paidOrders = orders.filter(order => order.paymentStatus === 'Paid' || order.status === 'Paid')
  const saveProfile = () => {
    onUpdateUser({ name: profile.name.trim(), phone: profile.phone.trim(), address: profile.address.trim() })
    setEditing(false)
  }
  if (tab === 'appointments') return <><div className="portal-actions"><p>Your care, all in one place.</p><Link className="button button-primary" to="/book">Book a visit <span>↗</span></Link></div><div className="portal-card"><h2>Upcoming</h2>{upcoming.length ? upcoming.map(item => <AppointmentRow key={item.id} item={item} onCancel={() => onAppointmentStatusChange(item.id, 'Cancelled')} />) : <EmptyState title="No upcoming appointments" text="Appointments you book will appear here." action={<Link className="button button-primary" to="/book">Book a visit</Link>} />}</div><div className="portal-card"><h2>Past visits</h2>{past.length ? past.map(item => <div className="simple-list-row" key={item.id}><div><strong>{item.service}</strong><span>{item.date} · {item.doctor}</span></div><Badge tone={item.status === 'Cancelled' ? 'red' : 'grey'}>{item.status}</Badge></div>) : <p className="muted">Completed appointments will appear here.</p>}</div></>
  if (tab === 'records') return <PrescriptionCenter patient={{ ...user, patientId: user.patientId || patientIdentifier(user.email) }} appointments={appointments} prescriptions={prescriptions} clinicSettings={clinicSettings} />
  if (tab === 'invoices') return <div className="portal-card"><h2>Your invoices</h2>{paidOrders.length ? paidOrders.map(order => <div className="simple-list-row" key={order.id}><div className="grow"><strong>Order #{order.id}</strong><span>{order.date} · {currency(order.total)}</span></div><Badge>Paid</Badge><Link className="button button-outline" to={`/order/${order.id}`}>View order</Link></div>) : <EmptyState title="No paid invoices" text="Invoices for completed payments will appear here." />}</div>
  if (tab === 'orders') return <div className="portal-card"><h2>Recent orders</h2>{orders.length ? orders.map(order => <div className="simple-list-row" key={order.id}><div className="grow"><strong>#{order.id}</strong><span>{order.items.map(item => `${item.quantity} × ${item.name}`).join(', ')} · {order.date} · {currency(order.total)}</span></div><Badge>{order.status}</Badge><Link className="button button-outline" to={`/order/${order.id}`}>Track order ↗</Link></div>) : <EmptyState title="No orders yet" text="Orders placed with this account will appear here." action={<Link className="button button-primary" to="/shop">Visit the shop</Link>} />}</div>
  if (tab === 'profile') return <div className="portal-card profile-edit"><div className="card-heading"><div><h2>Your details</h2><p>Only details saved to your account are shown.</p></div><button className="button button-outline" onClick={() => editing ? saveProfile() : setEditing(true)}>{editing ? 'Save changes ✓' : 'Edit details'}</button></div><div className="form-grid"><Field label="Full name" value={profile.name} onChange={value => setProfile(current => ({ ...current, name: value }))} disabled={!editing} /><Field label="Email" type="email" value={profile.email} onChange={() => {}} disabled /></div><div className="form-grid"><Field label="Phone number" value={profile.phone} onChange={value => setProfile(current => ({ ...current, phone: value }))} disabled={!editing} placeholder="Add a phone number" /><Field label="Address" value={profile.address} onChange={value => setProfile(current => ({ ...current, address: value }))} disabled={!editing} placeholder="Add an address" /></div></div>
  return <AccountOverview user={user} upcoming={upcoming} past={past} orders={orders} paidOrders={paidOrders} prescriptions={prescriptions} />
}

function AccountOverview({ user, upcoming, past, orders, paidOrders, prescriptions }) {
  const recentOrders = orders.slice(0, 2)
  const recentInvoices = paidOrders.slice(0, 2)
  const recentAppointments = upcoming.slice(0, 2)
  const recentPastAppointments = past.slice(0, 2)
  const profileDetails = [
    ['Name', user.name?.trim() || 'Not added'],
    ['Email', user.email || 'Not added'],
    ['Phone', user.phone?.trim() || 'Not added'],
    ['Address', user.address?.trim() || 'Not added'],
  ]

  return <>
    <div className="welcome-panel"><div><span className="eyebrow">ACCOUNT OVERVIEW</span><h2>{user.name?.trim() ? `Welcome, ${user.name.split(' ')[0]}.` : 'Welcome.'}</h2><p>Your account activity and upcoming care.</p></div><span className="welcome-illustration">✳</span></div>
    <div className="account-overview-stats">
      <div className="portal-card account-overview-stat"><span className="eyebrow">UPCOMING VISITS</span><strong>{upcoming.length}</strong><Link to="/account/appointments">View appointments ↗</Link></div>
      <div className="portal-card account-overview-stat"><span className="eyebrow">PAST VISITS</span><strong>{past.length}</strong><Link to="/account/appointments">Visit history ↗</Link></div>
      <div className="portal-card account-overview-stat"><span className="eyebrow">ORDERS</span><strong>{orders.length}</strong><Link to="/account/orders">View orders ↗</Link></div>
      <div className="portal-card account-overview-stat"><span className="eyebrow">PAID INVOICES</span><strong>{paidOrders.length}</strong><Link to="/account/invoices">View invoices ↗</Link></div>
    </div>
    <div className="account-overview-grid">
      <section className="portal-card account-overview-card">
        <div className="card-heading"><div><h2>Appointments</h2><p>{upcoming.length} upcoming · {past.length} past</p></div><Link className="text-link" to="/account/appointments">View all →</Link></div>
        {recentAppointments.length ? recentAppointments.map(item => <div className="account-overview-item" key={item.id}><div><strong>{item.service}</strong><span>{item.date} · {item.time} · {item.doctor}</span></div><Badge>{item.status}</Badge></div>) : <p className="account-overview-empty">No upcoming appointments. Book a visit to see it here.</p>}
        {recentPastAppointments.length > 0 && <><h3 className="account-overview-subheading">Recent past visits</h3>{recentPastAppointments.map(item => <div className="account-overview-item" key={item.id}><div><strong>{item.service}</strong><span>{item.date} · {item.doctor}</span></div><Badge tone={item.status === 'Cancelled' ? 'red' : 'grey'}>{item.status}</Badge></div>)}</>}
        <Link className="button button-outline account-overview-action" to="/book">Book an appointment</Link>
      </section>
      <section className="portal-card account-overview-card">
        <div className="card-heading"><div><h2>Recent orders</h2><p>Orders placed with your account.</p></div><Link className="text-link" to="/account/orders">View all →</Link></div>
        {recentOrders.length ? recentOrders.map(order => <div className="account-overview-item" key={order.id}><div><strong>#{order.id} · {currency(order.total)}</strong><span>{order.items.map(item => item.name).join(', ')} · {order.date}</span></div><Badge>{order.status}</Badge></div>) : <p className="account-overview-empty">No orders yet.</p>}
        <Link className="button button-outline account-overview-action" to="/shop">Browse the shop</Link>
      </section>
      <section className="portal-card account-overview-card">
        <div className="card-heading"><div><h2>Invoices</h2><p>Paid orders and their payment details.</p></div><Link className="text-link" to="/account/invoices">View all →</Link></div>
        {recentInvoices.length ? recentInvoices.map(order => <div className="account-overview-item" key={order.id}><div><strong>Order #{order.id} · {currency(order.total)}</strong><span>{order.date}</span></div><Link className="text-link" to={`/order/${order.id}`}>View ↗</Link></div>) : <p className="account-overview-empty">No paid invoices yet.</p>}
      </section>
      <section className="portal-card account-overview-card">
        <div className="card-heading"><div><h2>Prescriptions & reports</h2><p>Documents shared by your care team.</p></div><Link className="text-link" to="/account/records">Open records →</Link></div>
        {prescriptions.length ? prescriptions.slice(0, 2).map(item => <div className="account-overview-item" key={item.id}><div><strong>Prescription #{item.id}</strong><span>{item.doctorName} · {item.issueDate}</span></div><Badge tone={item.type === 'Uploaded Prescription' ? 'blue' : 'green'}>{item.status || 'Issued'}</Badge></div>) : <p className="account-overview-empty">Prescriptions shared after consultations will appear here.</p>}
      </section>
      <section className="portal-card account-overview-card">
        <div className="card-heading"><div><h2>Your profile</h2><p>Details saved to your account.</p></div><Link className="text-link" to="/account/profile">Edit profile →</Link></div>
        <dl className="account-profile-details">{profileDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <section className="portal-card account-overview-card quick-card">
        <span className="eyebrow">YOUR NEXT STEP</span><h2>How can we help?</h2>
        <Link to="/book" className="quick-link"><span>✳</span><strong>Book an appointment</strong>↗</Link>
        <Link to="/shop" className="quick-link"><span>▣</span><strong>Browse the wellness shop</strong>↗</Link>
      </section>
    </div>
  </>
}

function AppointmentRow({ item, onCancel }) {
  return <div className="appointment-row"><div className="date-block"><strong>{item.date.split(' ')[1]?.replace(',', '') || item.date}</strong><span>{item.date.split(' ')[0]}</span></div><div className="appointment-info"><Badge>{item.status}</Badge><h3>{item.service}</h3><p>{item.doctor} · {item.time} · {item.type}</p></div><div className="row-actions"><button className="text-link danger-link" onClick={onCancel}>Cancel</button></div></div>
}
