import paracetamolImage from '../assets/medicine-paracetamol.png'
import ibuprofenImage from '../assets/medicine-ibuprofen.png'
import cetirizineImage from '../assets/medicine-cetirizine.png'
import oralRehydrationImage from '../assets/medicine-ors.png'
import antacidImage from '../assets/medicine-antacid.png'
import throatLozengesImage from '../assets/medicine-lozenges.png'

export const doctors = [
  { id: 'amira-hassan', name: 'Dr. Amira Hassan', title: 'Consultant Nutritionist', field: 'Clinical nutrition', image: 'photo-1559839734-2b71ea197ec2', experience: '12 years', bio: 'A compassionate, evidence-led approach to nutrition, metabolic health and sustainable wellbeing.', branches: 'Downtown · Marina', qualifications: 'PhD Clinical Nutrition, RD' },
  { id: 'omar-khalid', name: 'Dr. Omar Khalid', title: 'Family Medicine', field: 'Family medicine', image: 'photo-1612349317150-e413f6a5b16d', experience: '9 years', bio: 'Helping individuals and families build lasting health through thoughtful, preventive care.', branches: 'Downtown · West Bay', qualifications: 'MBBS, MRCGP' },
  { id: 'sara-malik', name: 'Dr. Sara Malik', title: 'Wellness Physician', field: 'Lifestyle medicine', image: 'photo-1594824476967-48c8b964273f', experience: '8 years', bio: 'Personalised care for hormonal health, energy and long-term vitality.', branches: 'Marina', qualifications: 'MBBS, Dip. Lifestyle Medicine' },
]
export const services = [
  { name: 'Nutrition consultation', category: 'Nutrition', detail: 'A one-to-one session to understand your goals and create a practical, personalised nutrition plan.', duration: '45 min', price: 350, image: 'photo-1498837167922-ddd27525d352' },
  { name: 'Wellness assessment', category: 'Wellness', detail: 'A thoughtful review of your health, habits and priorities with a clear plan for what comes next.', duration: '60 min', price: 450, image: 'photo-1576091160399-112ba8d25d1d' },
  { name: 'Follow-up consultation', category: 'Nutrition', detail: 'Check in on your progress, adjust your plan and get answers to the questions that matter.', duration: '30 min', price: 220, image: 'photo-1559839734-2b71ea197ec2' },
  { name: 'Online consultation', category: 'Online', detail: 'Expert guidance from the comfort of home, with a secure video appointment link.', duration: '45 min', price: 300, image: 'photo-1594824476967-48c8b964273f' },
]
export const products = [
  { id: 'paracetamol-tablets', name: 'Paracetamol Tablets', category: 'Pain relief', price: 90, stock: 40, image: paracetamolImage, desc: 'Non-prescription pain and fever medicine. Read the package for directions and warnings; ask a pharmacist if you are unsure.' },
  { id: 'ibuprofen-tablets', name: 'Ibuprofen Tablets', category: 'Pain relief', price: 120, stock: 32, image: ibuprofenImage, desc: 'Non-prescription pain medicine. Review the package warnings and consult a pharmacist about suitability.' },
  { id: 'cetirizine-tablets', name: 'Cetirizine Tablets', category: 'Allergy relief', price: 75, stock: 26, image: cetirizineImage, desc: 'Non-prescription antihistamine. Check the label for directions and drowsiness warnings; ask a pharmacist if unsure.' },
  { id: 'oral-rehydration-salts', name: 'Oral Rehydration Salts', category: 'Rehydration', price: 35, stock: 50, image: oralRehydrationImage, desc: 'Oral rehydration salts. Prepare exactly as directed on the package; seek professional help for severe or persistent symptoms.' },
  { id: 'antacid-tablets', name: 'Antacid Chewable Tablets', category: 'Digestive health', price: 95, stock: 24, image: antacidImage, desc: 'Non-prescription antacid for occasional indigestion. Follow package directions and warnings.' },
  { id: 'throat-lozenges', name: 'Medicated Throat Lozenges', category: 'Cold & cough', price: 60, stock: 33, image: throatLozengesImage, desc: 'Medicated lozenges for temporary throat comfort. Read the label for age restrictions and warnings.' },
]
export const posts = [
  { slug: 'small-habits-lasting-change', title: 'Small habits, lasting change', category: 'Wellbeing', date: 'May 18, 2026', author: 'Dr. Amira Hassan', image: 'photo-1490645935967-10de6ba17061', status: 'Published', text: 'Health goals do not need to start with a complete life overhaul. The most reliable change often comes from small, repeatable steps that fit your real life. Start by choosing one habit that feels achievable: a glass of water before coffee, a short walk after lunch, or adding a colourful vegetable to dinner. Consistency matters more than perfection. Give your new routine time to become familiar, and remember that a missed day does not undo your progress.' },
  { slug: 'building-a-balanced-plate', title: 'A kinder way to build a balanced plate', category: 'Nutrition', date: 'May 10, 2026', author: 'Dr. Amira Hassan', image: 'photo-1498837167922-ddd27525d352', status: 'Published', text: 'A balanced plate is a helpful guide, not a set of strict rules. Try combining colourful produce, a satisfying source of protein, nourishing carbohydrates and fats that help a meal feel complete. Your needs change from day to day, and flexibility is part of healthy eating. Focus on foods you enjoy and on patterns that support your energy over time.' },
  { slug: 'sleep-and-your-wellbeing', title: 'Why sleep belongs in your wellness plan', category: 'Lifestyle', date: 'April 28, 2026', author: 'Dr. Sara Malik', image: 'photo-1510798831971-661eb04b3739', status: 'Published', text: 'Rest is an essential part of wellbeing. A consistent wind-down routine, a comfortable sleep environment and a little daylight during the day can all support better rest. If sleep difficulties are affecting your daily life, speak with a qualified health professional to explore what may help.' },
]
export const branches = ['Downtown Clinic', 'Marina Wellness Centre', 'West Bay Medical']
export const adminSections = [
  ['Overview', '/admin', '◫'], ['Appointments', '/admin/appointments', '▦'], ['Patients', '/admin/patients', '♙'],
  ['Doctors & schedules', '/admin/doctors', '✚'], ['Branches', '/admin/branches', '⌖'], ['Medicines', '/admin/products', '▣'],
  ['Inventory', '/admin/inventory', '◷'], ['Orders', '/admin/orders', '▤'], ['Payments', '/admin/payments', '$'],
  ['Reports', '/admin/reports', '◩'], ['Blog', '/admin/blog', '▧'], ['Content', '/admin/content', '✎'], ['Staff & roles', '/admin/staff', '♧'],
  ['Audit logs', '/admin/audit', '≡'], ['Settings', '/admin/settings', '⚙'],
]

export const currency = (amount) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', currencyDisplay: 'code' }).format(Number(amount))
const defaultFallbackImage = 'photo-1576091160399-112ba8d25d1d'
export const imageUrl = (id, width = 900) => {
  const requestedSource = typeof id === 'string' ? id.trim() : ''
  if (requestedSource.startsWith('data:image/svg+xml')) return requestedSource
  if (requestedSource.startsWith('/') && !requestedSource.startsWith('//')) return requestedSource
  const source = requestedSource === 'photo-1511295742362-92c96b036d8c'
    ? 'photo-1510798831971-661eb04b3739'
    : requestedSource || defaultFallbackImage
  if (/^https?:\/\//i.test(source)) return source
  return `https://images.unsplash.com/${source.replace(/^photo:/, '')}?auto=format&fit=crop&w=${width}&q=85`
}
const defaultServiceImages = services.map(service => service.image)
export const serviceImage = (service, index, width = 700) => imageUrl(typeof service.image === 'string' && service.image.trim() ? service.image : defaultServiceImages[index % defaultServiceImages.length], width)

export const pageDescriptions = { appointments: 'Manage bookings and find the right time for every patient.', patients: 'Thoughtful, secure care starts with knowing who we’re caring for.', doctors: 'Your care team, schedules and availability.', branches: 'Manage your clinic locations and hours.', products: 'Manage medicine listings, pricing and availability.', inventory: 'Medicine stock levels and adjustments across your shop.', orders: 'Every order, from checkout to delivery.', payments: 'Appointment and shop payments, together.', reports: 'A clearer picture of how care is going.', blog: 'Helpful ideas from the Nourish care team.', content: 'Manage the public website content, collections and page copy.', staff: 'The people who make Nourish feel like Nourish.', audit: 'A transparent record of important clinic actions.', settings: 'The details that make this space yours.' }

export const adminPageData = {
  appointments: { entity: 'appointment', action: 'New', headers: ['REFERENCE', 'PATIENT', 'SERVICE', 'DOCTOR', 'DATE & TIME', 'TYPE', 'STATUS'], filters: ['Confirmed', 'Pending', 'Completed', 'Cancelled', 'Online', 'In person'], rows: [] },
  patients: { entity: 'patient', headers: ['PATIENT', 'EMAIL', 'PHONE', 'LAST VISIT', 'APPOINTMENTS', 'STATUS'], filters: ['Registered'], rows: [] },
  doctors: { entity: 'doctor', headers: ['CLINICIAN', 'SPECIALTY', 'BRANCHES', 'ROLE', 'EXPERIENCE'], rows: [] },
  branches: { entity: 'branch', headers: ['LOCATION', 'ADDRESS', 'PHONE', 'OPENING HOURS', 'MAP'], rows: [] },
  products: { entity: 'medicine', headers: ['MEDICINE', 'CATEGORY', 'PRICE', 'STOCK', 'STATUS'], filters: ['Pain relief', 'Allergy relief', 'Digestive health', 'Rehydration', 'Cold & cough'], rows: [] },
  inventory: { entity: 'stock item', action: 'Adjust', headers: ['PRODUCT', 'SKU', 'CURRENT STOCK', 'LOW STOCK THRESHOLD', 'STATUS'], filters: ['Low stock', 'In stock', 'Out of stock'], rows: [] },
  orders: { entity: 'order', headers: ['ORDER ID', 'CUSTOMER', 'DATE', 'TOTAL', 'PAYMENT', 'STATUS'], filters: ['Paid', 'Packed', 'Shipped', 'Delivered', 'Cancelled'], rows: [] },
  payments: { entity: 'payment', headers: ['REFERENCE', 'RELATED TO', 'CUSTOMER', 'AMOUNT', 'METHOD', 'DATE', 'STATUS'], filters: ['Paid', 'Pending', 'Refunded'], rows: [] },
  reports: { entity: 'report', action: 'Export CSV', headers: ['PERIOD', 'APPOINTMENTS', 'REVENUE', 'NEW PATIENTS', 'RETURNING'], rows: [] },
  blog: { entity: 'post', headers: ['TITLE', 'CATEGORY', 'AUTHOR', 'PUBLISHED', 'STATUS'], rows: [] },
  staff: { entity: 'staff member', headers: ['TEAM MEMBER', 'EMAIL', 'ROLE', 'LAST ACTIVE', 'STATUS'], filters: ['Admin', 'Doctor', 'Receptionist', 'Store Manager'], rows: [] },
  audit: { entity: 'audit event', headers: ['USER', 'ACTION', 'AREA / RESOURCE', 'DATE & TIME', 'DETAILS'], filters: ['Viewed record', 'Updated', 'Payment received', 'Role changed'], rows: [] },
  settings: { entity: 'setting', headers: ['SETTING', 'DESCRIPTION', 'VALUE', 'STATUS'], rows: [] },
}
