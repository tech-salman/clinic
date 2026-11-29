import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { adminSections, adminPageData, pageDescriptions, currency } from '../data/clinicData'
import { Icon, Badge, AdminTable, EmptyState } from '../components/shared'
import { ContentManagerPage } from './ContentManagerPage'
import { AdminRecordForm } from './AdminRecordForm'
import { patientIdentifier } from '../data/patientIdentifier'
import { PrescriptionCenter } from './PrescriptionCenter'

const appointmentStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled']
const orderStatuses = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled']
const paymentStatuses = ['Pending', 'Paid', 'Refunded']
const collectionAddShortcuts = {
  doctors: { section: 'doctors', label: 'doctor' },
  branches: { section: 'branches', label: 'branch' },
  products: { section: 'products', label: 'product' },
  blog: { section: 'posts', label: 'journal post' },
}
const customerLabel = record => record.name?.trim() || record.customer?.trim() || record.email || 'Name not provided'
const collectPatients = (users, appointments, orders) => {
  const records = new Map(users.filter(account => account.role === 'Patient').map(account => [account.email?.toLowerCase(), account]))
  ;[...appointments, ...orders].forEach(record => {
    const email = record.email?.trim().toLowerCase()
    if (email && !records.has(email)) records.set(email, { email, name: record.name || record.customer || '', role: 'Patient' })
  })
  return [...records.values()].filter(account => account.email)
}
const doctorHasPatient = (patientEmail, doctor, appointments, doctors) => {
  const accountDoctor = doctors.find(item => item.name?.toLowerCase() === doctor.name?.toLowerCase() || item.id === doctor.doctorId)
  return appointments.some(item => item.email?.toLowerCase() === patientEmail?.toLowerCase()
    && (item.doctorEmail?.toLowerCase() === doctor.email?.toLowerCase()
      || item.doctorId && item.doctorId === accountDoctor?.id
      || item.doctor?.toLowerCase() === doctor.name?.toLowerCase()
      || item.doctorName?.toLowerCase() === doctor.name?.toLowerCase()))
}
const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const dateKeyFromValue = value => {
  if (typeof value !== 'string' || !value) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? '' : localDateKey(parsed)
}
const orderDateKey = order => {
  if (order.createdAt) {
    const createdAt = new Date(order.createdAt)
    if (!Number.isNaN(createdAt.getTime())) return localDateKey(createdAt)
  }
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(order.date || '')
  return match ? localDateKey(new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]))) : dateKeyFromValue(order.date)
}

export function AdminPage({ user, onSignOut, inventory, appointments, orders, users, auditLogs, prescriptions, content, onContentChange, onAppointmentStatusChange, onOrderStatusChange, onPaymentStatusChange, onInventoryChange, onCreatePatient, onUpdatePatient, onRemovePatient, onCreateStaff, onUpdateStaff, onRemoveStaff, onCreateAppointment, onUpdateAppointment, onRemoveAppointment, onCreateOrder, onUpdateOrder, onRemoveOrder, onUpdatePayment, onRemovePayment, onCreatePrescription, onUpdatePrescription }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [search, setSearch] = useState('')
  if (!user || user.role === 'Patient') return <Navigate to="/login" replace />
  const role = user.role
  const permissions = {
    Doctor: ['Overview', 'Appointments', 'Patients'],
    Receptionist: ['Overview', 'Appointments', 'Patients', 'Doctors & schedules', 'Branches'],
    'Store Manager': ['Overview', 'Products', 'Inventory', 'Orders'],
    Admin: adminSections.map(item => item[0]),
  }
  const allowed = permissions[role] || permissions.Admin
  const links = adminSections.filter(([label]) => allowed.includes(label))
  const sidebarLinks = links.filter(([label]) => label !== 'Settings')
  const current = links.find(([, path]) => path === '/admin' ? location.pathname === path : location.pathname.startsWith(path)) || links[0]
  const path = location.pathname.replace('/admin', '').split('/')[1] || 'dashboard'
  const patientDetailRoute = location.pathname.startsWith('/admin/patients/')
  let patientDetailEmail = ''
  if (patientDetailRoute) {
    try { patientDetailEmail = decodeURIComponent(location.pathname.slice('/admin/patients/'.length)).toLowerCase() } catch { patientDetailEmail = '' }
  }
  const patientRecords = collectPatients(users, appointments, orders)
  const selectedPatient = patientRecords.find(item => item.email?.toLowerCase() === patientDetailEmail)
  const selectedPatientAppointments = appointments.filter(item => item.email?.toLowerCase() === patientDetailEmail)
  const selectedPatientAllowed = role === 'Admin' || (role === 'Doctor' && doctorHasPatient(patientDetailEmail, user, selectedPatientAppointments, content.doctors))
  const contentQuery = new URLSearchParams(location.search)
  const collectionShortcut = role === 'Admin' ? collectionAddShortcuts[path] : null
  const canAccess = location.pathname === '/admin' || location.pathname === '/admin/dashboard' || links.some(([, href]) => href === location.pathname) || (patientDetailRoute && selectedPatientAllowed && Boolean(selectedPatient))
  if (!canAccess) return <Navigate to={links[0]?.[1] || '/login'} replace />
  return <div className={`admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className={`admin-sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
      <Link to="/" className="brand"><span className="brand-mark">n</span><span>{content.settings.brandLabel || 'nourish.'}<small>CLINIC CONSOLE</small></span></Link>
      <div className="admin-workspace"><span className="workspace-mark">N</span><div><strong>{content.settings.clinicName}</strong><small>Browser-local workspace</small></div><span>⌄</span></div>
      <span className="sidebar-label">WORKSPACE</span>
      <nav>{sidebarLinks.map(([label, href, icon]) => <Link key={href} to={href} title={collapsed ? label : ''} className={current[1] === href ? 'admin-link selected' : 'admin-link'}><Icon>{icon}</Icon><span>{label}</span>{label === 'Inventory' && <i className="nav-alert" />}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="admin-profile"><span>{user.name?.trim() ? user.name.split(' ').map(part => part[0]).join('') : user.email?.[0]?.toUpperCase() || role[0]}</span><div><strong>{user.name?.trim() || user.email}</strong><small>{role}</small></div><button onClick={onSignOut} title="Sign out">↪</button></div><Link to="/" className="portal-back">← Visit public site</Link></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><button className="sidebar-toggle" onClick={() => { setCollapsed(!collapsed); setMobileMenu(!mobileMenu) }} aria-label="Toggle sidebar">☰</button><div className="admin-breadcrumb">Workspace <span>/</span> <strong>{current[0]}</strong></div><div className="admin-top-actions"><label className="admin-search"><span>⌕</span><input placeholder="Search this section..." value={search} onChange={event => setSearch(event.target.value)} /></label><span className="admin-today">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</span></div></header>
      <div className="admin-content">
        <div className="admin-page-heading"><div><span className="eyebrow">{content.settings.clinicName.toUpperCase()} · {role.toUpperCase()}</span><h1>{current[0]}</h1><p>{pageDescriptions[path] || 'Live records stored in this browser.'}</p></div>{path === 'appointments' && role !== 'Admin' ? <Link className="button button-primary" to="/book">+ New appointment</Link> : collectionShortcut && <Link className="button button-primary" to={`/admin/content?section=${collectionShortcut.section}&action=add`}>+ Add {collectionShortcut.label}</Link>}</div>
        {path === 'dashboard'
          ? <AdminDashboard role={role} appointments={appointments} orders={orders} inventory={inventory} users={users} auditLogs={auditLogs} content={content} />
          : path === 'content'
            ? <ContentManagerPage key={location.search} initialSection={contentQuery.get('section')} initialAction={contentQuery.get('action')} content={content} onContentChange={onContentChange} />
            : patientDetailRoute && selectedPatient
              ? <AdminPatientRecord key={selectedPatient.email} patient={{ ...selectedPatient, patientId: selectedPatient.patientId || patientIdentifier(selectedPatient.email) }} appointments={selectedPatientAppointments} orders={orders.filter(item => item.email?.toLowerCase() === patientDetailEmail)} prescriptions={prescriptions.filter(item => item.patientEmail?.toLowerCase() === patientDetailEmail)} doctors={content.doctors} user={user} clinicSettings={content.settings} onSavePrescription={onCreatePrescription} onUpdatePrescription={onUpdatePrescription} />
              : <AdminSection key={path} path={path} role={role} user={user} activeEmail={user.email} search={search} inventory={inventory} appointments={appointments} orders={orders} users={users} auditLogs={auditLogs} content={content} onAppointmentStatusChange={onAppointmentStatusChange} onOrderStatusChange={onOrderStatusChange} onPaymentStatusChange={onPaymentStatusChange} onInventoryChange={onInventoryChange} onCreatePatient={onCreatePatient} onRemovePatient={onRemovePatient} onCreateStaff={onCreateStaff} onRemoveStaff={onRemoveStaff} onCreateAppointment={onCreateAppointment} onRemoveAppointment={onRemoveAppointment} onCreateOrder={onCreateOrder} onRemoveOrder={onRemoveOrder} onRemovePayment={onRemovePayment} onUpdatePatient={onUpdatePatient} onUpdateStaff={onUpdateStaff} onUpdateAppointment={onUpdateAppointment} onUpdateOrder={onUpdateOrder} onUpdatePayment={onUpdatePayment} />}
      </div>
    </main>
  </div>
}

function AdminPatientRecord({ patient, appointments, orders, prescriptions, doctors, user, clinicSettings, onSavePrescription, onUpdatePrescription }) {
  const [tab, setTab] = useState('prescriptions')
  const linkedDoctors = user.role === 'Doctor' && !doctors.some(item => item.name?.toLowerCase() === user.name?.toLowerCase())
    ? [...doctors, { id: user.doctorId || `staff-${user.email}`, name: user.name || user.email, title: user.title || 'Doctor', qualifications: user.qualifications || 'Clinician', field: user.specialty || 'General consultation' }]
    : doctors
  const tabs = ['Profile', 'Appointment History', 'Notes', 'Reports', 'Prescriptions', 'Orders']
  const appointmentRows = appointments.map(item => [item.id, item.service, item.doctor, `${item.date} · ${item.time}`, <Badge key={item.id} tone={item.status === 'Completed' ? 'grey' : 'green'}>{item.status}</Badge>])
  const orderRows = orders.map(item => [item.id, item.date, (item.items || []).map(product => `${product.quantity} × ${product.name}`).join(', '), currency(item.total), <Badge key={item.id}>{item.status}</Badge>])
  return <section className="patient-record-page">
    <div className="patient-record-summary admin-panel">
      <div><span className="eyebrow">PATIENT RECORD · {patient.patientId}</span><h2>{customerLabel(patient)}</h2><p>{patient.email}{patient.phone ? ` · ${patient.phone}` : ''}</p></div>
      <Link to="/admin/patients" className="button button-outline">← Patients</Link>
    </div>
    <nav className="patient-record-tabs" aria-label="Patient record sections">{tabs.map(item => <button key={item} type="button" className={tab === item.toLowerCase() ? 'selected' : ''} onClick={() => setTab(item.toLowerCase())}>{item}{item === 'Prescriptions' && prescriptions.length > 0 && <span>{prescriptions.length}</span>}</button>)}</nav>
    {tab === 'profile' && <section className="admin-panel patient-record-panel"><h2>Profile</h2><dl className="patient-record-details"><div><dt>Patient</dt><dd>{customerLabel(patient)}</dd></div><div><dt>Patient ID</dt><dd>{patient.patientId}</dd></div><div><dt>Email</dt><dd>{patient.email}</dd></div><div><dt>Phone</dt><dd>{patient.phone || 'Not provided'}</dd></div><div><dt>Account status</dt><dd>{patient.status || 'Registered'}</dd></div></dl></section>}
    {tab === 'appointment history' && <section className="admin-panel patient-record-panel"><div className="panel-heading"><div><h2>Appointment history</h2><p>Appointments linked to this patient.</p></div></div><AdminTable headers={['REFERENCE', 'SERVICE', 'DOCTOR', 'DATE & TIME', 'STATUS']} rows={appointmentRows} /></section>}
    {tab === 'notes' && <section className="admin-panel patient-record-panel"><h2>Notes</h2><EmptyState title="No notes yet" text="Patient notes are not configured in this demo." /></section>}
    {tab === 'reports' && <section className="admin-panel patient-record-panel"><h2>Reports</h2><EmptyState title="No reports available" text="Reports shared with this patient will appear here." /></section>}
    {tab === 'prescriptions' && <PrescriptionCenter patient={patient} appointments={appointments} doctors={linkedDoctors} prescriptions={prescriptions} clinicSettings={clinicSettings} canManage={user.role === 'Admin' || user.role === 'Doctor'} onSave={onSavePrescription} onUpdate={onUpdatePrescription} />}
    {tab === 'orders' && <section className="admin-panel patient-record-panel"><div className="panel-heading"><div><h2>Orders</h2><p>Orders linked to this patient.</p></div></div><AdminTable headers={['ORDER', 'DATE', 'ITEMS', 'TOTAL', 'STATUS']} rows={orderRows} /></section>}
  </section>
}

function AdminDashboard({ role, appointments, orders, inventory, users, auditLogs = [], content }) {
  const upcoming = appointments
    .filter(item => ['Pending', 'Confirmed'].includes(item.status))
    .slice()
    .sort((a, b) => dateKeyFromValue(a.dateISO || a.date).localeCompare(dateKeyFromValue(b.dateISO || b.date)) || String(a.time || '').localeCompare(String(b.time || '')))
  const paidOrders = orders.filter(item => item.paymentStatus === 'Paid' || item.status === 'Paid')
  const revenue = paidOrders.reduce((total, order) => total + Number(order.total || 0), 0)
  const lowStockProducts = content.products
    .map(product => ({ product, stock: inventory[product.id] ?? product.stock }))
    .filter(item => item.stock <= 10)
    .sort((a, b) => a.stock - b.stock)
  const lowStock = lowStockProducts.length
  const patientCount = collectPatients(users, appointments, orders).length
  const today = new Date()
  const todayKey = localDateKey(today)
  const monthKey = todayKey.slice(0, 7)
  const todayBookings = appointments.filter(item => dateKeyFromValue(item.dateISO || item.date) === todayKey && item.status !== 'Cancelled')
  const todaysOrders = orders.filter(order => orderDateKey(order) === todayKey)
  const todaysRevenue = paidOrders.filter(order => orderDateKey(order) === todayKey).reduce((total, order) => total + Number(order.total || 0), 0)
  const monthlyRevenue = paidOrders.filter(order => orderDateKey(order).startsWith(monthKey)).reduce((total, order) => total + Number(order.total || 0), 0)
  const pendingAppointments = appointments.filter(item => item.status === 'Pending').length
  const pendingPayments = orders.filter(item => item.paymentStatus === 'Pending').length
  const outOfStock = lowStockProducts.filter(item => item.stock <= 0).length
  const orderPipeline = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map(status => ({
    status,
    count: orders.filter(order => order.status === status).length,
  }))
  const recentActivity = auditLogs
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)
  const workspaceAreas = [
    { label: 'Patients', value: patientCount, path: '/admin/patients', icon: '♙' },
    { label: 'Staff accounts', value: users.filter(account => account.role !== 'Patient').length, path: '/admin/staff', icon: '♧' },
    { label: 'Care team', value: content.doctors.length, path: '/admin/doctors', icon: '✚' },
    { label: 'Locations', value: content.branches.length, path: '/admin/branches', icon: '⌖' },
    { label: 'Services', value: content.services.length, path: '/admin/content?section=services', icon: '✳' },
    { label: 'Medicines', value: content.products.length, path: '/admin/products', icon: '▣' },
    { label: 'Blog posts', value: content.posts.length, path: '/admin/blog', icon: '▧' },
    { label: 'Website pages', value: Object.keys(content.pages || {}).length, path: '/admin/content', icon: '✎' },
  ]
  const quickActions = [
    { label: 'New appointment', path: '/admin/appointments', icon: '▦' },
    { label: 'Add patient', path: '/admin/patients', icon: '♙' },
    { label: 'Create order', path: '/admin/orders', icon: '▤' },
    { label: 'Add medicine', path: '/admin/content?section=products&action=add', icon: '▣' },
    { label: 'Review inventory', path: '/admin/inventory', icon: '◷' },
    { label: 'Edit website content', path: '/admin/content', icon: '✎' },
  ]
  const chartDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))
    return { key: localDateKey(date), label: date.toLocaleDateString(undefined, { weekday: 'short' }) }
  })
  const bookingsByDay = chartDays.map(day => ({
    ...day,
    count: appointments.filter(item => dateKeyFromValue(item.dateISO || item.date) === day.key && item.status !== 'Cancelled').length,
  }))
  const revenueByDay = chartDays.map(day => ({
    ...day,
    total: paidOrders.filter(order => orderDateKey(order) === day.key).reduce((total, order) => total + Number(order.total || 0), 0),
  }))
  const maxBookings = Math.max(1, ...bookingsByDay.map(day => day.count))
  const maxRevenue = Math.max(1, ...revenueByDay.map(day => day.total))
  const revenuePoints = revenueByDay.map((day, index) => ({
    x: 4 + index * (92 / (revenueByDay.length - 1)),
    y: 74 - (day.total / maxRevenue) * 58,
  }))
  const revenueLine = revenuePoints.map(point => `${point.x},${point.y}`).join(' ')
  const revenueArea = `M${revenuePoints[0].x},78 L${revenueLine} L${revenuePoints[revenuePoints.length - 1].x},78 Z`
  const stats = role === 'Doctor'
    ? [['My appointments', appointments.length], ['Upcoming', upcoming.length], ['Patient accounts', patientCount]]
    : role === 'Receptionist'
      ? [['Appointments', appointments.length], ['To confirm', appointments.filter(item => item.status === 'Pending').length], ['Patient accounts', patientCount]]
      : role === 'Store Manager'
        ? [['Orders', orders.length], ['Paid revenue', currency(revenue)], ['Low-stock products', lowStock]]
        : [
          ['Bookings today', todayBookings.length, 'Scheduled for today'],
          ['Revenue today', currency(todaysRevenue), 'Paid shop orders'],
          ['Revenue this month', currency(monthlyRevenue), 'Paid shop orders'],
          ['Low-stock products', lowStock, '10 units or fewer'],
          ['New orders', todaysOrders.length, 'Placed today'],
        ]
  const appointmentRows = upcoming.slice(0, 5).map(item => [customerLabel(item), item.service, `${item.date} · ${item.time}`, <Badge key={item.id}>{item.status}</Badge>])
  const orderRows = orders.slice(0, 5).map(item => [item.id, customerLabel(item), currency(item.total), <Badge key={item.id}>{item.status}</Badge>])
  return <>
    <div className="stat-grid">{stats.map(([label, value, note = 'Current browser data']) => <div className="stat-card" key={label}><div><span>{label}</span><strong>{value}</strong><small className="neutral">{note}</small></div><span className="stat-icon">◫</span></div>)}</div>
    {role === 'Admin' && <>
      <section className="admin-panel dashboard-actions">
        <div className="panel-heading"><div><h2>Quick actions</h2><p>Jump straight into common tasks.</p></div></div>
        <div className="dashboard-action-grid">{quickActions.map(action => <Link key={action.path} to={action.path} className="dashboard-action"><span aria-hidden="true">{action.icon}</span><strong>{action.label}</strong><small>Open →</small></Link>)}</div>
      </section>
      <section className="admin-panel dashboard-attention">
        <div className="panel-heading"><div><h2>Needs attention</h2><p>Items that may need a follow-up.</p></div></div>
        <div className="dashboard-attention-grid">
          {[
            { label: 'Appointments to confirm', value: pendingAppointments, path: '/admin/appointments', icon: '▦' },
            { label: 'Payments pending', value: pendingPayments, path: '/admin/payments', icon: '$' },
            { label: 'Out-of-stock medicines', value: outOfStock, path: '/admin/inventory', icon: '◷' },
          ].map(item => <Link key={item.label} to={item.path} className="dashboard-attention-card"><span aria-hidden="true">{item.icon}</span><strong>{item.value}</strong><small>{item.label}</small><b aria-hidden="true">→</b></Link>)}
        </div>
      </section>
    </>}
    {role === 'Admin' && <div className="dashboard-charts">
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>Bookings over time</h2><p>Appointments scheduled in the last seven days.</p></div></div>
        <div className="chart-legend"><span><i />Bookings</span><strong>{bookingsByDay.reduce((total, day) => total + day.count, 0)} <small>last 7 days</small></strong></div>
        <div className="bar-chart" role="img" aria-label={`Bookings over the last seven days: ${bookingsByDay.map(day => `${day.label} ${day.count}`).join(', ')}`}>
          {bookingsByDay.map(day => <div className="bar-column" key={day.key} title={`${day.count} bookings`}><span style={{ height: day.count ? `${Math.max(7, day.count / maxBookings * 82)}%` : '0%' }} /><small>{day.label}</small></div>)}
        </div>
      </section>
      <section className="admin-panel revenue-panel">
        <div className="panel-heading"><div><h2>Revenue</h2><p>Paid shop orders · last seven days.</p></div></div>
        <span className="revenue-amount">{currency(monthlyRevenue)}</span>
        <span className="revenue-change">This month <small>· paid orders</small></span>
        <div className="line-chart">
          <svg viewBox="0 0 100 80" preserveAspectRatio="none" role="img" aria-label={`Paid revenue over the last seven days: ${revenueByDay.map(day => `${day.label} ${currency(day.total)}`).join(', ')}`}>
            <path d="M0 20H100M0 48H100M0 78H100" fill="none" stroke="#edf0ec" strokeWidth=".8" />
            <path d={revenueArea} fill="url(#revenue-fill)" />
            <defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#57927a" stopOpacity=".24" /><stop offset="100%" stopColor="#57927a" stopOpacity="0" /></linearGradient></defs>
            <polyline points={revenueLine} fill="none" stroke="#57927a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            {revenuePoints.map((point, index) => <circle key={revenueByDay[index].key} cx={point.x} cy={point.y} r="1.5" fill="#57927a" />)}
          </svg>
        </div>
        <div className="chart-axis">{revenueByDay.map(day => <span key={day.key}>{day.label}</span>)}</div>
      </section>
    </div>}
    <div className={`dashboard-lower ${role === 'Admin' ? '' : 'single-panel'}`}>
      {role !== 'Store Manager' && <section className="admin-panel"><div className="panel-heading"><div><h2>Upcoming appointments</h2><p>Current confirmed and pending bookings.</p></div><Link to="/admin/appointments" className="text-link">View all →</Link></div><AdminTable headers={['PATIENT', 'SERVICE', 'DATE & TIME', 'STATUS']} rows={appointmentRows} /></section>}
      {(role === 'Store Manager' || role === 'Admin') && <div className="dashboard-side-panels">
        <section className="admin-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Orders created from customer checkout.</p></div><Link to="/admin/orders" className="text-link">View all →</Link></div><AdminTable headers={['ORDER', 'CUSTOMER', 'TOTAL', 'STATUS']} rows={orderRows} /></section>
        {role === 'Admin' && <section className="admin-panel"><div className="panel-heading"><div><h2>Stock needing attention</h2><p>Products at or below 10 units.</p></div><Link to="/admin/inventory" className="text-link">View inventory →</Link></div>
          {lowStockProducts.length ? lowStockProducts.slice(0, 4).map(({ product, stock }) => <div className="stock-warning" key={product.id}><span className="stock-box" aria-hidden="true">!</span><div><strong>{product.name}</strong><span>{stock} units remaining</span><div className="stock-meter"><i style={{ width: `${Math.max(0, Math.min(100, stock / 10 * 100))}%` }} /></div></div></div>) : <p className="muted">All products are above the low-stock threshold.</p>}
        </section>}
      </div>}
    </div>
    {role === 'Admin' && <div className="dashboard-bottom-grid">
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>Workspace snapshot</h2><p>Records and content across your clinic.</p></div></div>
        <div className="workspace-snapshot-grid">{workspaceAreas.map(area => <Link key={area.label} to={area.path} className="workspace-snapshot-card"><span aria-hidden="true">{area.icon}</span><strong>{area.value}</strong><small>{area.label}</small></Link>)}</div>
      </section>
      <div className="dashboard-side-panels">
        <section className="admin-panel">
          <div className="panel-heading"><div><h2>Order pipeline</h2><p>{orders.length} total orders · {pendingPayments} awaiting payment</p></div><Link to="/admin/orders" className="text-link">Manage →</Link></div>
          <div className="dashboard-pipeline-list">{orderPipeline.map(item => <div className="dashboard-pipeline-row" key={item.status}><div><span>{item.status}</span><strong>{item.count}</strong></div><div className="dashboard-pipeline-meter"><i style={{ width: `${orders.length ? item.count / orders.length * 100 : 0}%` }} /></div></div>)}</div>
          <Link to="/admin/payments" className="dashboard-sub-link">Review payments →</Link>
        </section>
        <section className="admin-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest changes recorded in this workspace.</p></div><Link to="/admin/audit" className="text-link">View log →</Link></div>
          {recentActivity.length ? <ul className="dashboard-activity-list">{recentActivity.map(event => {
            const eventDate = new Date(event.date)
            const dateLabel = Number.isNaN(eventDate.getTime()) ? 'Date unavailable' : eventDate.toLocaleString()
            return <li key={event.id || `${event.action}-${event.date}-${event.resource}`}><span className="dashboard-activity-dot" /><div><strong>{event.action}</strong><small>{event.resource} · {event.actorRole || 'System'}</small><time dateTime={Number.isNaN(eventDate.getTime()) ? undefined : eventDate.toISOString()}>{dateLabel}</time></div></li>
          })}</ul> : <p className="muted dashboard-empty">No activity has been recorded yet.</p>}
        </section>
      </div>
    </div>}
  </>
}

function AdminSection({ path, role, user, activeEmail, search, inventory, appointments, orders, users, auditLogs, content, onAppointmentStatusChange, onOrderStatusChange, onPaymentStatusChange, onInventoryChange, onCreatePatient, onRemovePatient, onCreateStaff, onRemoveStaff, onCreateAppointment, onRemoveAppointment, onCreateOrder, onRemoveOrder, onRemovePayment, onUpdatePatient, onUpdateStaff, onUpdateAppointment, onUpdateOrder, onUpdatePayment }) {
  const [filter, setFilter] = useState('All')
  const [confirmId, setConfirmId] = useState(null)
  const [actionFeedback, setActionFeedback] = useState(null)
  const [editingRecord, setEditingRecord] = useState(null)
  const config = adminPageData[path]
  if (!config) return <div className="admin-panel"><p className="muted">This section has no configured data.</p></div>
  const patientUsers = collectPatients(users, appointments, orders)
  const staffUsers = users.filter(account => account.role !== 'Patient')
  const latestAppointment = email => appointments.filter(item => item.email?.toLowerCase() === email?.toLowerCase()).sort((a, b) => (b.dateISO || '').localeCompare(a.dateISO || ''))[0]
  const paidOrders = orders.filter(item => item.paymentStatus === 'Paid' || item.status === 'Paid')
  const paidRevenue = paidOrders.reduce((total, order) => total + Number(order.total || 0), 0)
  const dynamicRows = {
    appointments: appointments.map(item => ({ id: item.id, record: item, values: [item.id, customerLabel(item), item.service, item.doctor, `${item.date} · ${item.time}`, item.type, item.status], onStatusChange: status => onAppointmentStatusChange(item.id, status), onEdit: () => setEditingRecord(item), removePrompt: 'Permanently remove this appointment.', onRemove: () => onRemoveAppointment(item.id) })),
    patients: patientUsers.map(account => {
      const lastVisit = latestAppointment(account.email)
      const accountAppointments = appointments.filter(item => item.email?.toLowerCase() === account.email?.toLowerCase())
      const canViewRecord = role === 'Admin' || (role === 'Doctor' && doctorHasPatient(account.email, user, appointments, content.doctors))
      return { id: account.email, record: account, detailTo: canViewRecord ? `/admin/patients/${encodeURIComponent(account.email)}` : '', values: [customerLabel(account), account.email, account.phone || '', lastVisit?.date || 'No visits', String(accountAppointments.length), account.status || 'Registered'], onEdit: () => setEditingRecord(account), removePrompt: 'Also removes linked appointments, orders and prescriptions.', onRemove: () => onRemovePatient(account.email) }
    }),
    orders: orders.map(item => ({ id: item.id, record: item, values: [item.id, customerLabel(item), item.date, currency(item.total), `${item.payment || ''} · ${item.paymentStatus || 'Unknown'}`, item.status], onStatusChange: status => onOrderStatusChange(item.id, status), onEdit: () => setEditingRecord(item), removePrompt: 'Linked payment data is removed; reserved stock is returned.', onRemove: () => onRemoveOrder(item.id) })),
    payments: orders.map(item => ({ id: item.id, record: item, values: [item.id, `Order · ${item.id}`, customerLabel(item), currency(item.total), item.payment || 'Not specified', item.date, item.paymentStatus || 'Unknown'], onPaymentStatusChange: status => onPaymentStatusChange(item.id, status), onEdit: () => setEditingRecord(item), removePrompt: 'Removes payment details, keeps the order, and returns reserved stock.', onRemove: item.paymentStatus !== 'Pending' || Boolean(item.payment) ? () => onRemovePayment(item.id) : undefined })),
    doctors: content.doctors.map(doctor => ({ values: [doctor.name, doctor.field, doctor.branches, doctor.title, doctor.experience] })),
    branches: content.branches.map(branch => ({ values: [branch.name, branch.address, branch.phone, branch.hours, branch.mapUrl] })),
    products: content.products.map(product => {
      const stock = inventory[product.id] ?? product.stock
      return { values: [product.name, product.category, currency(product.price), `${stock} units`, stock ? 'Active' : 'Out of stock'] }
    }),
    inventory: content.products.map((product, index) => {
      const stock = inventory[product.id] ?? product.stock
      return { values: [product.name, `NRS-${String(100 + index)}`, stock, '10 units', stock === 0 ? 'Out of stock' : stock <= 10 ? 'Low stock' : 'In stock'], onStockChange: value => onInventoryChange(product.id, value) }
    }),
    staff: staffUsers.map(account => ({ id: account.email, record: account, values: [customerLabel(account), account.email, account.role, account.createdAt ? new Date(account.createdAt).toLocaleString() : '', account.status || 'Active'], onEdit: account.email?.toLowerCase() !== activeEmail?.toLowerCase() ? () => setEditingRecord(account) : undefined, removePrompt: 'Permanently remove this staff account.', onRemove: () => onRemoveStaff(account.email) })),
    audit: auditLogs.map(event => ({ values: [event.actorEmail, event.action, event.resource, new Date(event.date).toLocaleString(), `${event.customerEmail || ''} ${event.details || ''}`] })),
    blog: content.posts.map(post => ({ values: [post.title, post.category, post.author, post.date, post.status || 'Published'] })),
    reports: [{ values: ['All time', String(appointments.length), currency(paidRevenue), String(patientUsers.length), String(orders.length)] }],
    settings: [],
  }
  const dataRows = dynamicRows[path] || config.rows.map(values => ({ values }))
  const searchable = dataRows.filter(row => row.values.join(' ').toLowerCase().includes((search || '').toLowerCase()) && (filter === 'All' || row.values.join(' ').toLowerCase().includes(filter.toLowerCase())))
  const canManage = role === 'Admin'
  const hasRecordActions = canManage && searchable.some(row => row.onEdit || row.onRemove)
  const tableHeaders = hasRecordActions ? [...config.headers, 'ACTIONS'] : config.headers
  const exportCsv = () => {
    const csvRows = [config.headers, ...searchable.map(row => row.values)]
    const csv = csvRows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nourish-${path}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }
  const statuses = path === 'appointments' ? appointmentStatuses : orderStatuses
  const rows = searchable.map(row => {
    const values = row.values.map((cell, index) => {
    if (path === 'patients' && index === 0 && row.detailTo) return <Link className="patient-record-link" to={row.detailTo}>{cell}</Link>
    if (path === 'inventory' && index === 2) return <input aria-label={`Stock for ${row.values[0]}`} type="number" min="0" value={cell} onChange={event => row.onStockChange(Number(event.target.value))} />
    if (index === row.values.length - 1 && row.onStatusChange) return <select aria-label={`Status for ${row.values[0]}`} value={cell} onChange={event => row.onStatusChange(event.target.value)}>{statuses.map(status => <option key={status}>{status}</option>)}</select>
    if (index === row.values.length - 1 && row.onPaymentStatusChange) return <select aria-label={`Payment status for ${row.values[0]}`} value={cell} onChange={event => row.onPaymentStatusChange(event.target.value)}>{paymentStatuses.map(status => <option key={status}>{status}</option>)}</select>
    if (index === row.values.length - 1 && path !== 'audit') return <Badge tone={String(cell).toLowerCase().includes('low') || String(cell).toLowerCase().includes('pending') ? 'gold' : String(cell).toLowerCase().includes('cancel') ? 'red' : 'green'}>{cell}</Badge>
    return cell
    })
    if (hasRecordActions) values.push(<div className="record-actions">
      {confirmId === row.id && row.onRemove
        ? <span className="record-confirm"><small>{row.removePrompt}</small><button type="button" onClick={() => { const result = row.onRemove(); setActionFeedback({ type: result.ok ? 'success' : 'error', text: result.message }); setConfirmId(null) }}>Remove permanently</button><button type="button" onClick={() => setConfirmId(null)}>Keep</button></span>
        : <>{row.onEdit && <button className="record-edit" type="button" onClick={() => { row.onEdit(); setConfirmId(null); setActionFeedback(null) }}>Edit</button>}{row.onRemove && <button className="record-remove" type="button" onClick={() => { setConfirmId(row.id); setActionFeedback(null) }}>{path === 'payments' ? 'Remove payment' : 'Remove'}</button>}</>}
    </div>)
    return values
  })
  return <>
    {canManage && ['patients', 'staff', 'appointments', 'orders', 'payments'].includes(path) && <AdminRecordForm key={`${path}-${editingRecord?.id || editingRecord?.email || 'new'}`} path={path} content={content} inventory={inventory} record={editingRecord} onCreatePatient={onCreatePatient} onCreateStaff={onCreateStaff} onCreateAppointment={onCreateAppointment} onCreateOrder={onCreateOrder} onUpdatePatient={onUpdatePatient} onUpdateStaff={onUpdateStaff} onUpdateAppointment={onUpdateAppointment} onUpdateOrder={onUpdateOrder} onUpdatePayment={onUpdatePayment} onCancelEdit={() => setEditingRecord(null)} onEditSaved={result => { setEditingRecord(null); setActionFeedback({ type: 'success', text: result.message }) }} />}
    {actionFeedback && <p className={`operation-feedback ${actionFeedback.type}`} role={actionFeedback.type === 'error' ? 'alert' : 'status'}>{actionFeedback.text}</p>}
    <div className="admin-section-toolbar"><label className="search-field"><span>⌕</span><input placeholder={`Search ${config.entity.toLowerCase()}...`} value={search} readOnly /></label>{(path === 'patients' ? ['Registered'] : config.filters) && <select value={filter} onChange={event => setFilter(event.target.value)}><option>All</option>{(path === 'patients' ? ['Registered'] : config.filters).map(item => <option key={item}>{item}</option>)}</select>}{path === 'reports' && <button className="button button-primary" onClick={exportCsv}>Export CSV ↓</button>}</div>
    <div className="admin-panel admin-table-panel"><AdminTable headers={tableHeaders} rows={rows} /></div>
  </>
}
