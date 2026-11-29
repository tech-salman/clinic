import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import { patientIdentifier } from './data/patientIdentifier'
import { defaultSiteContent } from './data/siteContent'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ServicesPage } from './pages/ServicesPage'
import { DoctorPage } from './pages/DoctorPage'
import { DoctorsPage } from './pages/DoctorsPage'
import { BookingPage } from './pages/BookingPage'
import { ShopPage } from './pages/ShopPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderPage } from './pages/OrderPage'
import { BlogPage } from './pages/BlogPage'
import { BlogPostPage } from './pages/BlogPostPage'
import { AuthPage } from './pages/AuthPage'
import { AccountPage } from './pages/AccountPage'
import { AdminPage } from './pages/AdminPage'
import { NotFound } from './components/shared'
import { AuthContext } from './context/AuthContext'
import { CartContext } from './context/CartContext'
import { ContentContext } from './context/ContentContext'

const readLocal = (key, fallback) => {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null')
    return stored ?? fallback
  } catch (error) {
    console.warn(`Could not load ${key}.`, error)
    return fallback
  }
}

const legacyShopItems = {
  'daily-greens': ['Daily Greens Blend', 'paracetamol-tablets'],
  'hydration-kit': ['Hydration Essentials Kit', 'ibuprofen-tablets'],
  'mindful-journal': ['Mindful Health Journal', 'cetirizine-tablets'],
  'protein-fuel': ['Plant Protein', 'oral-rehydration-salts'],
  'sleep-ritual': ['Evening Ritual Set', 'antacid-tablets'],
  'balance-tea': ['Calm & Balance Tea', 'throat-lozenges'],
}

const legacyMedicineImages = {
  'paracetamol-tablets': 'photo-1584308666744-24d5c474f2ae',
  'ibuprofen-tablets': 'photo-1587854692152-cbe660dbde88',
  'cetirizine-tablets': 'photo-1471864190281-a93a3070b6de',
  'oral-rehydration-salts': 'photo-1587854680352-936b22b91030',
  'antacid-tablets': 'photo-1584308666744-24d5c474f2ae',
  'throat-lozenges': 'photo-1587854692152-cbe660dbde88',
}

const legacyMedicinePhotoUrls = {
  'paracetamol-tablets': ['https://commons.wikimedia.org/wiki/Special:FilePath/Panadol.jpg?width=900'],
  'ibuprofen-tablets': ['https://commons.wikimedia.org/wiki/Special:FilePath/Bottle%20of%20Ibuprofen%20tablets%20with%20cap%20removed%20and%20tablets%20in%20front.jpg?width=900'],
  'cetirizine-tablets': ['https://commons.wikimedia.org/wiki/Special:FilePath/Pills%20in%20blister%20pack.jpg?width=900'],
  'oral-rehydration-salts': ['https://commons.wikimedia.org/wiki/Special:FilePath/Ors%20sachet.jpg?width=900'],
  'antacid-tablets': ['https://commons.wikimedia.org/wiki/Special:FilePath/Antacid-L478.jpg?width=900'],
  'throat-lozenges': ['https://commons.wikimedia.org/wiki/Special:FilePath/Strepsils%20lozenges%208%20packs%20(Philippines).jpg?width=900'],
}

const isLegacyMedicineArtwork = image => {
  const prefix = 'data:image/svg+xml;base64,'
  if (typeof image !== 'string' || !image.startsWith(prefix)) return false
  try {
    const artwork = atob(image.slice(prefix.length))
    return artwork.includes('NOURISH CARE') || artwork.includes('ILLUSTRATIVE PACKAGING')
  } catch (error) {
    console.warn('Could not inspect saved medicine artwork for migration.', error)
    return false
  }
}

const migrateLegacyShopItems = items => items.map(item => {
  const migration = legacyShopItems[item.id]
  if (migration && item.name === migration[0]) return defaultSiteContent.products.find(product => product.id === migration[1]) || item
  const defaultProduct = defaultSiteContent.products.find(product => product.id === item.id)
  if (defaultProduct && (item.image === legacyMedicineImages[item.id] || legacyMedicinePhotoUrls[item.id]?.includes(item.image) || isLegacyMedicineArtwork(item.image))) return { ...item, image: defaultProduct.image }
  return item
})

const normalizeContent = saved => {
  const source = saved && typeof saved === 'object' ? saved : {}
  const pages = Object.fromEntries(Object.entries(defaultSiteContent.pages).map(([key, page]) => [key, { ...page, ...(source.pages?.[key] || {}) }]))
  const homeMigrations = {
    heroTitle: ['Feel better,', 'Your health.'],
    heroAccent: ['from the inside out.', 'Better connected.'],
    heroDescription: ['Personalised nutrition and wellness care, made to fit your life — not the other way around.', defaultSiteContent.pages.home.heroDescription],
    heroImage: ['photo-1540555700478-4be289fbecef', defaultSiteContent.pages.home.heroImage],
    heroImageAlt: ['A calm, light-filled wellness space', defaultSiteContent.pages.home.heroImageAlt],
  }
  Object.entries(homeMigrations).forEach(([key, [previous, current]]) => {
    if (pages.home[key] === previous) pages.home[key] = current
  })
  const shopCopyMigrations = {
    home: {
      shopEyebrow: ['GOOD THINGS, CHOSEN WELL', defaultSiteContent.pages.home.shopEyebrow],
      shopTitle: ['A little goodness for every day.', defaultSiteContent.pages.home.shopTitle],
      shopDescription: ['Thoughtful essentials to support the routines that make you feel your best.', defaultSiteContent.pages.home.shopDescription],
    },
    shop: {
      eyebrow: ['THE NOURISH EDIT', defaultSiteContent.pages.shop.eyebrow],
      title: ['Feel-good things,', defaultSiteContent.pages.shop.title],
      accent: ['chosen well.', defaultSiteContent.pages.shop.accent],
      description: ['A small collection of thoughtful essentials to support your everyday wellbeing.', defaultSiteContent.pages.shop.description],
    },
  }
  Object.entries(shopCopyMigrations).forEach(([page, fields]) => {
    Object.entries(fields).forEach(([key, [previous, current]]) => {
      if (pages[page][key] === previous) pages[page][key] = current
    })
  })
  return {
    ...defaultSiteContent,
    ...source,
    doctors: Array.isArray(source.doctors) ? source.doctors : defaultSiteContent.doctors,
    services: Array.isArray(source.services) ? source.services : defaultSiteContent.services,
    products: Array.isArray(source.products) ? migrateLegacyShopItems(source.products) : defaultSiteContent.products,
    posts: Array.isArray(source.posts) ? source.posts : defaultSiteContent.posts,
    branches: Array.isArray(source.branches) ? source.branches : defaultSiteContent.branches,
    settings: { ...defaultSiteContent.settings, ...(source.settings || {}) },
    pages,
  }
}

const demoAppointmentIds = new Set(['NC-204810', 'NC-204809', 'NC-204808', 'NC-204795', 'NC-204782', 'NC-203792'])
const demoOrderIds = new Set(['NR-824120', 'NR-824109', 'NR-824084', 'NR-824061'])
const createRecordId = prefix => `${prefix}-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
const scrollRevealTargets = [
  '.home-hero-copy', '.home-statement', '.home-services', '.home-journey', '.home-personal',
  '.home-benefits', '.home-products', '.home-insights', '.home-start', '.home-cta',
  '.section-wrap', '.journal-preview', '.closing-cta', '.service-card', '.doctor-feature', '.doctor-copy',
  '.product-card', '.blog-card', '.standard-page > *', '.service-catalog-card', '.branch-card', '.doctor-profile',
  '.about-values', '.article-heading', '.article-cover', '.article-body', '.booking-top', '.booking-card',
  '.booking-confirm', '.order-success', '.tracking-card', '.auth-card', '.portal-main > *',
  '.admin-content > *', '.stat-card', '.admin-panel', '.content-intro', '.content-list', '.content-editor',
  '.empty-state', '.not-found',
].join(',')

function ScrollReveal() {
  const { pathname } = useLocation()
  useEffect(() => {
    const root = document.querySelector('.app-shell')
    if (!root) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = !reducedMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        })
      }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' })
      : null

    const prepare = element => {
      element.classList.add('scroll-reveal')
      if (element.classList.contains('is-revealed')) return
      if (observer) observer.observe(element)
      else element.classList.add('is-revealed')
    }
    const scan = node => {
      if (!(node instanceof Element)) return
      if (node.matches(scrollRevealTargets)) prepare(node)
      node.querySelectorAll(scrollRevealTargets).forEach(prepare)
    }
    scan(root)

    const mutations = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(scan))
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      observer?.disconnect()
    }
  }, [pathname])
  return null
}

function App() {
  const [content, setContent] = useState(() => normalizeContent(readLocal('nourish-content', null)))
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('nourish-cart') || '[]') } catch { return [] } })
  const [user, setUser] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('nourish-user') || 'null')
      if (!savedUser || typeof savedUser !== 'object') return null
      delete savedUser.password
      return savedUser
    } catch { return null }
  })
  const [users, setUsers] = useState(() => {
    const savedUsers = readLocal('nourish-users', [])
    const accounts = Array.isArray(savedUsers) ? savedUsers : []
    if (user?.email && !accounts.some(account => account.email?.toLowerCase() === user.email.toLowerCase())) return [...accounts, user]
    return accounts
  })
  const [appointments, setAppointments] = useState(() => {
    const saved = readLocal('nourish-appointments', [])
    return Array.isArray(saved) ? saved.filter(appointment => appointment?.id && !demoAppointmentIds.has(appointment.id)) : []
  })
  const [orders, setOrders] = useState(() => {
    const saved = readLocal('nourish-orders', [])
    return Array.isArray(saved) ? saved.filter(order => order?.id && !demoOrderIds.has(order.id)) : []
  })
  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = readLocal('nourish-audit', [])
    return Array.isArray(saved) ? saved : []
  })
  const [prescriptions, setPrescriptions] = useState(() => {
    const saved = readLocal('nourish-prescriptions', [])
    return Array.isArray(saved) ? saved : []
  })
  const [inventory, setInventory] = useState(() => { try { return JSON.parse(localStorage.getItem('nourish-inventory') || '{}') } catch { return {} } })
  const [notice, setNotice] = useState('')
  const cartItems = useMemo(() => cart.flatMap(item => {
    const product = content.products.find(candidate => candidate.id === item.id)
    return product ? [{ ...product, quantity: item.quantity }] : []
  }), [cart, content.products])
  useEffect(() => { localStorage.setItem('nourish-cart', JSON.stringify(cartItems)) }, [cartItems])
  useEffect(() => { localStorage.setItem('nourish-content', JSON.stringify(content)) }, [content])
  useEffect(() => {
    const syncContent = event => {
      if (event.key === 'nourish-content') setContent(normalizeContent(readLocal('nourish-content', null)))
    }
    window.addEventListener('storage', syncContent)
    return () => window.removeEventListener('storage', syncContent)
  }, [])
  useEffect(() => { localStorage.setItem('nourish-user', JSON.stringify(user)) }, [user])
  useEffect(() => { localStorage.setItem('nourish-users', JSON.stringify(users)) }, [users])
  useEffect(() => { localStorage.setItem('nourish-appointments', JSON.stringify(appointments)) }, [appointments])
  useEffect(() => { localStorage.setItem('nourish-orders', JSON.stringify(orders)) }, [orders])
  useEffect(() => { localStorage.setItem('nourish-audit', JSON.stringify(auditLogs)) }, [auditLogs])
  useEffect(() => { localStorage.setItem('nourish-inventory', JSON.stringify(inventory)) }, [inventory])
  useEffect(() => { if (!notice) return undefined; const timer = setTimeout(() => setNotice(''), 3200); return () => clearTimeout(timer) }, [notice])
  const addToCart = (product, quantity = 1) => {
    const currentProduct = content.products.find(item => item.id === product.id)
    if (!currentProduct) { setNotice('This item is no longer available.'); return }
    const stock = inventory[product.id] ?? currentProduct.stock
    if (!stock) { setNotice('This item is currently out of stock.'); return }
    setCart(current => {
      const found = current.find(item => item.id === product.id)
      return found ? current.map(item => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + quantity, stock) } : item) : [...current, { ...product, quantity: Math.min(quantity, stock) }]
    })
    setNotice(`${product.name} added to your bag`)
  }
  const updateCart = (id, quantity) => setCart(current => quantity < 1 ? current.filter(item => item.id !== id) : current.map(item => item.id === id ? { ...item, quantity: Math.min(quantity, inventory[id] ?? content.products.find(product => product.id === id)?.stock ?? quantity) } : item))
  const saveOrder = (order) => {
    const paid = order.paymentStatus === 'Paid' || order.status === 'Paid'
    const savedOrder = { ...order, email: order.email?.trim().toLowerCase() || user?.email?.toLowerCase() || '', stockReserved: paid }
    setOrders(current => [savedOrder, ...current])
    recordCustomer({ email: savedOrder.email, name: savedOrder.customer })
    if (paid) {
      setInventory(current => order.items.reduce((updated, item) => ({ ...updated, [item.id]: Math.max(0, (updated[item.id] ?? item.stock) - item.quantity) }), current))
    }
    addAuditEvent({ action: 'Order created', resource: `Order ${order.id}`, customerEmail: savedOrder.email, details: `Payment ${savedOrder.paymentStatus}` })
    setCart([])
  }
  const addAuditEvent = (event) => {
    setAuditLogs(current => [{ id: `AU-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString(), actorEmail: user?.email || 'system', actorRole: user?.role || 'System', ...event }, ...current])
  }
  const persistPrescriptions = next => {
    try {
      localStorage.setItem('nourish-prescriptions', JSON.stringify(next))
    } catch (error) {
      console.error('Could not save prescriptions to this browser.', error)
      return false
    }
    setPrescriptions(next)
    return true
  }
  const createPrescription = record => {
    if (!['Admin', 'Doctor'].includes(user?.role)) return { ok: false, message: 'Only an Admin or Doctor can issue a prescription.' }
    const patientEmail = record.patientEmail?.trim().toLowerCase()
    const knownPatient = users.some(account => account.role === 'Patient' && account.email?.toLowerCase() === patientEmail)
      || appointments.some(item => item.email?.toLowerCase() === patientEmail)
      || orders.some(item => item.email?.toLowerCase() === patientEmail)
    if (!knownPatient) return { ok: false, message: 'The selected patient record was not found.' }
    if (!record.patientName?.trim() || !record.doctorName?.trim() || !record.consultationDate) return { ok: false, message: 'Complete the patient, prescriber and consultation details.' }
    if (record.type === 'Uploaded Prescription' ? !record.uploadedFile?.dataUrl : !record.items?.length || record.items.some(item => !item.name?.trim() || !item.strength?.trim() || !item.dosage?.trim() || !item.frequency?.trim() || !item.duration?.trim())) {
      return { ok: false, message: 'Complete the prescription details before saving.' }
    }
    let id = record.id || `RX-${Date.now().toString().slice(-6)}`
    while (prescriptions.some(item => item.id === id)) id = `RX-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`
    const prescription = {
      ...record,
      id,
      patientEmail,
      patientId: record.patientId || '',
      status: record.type === 'Uploaded Prescription' ? 'Uploaded' : 'Issued',
      createdAt: new Date().toISOString(),
    }
    if (!persistPrescriptions([prescription, ...prescriptions])) return { ok: false, message: 'Could not save this prescription in browser storage. Try a smaller uploaded file.' }
    addAuditEvent({ action: 'Prescription created', resource: `Prescription ${id}`, customerEmail: patientEmail, details: prescription.type })
    return { ok: true, message: 'Prescription created successfully.', prescription }
  }
  const updatePrescription = (id, changes) => {
    if (!['Admin', 'Doctor'].includes(user?.role)) return { ok: false, message: 'Only an Admin or Doctor can update a prescription.' }
    const existing = prescriptions.find(item => item.id === id)
    if (!existing) return { ok: false, message: 'Prescription was not found.' }
    if (existing.type === 'Uploaded Prescription') return { ok: false, message: 'Uploaded prescription documents cannot be edited.' }
    if (!changes.doctorName?.trim() || !changes.consultationDate || !changes.items?.length || changes.items.some(item => !item.name?.trim() || !item.strength?.trim() || !item.dosage?.trim() || !item.frequency?.trim() || !item.duration?.trim())) {
      return { ok: false, message: 'Complete the prescriber, consultation and item details.' }
    }
    const updated = { ...existing, ...changes, patientEmail: existing.patientEmail, patientId: existing.patientId, id, updatedAt: new Date().toISOString() }
    const next = prescriptions.map(item => item.id === id ? updated : item)
    if (!persistPrescriptions(next)) return { ok: false, message: 'Could not update this prescription in browser storage.' }
    addAuditEvent({ action: 'Prescription updated', resource: `Prescription ${id}`, customerEmail: existing.patientEmail, details: 'Digital prescription details updated.' })
    return { ok: true, message: 'Prescription updated successfully.' }
  }
  const updateSiteContent = (updater, resource = 'Website content') => {
    setContent(current => normalizeContent(typeof updater === 'function' ? updater(current) : updater))
    addAuditEvent({ action: 'Website content updated', resource, details: resource })
  }
  const saveAppointment = (appointment) => {
    setAppointments(current => [appointment, ...current])
    recordCustomer({ email: appointment.email, name: appointment.name })
    addAuditEvent({ action: 'Booking created', resource: `Appointment ${appointment.id}`, customerEmail: appointment.email, details: appointment.service })
  }
  const recordCustomer = ({ email, name }) => {
    if (!email) return
    const normalizedEmail = email.trim().toLowerCase()
    setUsers(current => {
      const existing = current.find(account => account.email?.toLowerCase() === normalizedEmail)
      if (existing) return current.map(account => account.email?.toLowerCase() === normalizedEmail ? { ...account, name: account.name || name || '', role: account.role || 'Patient' } : account)
      return [...current, { email: normalizedEmail, name: name?.trim() || '', role: 'Patient', patientId: patientIdentifier(normalizedEmail), createdAt: new Date().toISOString() }]
    })
  }
  const updateAppointmentStatus = (id, status) => {
    const appointment = appointments.find(item => item.id === id)
    if (!appointment || appointment.status === status) return
    setAppointments(current => current.map(item => item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item))
    addAuditEvent({ action: 'Appointment status changed', resource: `Appointment ${id}`, customerEmail: appointment.email, details: `${appointment.status} → ${status}` })
  }
  const updateOrderStatus = (id, status) => {
    const order = orders.find(item => item.id === id)
    if (!order || order.status === status) return
    const shouldReserve = status !== 'Cancelled' && order.paymentStatus === 'Paid'
    const needsReservation = shouldReserve && !order.stockReserved
    if (needsReservation && order.items.some(item => item.quantity > (inventory[item.id] ?? item.stock))) {
      setNotice('There is not enough stock to reopen this order.')
      return
    }
    if (needsReservation) setInventory(current => order.items.reduce((updated, item) => ({ ...updated, [item.id]: Math.max(0, (updated[item.id] ?? item.stock) - item.quantity) }), current))
    if (status === 'Cancelled' && order.stockReserved) setInventory(current => order.items.reduce((updated, item) => ({ ...updated, [item.id]: (updated[item.id] ?? 0) + item.quantity }), current))
    setOrders(current => current.map(item => item.id === id ? { ...item, status, stockReserved: shouldReserve, updatedAt: new Date().toISOString() } : item))
    addAuditEvent({ action: 'Order status changed', resource: `Order ${id}`, customerEmail: order.email, details: `${order.status} → ${status}` })
  }
  const updatePaymentStatus = (id, paymentStatus) => {
    const order = orders.find(item => item.id === id)
    if (!order || order.paymentStatus === paymentStatus) return
    const needsReservation = paymentStatus === 'Paid' && !order.stockReserved
    if (needsReservation && order.items.some(item => item.quantity > (inventory[item.id] ?? item.stock))) {
      setNotice('Payment cannot be marked paid because there is not enough stock.')
      return
    }
    if (needsReservation) setInventory(current => order.items.reduce((updated, item) => ({ ...updated, [item.id]: Math.max(0, (updated[item.id] ?? item.stock) - item.quantity) }), current))
    setOrders(current => current.map(item => item.id === id ? { ...item, paymentStatus, stockReserved: item.stockReserved || needsReservation, updatedAt: new Date().toISOString() } : item))
    addAuditEvent({ action: 'Payment status changed', resource: `Order ${id}`, customerEmail: order.email, details: `${order.paymentStatus} → ${paymentStatus}` })
  }
  const updateInventory = (id, quantity) => {
    const stock = Math.max(0, Math.floor(quantity))
    setInventory(current => ({ ...current, [id]: stock }))
    const product = content.products.find(item => item.id === id)
    addAuditEvent({ action: 'Inventory updated', resource: product?.name || id, details: `Stock set to ${stock}` })
  }
  const createPatient = ({ name, email, phone }) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!name.trim() || !normalizedEmail) return { ok: false, message: 'Name and email are required.' }
    if (users.some(account => account.email?.toLowerCase() === normalizedEmail)) return { ok: false, message: 'An account already uses that email.' }
    setUsers(current => [...current, { name: name.trim(), email: normalizedEmail, phone: phone.trim(), role: 'Patient', patientId: patientIdentifier(normalizedEmail), createdAt: new Date().toISOString() }])
    addAuditEvent({ action: 'Patient created', resource: 'Patient account', details: 'Patient account added by Admin.' })
    return { ok: true, message: 'Patient account added.' }
  }
  const updatePatient = (email, changes) => {
    const oldEmail = email.trim().toLowerCase()
    const normalizedEmail = changes.email.trim().toLowerCase()
    if (!changes.name.trim() || !normalizedEmail) return { ok: false, message: 'Name and email are required.' }
    if (users.some(account => account.email?.toLowerCase() === normalizedEmail && account.email?.toLowerCase() !== oldEmail)) return { ok: false, message: 'An account already uses that email.' }
    const currentAccount = users.find(account => account.email?.toLowerCase() === oldEmail && account.role === 'Patient')
    const stablePatientId = currentAccount?.patientId || prescriptions.find(item => item.patientEmail?.toLowerCase() === oldEmail)?.patientId || patientIdentifier(oldEmail)
    const conflictingAccount = users.find(account => account.email?.toLowerCase() === normalizedEmail && account.role !== 'Patient')
    if (conflictingAccount && normalizedEmail !== oldEmail) return { ok: false, message: 'That email belongs to a staff account.' }
    if (normalizedEmail !== oldEmail && prescriptions.some(item => item.patientEmail?.toLowerCase() === oldEmail)) {
      const updatedPrescriptions = prescriptions.map(item => item.patientEmail?.toLowerCase() === oldEmail ? { ...item, patientEmail: normalizedEmail, patientId: item.patientId || stablePatientId } : item)
      if (!persistPrescriptions(updatedPrescriptions)) return { ok: false, message: 'Could not update linked prescriptions in browser storage.' }
    }
    setUsers(current => {
      if (currentAccount) return current.map(account => account.email?.toLowerCase() === oldEmail && account.role === 'Patient' ? { ...account, name: changes.name.trim(), email: normalizedEmail, phone: changes.phone.trim(), patientId: stablePatientId } : account)
      if (conflictingAccount) return current
      return [...current, { name: changes.name.trim(), email: normalizedEmail, phone: changes.phone.trim(), role: 'Patient', patientId: stablePatientId, createdAt: new Date().toISOString() }]
    })
    setAppointments(current => current.map(item => item.email?.toLowerCase() === oldEmail ? { ...item, email: normalizedEmail, name: changes.name.trim(), phone: changes.phone.trim() } : item))
    setOrders(current => current.map(item => item.email?.toLowerCase() === oldEmail ? { ...item, email: normalizedEmail, customer: changes.name.trim() } : item))
    setAuditLogs(current => current.map(event => event.customerEmail?.toLowerCase() === oldEmail ? { ...event, customerEmail: normalizedEmail } : event))
    addAuditEvent({ action: 'Patient record updated', resource: 'Patient account', customerEmail: normalizedEmail, details: 'Patient contact details updated by Admin.' })
    return { ok: true, message: 'Patient record and linked customer details updated.' }
  }
  const removePatient = email => {
    const normalizedEmail = email.trim().toLowerCase()
    const patientAccountExists = users.some(account => account.email?.toLowerCase() === normalizedEmail && account.role === 'Patient')
    const hasPatientRecord = patientAccountExists
      || appointments.some(item => item.email?.toLowerCase() === normalizedEmail)
      || orders.some(item => item.email?.toLowerCase() === normalizedEmail)
      || prescriptions.some(item => item.patientEmail?.toLowerCase() === normalizedEmail)
    if (!hasPatientRecord) return { ok: false, message: 'Patient record was not found.' }
    const patientAppointments = appointments.filter(item => item.email?.toLowerCase() === normalizedEmail)
    const patientOrders = orders.filter(item => item.email?.toLowerCase() === normalizedEmail)
    const patientPrescriptions = prescriptions.filter(item => item.patientEmail?.toLowerCase() === normalizedEmail)
    if (patientPrescriptions.length && !persistPrescriptions(prescriptions.filter(item => item.patientEmail?.toLowerCase() !== normalizedEmail))) {
      return { ok: false, message: 'Could not remove linked prescriptions from browser storage.' }
    }
    const removedResources = new Set([
      ...patientAppointments.map(item => `Appointment ${item.id}`),
      ...patientOrders.map(item => `Order ${item.id}`),
    ])
    setUsers(current => current.filter(account => account.email?.toLowerCase() !== normalizedEmail || account.role !== 'Patient'))
    setAppointments(current => current.filter(item => item.email?.toLowerCase() !== normalizedEmail))
    setOrders(current => current.filter(item => item.email?.toLowerCase() !== normalizedEmail))
    const reservedItems = patientOrders.filter(order => order.stockReserved).flatMap(order => order.items || [])
    if (reservedItems.length) setInventory(current => reservedItems.reduce((updated, item) => ({ ...updated, [item.id]: (updated[item.id] ?? item.stock ?? 0) + item.quantity }), current))
    setAuditLogs(current => current.map(event => ({
      ...event,
      actorEmail: patientAccountExists && event.actorEmail?.toLowerCase() === normalizedEmail ? 'Deleted account' : event.actorEmail,
      customerEmail: event.customerEmail?.toLowerCase() === normalizedEmail || removedResources.has(event.resource) ? '' : event.customerEmail,
    })))
    addAuditEvent({ action: 'Patient permanently removed', resource: 'Patient records', details: `Removed patient account, ${patientAppointments.length} appointments, ${patientOrders.length} orders and ${patientPrescriptions.length} prescriptions.` })
    return { ok: true, message: `Patient and related records removed (${patientAppointments.length} appointments, ${patientOrders.length} orders, ${patientPrescriptions.length} prescriptions).` }
  }
  const createStaff = ({ name, email, role }) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!name.trim() || !normalizedEmail || !role) return { ok: false, message: 'Name, email and role are required.' }
    if (users.some(account => account.email?.toLowerCase() === normalizedEmail)) return { ok: false, message: 'An account already uses that email.' }
    setUsers(current => [...current, { name: name.trim(), email: normalizedEmail, role, createdAt: new Date().toISOString() }])
    addAuditEvent({ action: 'Staff account created', resource: 'Staff & roles', details: `${role} account added by Admin.` })
    return { ok: true, message: 'Staff account added.' }
  }
  const updateStaff = (email, changes) => {
    const oldEmail = email.trim().toLowerCase()
    const normalizedEmail = changes.email.trim().toLowerCase()
    const account = users.find(item => item.email?.toLowerCase() === oldEmail && item.role !== 'Patient')
    if (!account) return { ok: false, message: 'Staff account was not found.' }
    if (user?.email?.toLowerCase() === oldEmail) return { ok: false, message: 'Your active account cannot be edited here.' }
    if (!changes.name.trim() || !normalizedEmail || !['Admin', 'Doctor', 'Receptionist', 'Store Manager'].includes(changes.role)) return { ok: false, message: 'Enter a name, email and valid staff role.' }
    if (users.some(item => item.email?.toLowerCase() === normalizedEmail && item.email?.toLowerCase() !== oldEmail)) return { ok: false, message: 'An account already uses that email.' }
    if (account.role === 'Admin' && changes.role !== 'Admin' && users.filter(item => item.role === 'Admin').length <= 1) return { ok: false, message: 'The last Admin account cannot be changed to another role.' }
    setUsers(current => current.map(item => item.email?.toLowerCase() === oldEmail ? { ...item, name: changes.name.trim(), email: normalizedEmail, role: changes.role } : item))
    setAuditLogs(current => current.map(event => event.actorEmail?.toLowerCase() === oldEmail ? { ...event, actorEmail: normalizedEmail } : event))
    addAuditEvent({ action: 'Staff account updated', resource: 'Staff & roles', details: `${changes.role} account updated by Admin.` })
    return { ok: true, message: 'Staff account updated.' }
  }
  const removeStaff = email => {
    const normalizedEmail = email.trim().toLowerCase()
    const account = users.find(item => item.email?.toLowerCase() === normalizedEmail && item.role !== 'Patient')
    if (!account) return { ok: false, message: 'Staff account was not found.' }
    if (user?.email?.toLowerCase() === normalizedEmail) return { ok: false, message: 'You cannot remove your active account.' }
    if (account.role === 'Admin' && users.filter(item => item.role === 'Admin').length <= 1) return { ok: false, message: 'The last Admin account cannot be removed.' }
    setUsers(current => current.filter(item => item.email?.toLowerCase() !== normalizedEmail))
    setAuditLogs(current => current.map(event => event.actorEmail?.toLowerCase() === normalizedEmail ? { ...event, actorEmail: 'Deleted account' } : event))
    addAuditEvent({ action: 'Staff account permanently removed', resource: 'Staff & roles', details: `${account.role} account removed by Admin.` })
    return { ok: true, message: 'Staff account removed.' }
  }
  const createAdminAppointment = appointment => {
    const normalizedEmail = appointment.email.trim().toLowerCase()
    const service = content.services.find(item => item.name === appointment.service)
    const doctor = content.doctors.find(item => item.id === appointment.doctorId)
    if (!appointment.name.trim() || !normalizedEmail || !service || !doctor || !appointment.date || !appointment.time || (appointment.type === 'In person' && !appointment.branch)) {
      return { ok: false, message: 'Complete all required appointment details using available clinic content.' }
    }
    const id = createRecordId('NC')
    const created = {
      ...appointment,
      id,
      name: appointment.name.trim(),
      email: normalizedEmail,
      phone: appointment.phone.trim(),
      doctor: doctor.name,
      doctorName: doctor.name,
      dateISO: appointment.date,
      date: new Date(`${appointment.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }
    setAppointments(current => [created, ...current])
    recordCustomer({ email: normalizedEmail, name: created.name })
    addAuditEvent({ action: 'Appointment created by Admin', resource: `Appointment ${id}`, customerEmail: normalizedEmail, details: created.service })
    return { ok: true, message: `Appointment ${id} added as Pending.` }
  }
  const removeAppointment = id => {
    const appointment = appointments.find(item => item.id === id)
    if (!appointment) return { ok: false, message: 'Appointment was not found.' }
    setAppointments(current => current.filter(item => item.id !== id))
    setAuditLogs(current => current.map(event => event.resource === `Appointment ${id}` ? { ...event, customerEmail: '' } : event))
    addAuditEvent({ action: 'Appointment permanently removed', resource: `Appointment ${id}`, details: 'Appointment removed by Admin.' })
    return { ok: true, message: `Appointment ${id} removed.` }
  }
  const updateAppointment = (id, changes) => {
    const appointment = appointments.find(item => item.id === id)
    if (!appointment) return { ok: false, message: 'Appointment was not found.' }
    const normalizedEmail = changes.email.trim().toLowerCase()
    const service = content.services.find(item => item.name === changes.service)
    const doctor = content.doctors.find(item => item.id === changes.doctorId)
    const branch = content.branches.find(item => item.name === changes.branch)
    const keptService = !service && changes.service === appointment.service ? appointment.service : service?.name
    const keptDoctor = !doctor && [appointment.doctorId, appointment.doctor].includes(changes.doctorId) ? appointment.doctor : doctor?.name
    const keptBranch = !branch && changes.branch === appointment.branch ? appointment.branch : branch?.name
    if (!changes.name.trim() || !normalizedEmail || !keptService || !keptDoctor || !changes.date || !changes.time || (changes.type === 'In person' && !keptBranch)) {
      return { ok: false, message: 'Complete all required appointment details using available clinic content.' }
    }
    const updated = {
      ...appointment,
      ...changes,
      name: changes.name.trim(),
      email: normalizedEmail,
      phone: changes.phone.trim(),
      service: keptService,
      doctor: keptDoctor,
      doctorName: keptDoctor,
      doctorId: doctor?.id || appointment.doctorId,
      branch: changes.type === 'Online' ? '' : keptBranch,
      dateISO: changes.date,
      date: new Date(`${changes.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
    }
    setAppointments(current => current.map(item => item.id === id ? updated : item))
    recordCustomer({ email: normalizedEmail, name: updated.name })
    addAuditEvent({ action: 'Appointment updated', resource: `Appointment ${id}`, customerEmail: normalizedEmail, details: 'Appointment details updated by Admin.' })
    return { ok: true, message: `Appointment ${id} updated.` }
  }
  const createAdminOrder = ({ name, email, items, payment }) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!name.trim() || !normalizedEmail || !Array.isArray(items) || !items.length) return { ok: false, message: 'Enter customer details and at least one product.' }
    const requestedItems = new Map()
    for (const item of items) {
      const product = content.products.find(candidate => candidate.id === item.productId)
      const count = Number(item.quantity)
      if (!product || !Number.isInteger(count) || count < 1) return { ok: false, message: 'Choose a current product and enter a valid quantity.' }
      requestedItems.set(product.id, (requestedItems.get(product.id) || 0) + count)
    }
    const orderItems = [...requestedItems].map(([productId, count]) => {
      const product = content.products.find(item => item.id === productId)
      return { ...product, quantity: count }
    })
    for (const item of orderItems) {
      const availableStock = inventory[item.id] ?? item.stock
      if (item.quantity > availableStock) return { ok: false, message: `${item.name}: only ${availableStock} units are currently available.` }
    }
    const id = createRecordId('NR')
    const order = {
      id,
      items: orderItems,
      total: orderItems.reduce((total, item) => total + item.price * item.quantity, 0),
      status: 'Placed',
      paymentStatus: 'Pending',
      payment,
      date: new Date().toLocaleDateString('en-GB'),
      customer: name.trim(),
      email: normalizedEmail,
      address: '',
      stockReserved: false,
      createdAt: new Date().toISOString(),
    }
    setOrders(current => [order, ...current])
    recordCustomer({ email: normalizedEmail, name: order.customer })
    addAuditEvent({ action: 'Order created by Admin', resource: `Order ${id}`, customerEmail: normalizedEmail, details: `Payment ${order.paymentStatus}` })
    return { ok: true, message: `Order ${id} added. Payment is Pending.` }
  }
  const updateAdminOrder = (id, changes) => {
    const order = orders.find(item => item.id === id)
    const normalizedEmail = changes.email.trim().toLowerCase()
    if (!order) return { ok: false, message: 'Order was not found.' }
    if (!changes.name.trim() || !normalizedEmail || !Array.isArray(changes.items) || !changes.items.length) return { ok: false, message: 'Enter customer details and at least one product.' }
    const requestedItems = new Map()
    for (const item of changes.items) {
      const count = Number(item.quantity)
      if (!Number.isInteger(count) || count < 1) return { ok: false, message: 'Product quantities must be positive whole numbers.' }
      requestedItems.set(item.productId, (requestedItems.get(item.productId) || 0) + count)
    }
    const existingById = new Map((order.items || []).map(item => [item.id, item]))
    const orderItems = []
    for (const [productId, count] of requestedItems) {
      const original = existingById.get(productId)
      const product = content.products.find(item => item.id === productId)
      if (!original && !product) return { ok: false, message: 'Choose a current product for each order line.' }
      orderItems.push({ ...(original || product), quantity: count })
    }
    if (order.stockReserved) {
      const oldQuantities = new Map((order.items || []).map(item => [item.id, item.quantity]))
      const newQuantities = new Map(orderItems.map(item => [item.id, item.quantity]))
      for (const item of orderItems) {
        const increase = item.quantity - (oldQuantities.get(item.id) || 0)
        const stock = inventory[item.id] ?? item.stock ?? 0
        if (increase > stock) return { ok: false, message: `${item.name}: only ${stock} additional units are available.` }
      }
      const itemById = new Map([...(order.items || []), ...orderItems].map(item => [item.id, item]))
      setInventory(current => {
        const updated = { ...current }
        for (const productId of new Set([...oldQuantities.keys(), ...newQuantities.keys()])) {
          const change = (newQuantities.get(productId) || 0) - (oldQuantities.get(productId) || 0)
          if (change) updated[productId] = (current[productId] ?? itemById.get(productId)?.stock ?? 0) - change
        }
        return updated
      })
    }
    const updated = { ...order, customer: changes.name.trim(), email: normalizedEmail, items: orderItems, total: orderItems.reduce((total, item) => total + item.price * item.quantity, 0), payment: changes.payment, updatedAt: new Date().toISOString() }
    setOrders(current => current.map(item => item.id === id ? updated : item))
    recordCustomer({ email: normalizedEmail, name: updated.customer })
    addAuditEvent({ action: 'Order updated by Admin', resource: `Order ${id}`, customerEmail: normalizedEmail, details: 'Customer, product or payment method details updated.' })
    return { ok: true, message: `Order ${id} updated.` }
  }
  const updatePaymentMethod = (id, changes) => {
    const order = orders.find(item => item.id === id)
    if (!order) return { ok: false, message: 'Order was not found.' }
    const payment = changes.payment
    if (!['Manual payment', 'Card (demo)'].includes(payment)) return { ok: false, message: 'Choose a valid payment method.' }
    setOrders(current => current.map(item => item.id === id ? { ...item, payment, updatedAt: new Date().toISOString() } : item))
    addAuditEvent({ action: 'Payment method updated', resource: `Order ${id}`, customerEmail: order.email, details: `Payment method set to ${payment}.` })
    return { ok: true, message: `Payment method for order ${id} updated.` }
  }
  const removeOrder = id => {
    const order = orders.find(item => item.id === id)
    if (!order) return { ok: false, message: 'Order was not found.' }
    setOrders(current => current.filter(item => item.id !== id))
    if (order.stockReserved) setInventory(current => (order.items || []).reduce((updated, item) => ({ ...updated, [item.id]: (updated[item.id] ?? item.stock ?? 0) + item.quantity }), current))
    setAuditLogs(current => current.map(event => event.resource === `Order ${id}` ? { ...event, customerEmail: '' } : event))
    addAuditEvent({ action: 'Order permanently removed', resource: `Order ${id}`, details: 'Order and linked payment data removed by Admin; reserved stock returned.' })
    return { ok: true, message: `Order ${id} and linked payment data removed.` }
  }
  const removePayment = id => {
    const order = orders.find(item => item.id === id)
    if (!order || (order.paymentStatus === 'Pending' && !order.payment)) return { ok: false, message: 'Payment record was not found.' }
    if (order.stockReserved) setInventory(current => (order.items || []).reduce((updated, item) => ({ ...updated, [item.id]: (updated[item.id] ?? item.stock ?? 0) + item.quantity }), current))
    setOrders(current => current.map(item => item.id === id ? { ...item, payment: '', paymentStatus: 'Pending', stockReserved: false, updatedAt: new Date().toISOString() } : item))
    setAuditLogs(current => current.map(event => event.resource === `Order ${id}` && event.action.toLowerCase().includes('payment') ? { ...event, customerEmail: '' } : event))
    addAuditEvent({ action: 'Payment permanently removed', resource: `Order ${id}`, details: 'Payment data removed; order retained and reserved stock returned.' })
    return { ok: true, message: `Payment for order ${id} removed; the order remains Pending.` }
  }
  const signIn = (newUser) => {
    const email = newUser.email.trim().toLowerCase()
    const existing = users.find(account => account.email?.toLowerCase() === email)
    const account = { ...existing, ...newUser, email, name: newUser.name?.trim() || existing?.name || '', patientId: newUser.role === 'Patient' ? existing?.patientId || patientIdentifier(email) : existing?.patientId, createdAt: existing?.createdAt || new Date().toISOString() }
    localStorage.setItem('nourish-user', JSON.stringify(account))
    setUsers(current => existing
      ? current.map(item => item.email?.toLowerCase() === email ? account : item)
      : [...current, account])
    setUser(account)
    setNotice(`Welcome${account.name ? `, ${account.name.split(' ')[0]}` : ''}!`)
    addAuditEvent({ action: 'User signed in', resource: account.role, actorEmail: email, actorRole: account.role, customerEmail: email, details: 'Demo session started' })
  }
  const updateUser = (changes) => {
    const updatedUser = { ...user, ...changes, email: user.email }
    setUser(updatedUser)
    setUsers(current => current.map(account => account.email?.toLowerCase() === user.email.toLowerCase() ? updatedUser : account))
    localStorage.setItem('nourish-user', JSON.stringify(updatedUser))
    addAuditEvent({ action: 'Account profile updated', resource: 'Patient profile', customerEmail: user.email, details: 'Contact details updated' })
  }
  const signOut = () => { localStorage.removeItem('nourish-user'); setUser(null) }
  return <BrowserRouter><AuthContext.Provider value={user}><CartContext.Provider value={cartItems.reduce((count, item) => count + item.quantity, 0)}><ContentContext.Provider value={{ content, onContentChange: updateSiteContent }}><div className="app-shell"><ScrollReveal /><Routes>
    <Route path="/" element={<HomePage addToCart={addToCart} inventory={inventory} />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/services" element={<ServicesPage />} />
    <Route path="/doctor" element={<DoctorsPage />} />
    <Route path="/doctors/:id" element={<DoctorPage />} />
    <Route path="/book" element={<BookingPage user={user} onNotice={setNotice} onSaveAppointment={saveAppointment} />} />
    <Route path="/shop" element={<ShopPage addToCart={addToCart} inventory={inventory} />} />
    <Route path="/shop/:slug" element={<ProductPage addToCart={addToCart} inventory={inventory} />} />
    <Route path="/cart" element={<CartPage cart={cartItems} updateCart={updateCart} />} />
    <Route path="/checkout" element={<CheckoutPage cart={cartItems} saveOrder={saveOrder} user={user} onNotice={setNotice} inventory={inventory} />} />
    <Route path="/order/:id" element={<OrderPage orders={orders} />} />
    <Route path="/blog" element={<BlogPage />} />
    <Route path="/blog/:slug" element={<BlogPostPage />} />
    <Route path="/login" element={<AuthPage type="login" onSignIn={signIn} />} />
    <Route path="/register" element={<AuthPage type="register" onSignIn={signIn} />} />
    <Route path="/account/*" element={<AccountPage user={user} onSignOut={signOut} onUpdateUser={updateUser} appointments={appointments.filter(item => item.email?.toLowerCase() === user?.email?.toLowerCase())} orders={orders.filter(item => item.email?.toLowerCase() === user?.email?.toLowerCase())} prescriptions={prescriptions.filter(item => item.patientEmail?.toLowerCase() === user?.email?.toLowerCase())} clinicSettings={content.settings} onAppointmentStatusChange={updateAppointmentStatus} />} />
    <Route path="/admin/*" element={<AdminPage user={user} onSignOut={signOut} inventory={inventory} appointments={appointments} orders={orders} users={users} auditLogs={auditLogs} prescriptions={prescriptions} content={content} onContentChange={updateSiteContent} onAppointmentStatusChange={updateAppointmentStatus} onOrderStatusChange={updateOrderStatus} onPaymentStatusChange={updatePaymentStatus} onInventoryChange={updateInventory} onCreatePatient={createPatient} onUpdatePatient={updatePatient} onRemovePatient={removePatient} onCreateStaff={createStaff} onUpdateStaff={updateStaff} onRemoveStaff={removeStaff} onCreateAppointment={createAdminAppointment} onUpdateAppointment={updateAppointment} onRemoveAppointment={removeAppointment} onCreateOrder={createAdminOrder} onUpdateOrder={updateAdminOrder} onRemoveOrder={removeOrder} onUpdatePayment={updatePaymentMethod} onRemovePayment={removePayment} onCreatePrescription={createPrescription} onUpdatePrescription={updatePrescription} />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
  {notice && <div role="status" className="toast"><span>✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
  {content.settings.whatsappUrl && <a className="whatsapp" href={content.settings.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">◔</a>}
  </div></ContentContext.Provider></CartContext.Provider></AuthContext.Provider></BrowserRouter>
}

export default App
