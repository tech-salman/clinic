import { useState } from 'react'
import { currency } from '../data/clinicData'

const staffRoles = ['Admin', 'Doctor', 'Receptionist', 'Store Manager']

const initialForm = (path, content, inventory, record) => {
  if (path === 'appointments') return {
    name: record?.name || '',
    email: record?.email || '',
    phone: record?.phone || '',
    service: record?.service || content.services[0]?.name || '',
    doctorId: record?.doctorId || content.doctors.find(doctor => doctor.name === record?.doctor)?.id || record?.doctor || content.doctors[0]?.id || '',
    branch: record?.branch || content.branches[0]?.name || '',
    date: record?.dateISO || '',
    time: record?.time || '',
    type: record?.type || 'In person',
  }
  if (path === 'orders') return {
    name: record?.customer || '',
    email: record?.email || '',
    items: record?.items?.length
      ? record.items.map(item => ({ productId: item.id, quantity: item.quantity }))
      : [{ productId: content.products.find(product => (inventory[product.id] ?? product.stock) > 0)?.id || '', quantity: 1 }],
    payment: record?.payment || 'Manual payment',
  }
  if (path === 'staff') return { name: record?.name || '', email: record?.email || '', role: record?.role || 'Receptionist' }
  if (path === 'payments') return { payment: record?.payment || 'Manual payment' }
  return { name: record?.name || '', email: record?.email || '', phone: record?.phone || '' }
}

function OperationField({ label, type = 'text', value, onChange, required = true, min }) {
  return <label className="operation-field"><span>{label}</span><input type={type} value={value} onChange={event => onChange(event.target.value)} required={required} min={min} /></label>
}

function OperationSelect({ label, value, options, onChange, required = true }) {
  return <label className="operation-field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)} required={required}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
}

export function AdminRecordForm({ path, content, inventory, record, onCreatePatient, onCreateStaff, onCreateAppointment, onCreateOrder, onUpdatePatient, onUpdateStaff, onUpdateAppointment, onUpdateOrder, onUpdatePayment, onCancelEdit, onEditSaved }) {
  const [form, setForm] = useState(() => initialForm(path, content, inventory, record))
  const [feedback, setFeedback] = useState(null)
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const titles = { patients: 'patient', staff: 'staff member', appointments: 'appointment', orders: 'order', payments: 'payment' }
  const editing = Boolean(record)
  const title = `${editing ? 'Edit' : path === 'appointments' ? 'Create' : 'Add'} ${titles[path]}`

  if (path === 'payments' && !editing) {
    return <div className="admin-panel operational-note"><strong>Payment records are linked to orders.</strong><span>Create an order to add its payment details, update the payment status in the table, or edit/remove a payment while keeping its order.</span></div>
  }

  const submit = event => {
    event.preventDefault()
    const createCallbacks = { patients: onCreatePatient, staff: onCreateStaff, appointments: onCreateAppointment, orders: onCreateOrder }
    const updateCallbacks = { patients: onUpdatePatient, staff: onUpdateStaff, appointments: onUpdateAppointment, orders: onUpdateOrder, payments: onUpdatePayment }
    const result = editing ? updateCallbacks[path](record.id || record.email, form) : createCallbacks[path](form)
    if (editing) {
      if (result.ok) onEditSaved(result)
      else setFeedback({ type: 'error', text: result.message })
      return
    }
    setFeedback({ type: result.ok ? 'success' : 'error', text: result.message })
    if (result.ok) setForm(initialForm(path, content, inventory, null))
  }

  const originalItems = record?.items || []
  const additionalProducts = originalItems.filter(item => !content.products.some(product => product.id === item.id))
  const allProducts = [...content.products, ...additionalProducts]
  const currentProductIds = new Set(originalItems.map(item => item.id))
  const availableProducts = allProducts.filter(product => currentProductIds.has(product.id) || (inventory[product.id] ?? product.stock) > 0)
  const productForItem = id => originalItems.find(item => item.id === id) || content.products.find(product => product.id === id)
  const orderTotal = path === 'orders' ? form.items.reduce((total, item) => total + (productForItem(item.productId)?.price || 0) * (Number(item.quantity) || 0), 0) : 0
  const canBook = editing || path !== 'appointments' || (content.services.length > 0 && content.doctors.length > 0 && (form.type === 'Online' || content.branches.length > 0))
  const hasProducts = editing || path !== 'orders' || availableProducts.length > 0
  const serviceOptions = [...content.services.map(service => ({ value: service.name, label: `${service.name} · ${currency(service.price)}` }))]
  if (record?.service && !serviceOptions.some(option => option.value === record.service)) serviceOptions.push({ value: record.service, label: `${record.service} · Existing appointment` })
  const doctorOptions = [...content.doctors.map(doctor => ({ value: doctor.id, label: doctor.name }))]
  const existingDoctorId = record?.doctorId || record?.doctor
  if (existingDoctorId && !doctorOptions.some(option => option.value === existingDoctorId)) doctorOptions.push({ value: existingDoctorId, label: `${record.doctor || existingDoctorId} · Existing appointment` })
  const branchOptions = content.branches.map(branch => ({ value: branch.name, label: branch.name }))
  if (record?.branch && !branchOptions.some(option => option.value === record.branch)) branchOptions.push({ value: record.branch, label: `${record.branch} · Existing appointment` })

  const updateOrderItem = (index, key, value) => setForm(current => ({ ...current, items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item) }))
  const addOrderItem = () => {
    const product = content.products.find(item => (inventory[item.id] ?? item.stock) > 0)
    if (product) setForm(current => ({ ...current, items: [...current.items, { productId: product.id, quantity: 1 }] }))
  }

  return <section className="admin-panel operational-tools">
    <div className="operation-heading"><div><h2>{title}</h2><p>{path === 'patients' ? 'Patient contact details are linked to their appointments and orders.' : path === 'staff' ? 'Staff accounts are local to this browser demo.' : path === 'appointments' ? 'Appointment details update across the clinic schedule and patient view.' : path === 'orders' ? 'Order edits preserve reserved stock and historical product prices.' : 'Payment methods are attached to this order; status remains editable in the table.'}</p></div>{editing && <button className="content-cancel" type="button" onClick={onCancelEdit}>Cancel</button>}</div>
    {!canBook && <p className="operation-feedback error" role="alert">Add services, clinicians and a location in Website content before creating an appointment.</p>}
    {!hasProducts && <p className="operation-feedback error" role="alert">Add an in-stock product in Website content before creating an order.</p>}
    <form className="operation-form" onSubmit={submit}>
      <div className="operation-fields">
        {path !== 'appointments' && path !== 'orders' && path !== 'payments' && <OperationField label="Full name" value={form.name} onChange={value => update('name', value)} />}
        {path === 'appointments' && <OperationField label="Patient name" value={form.name} onChange={value => update('name', value)} />}
        {path === 'orders' && <OperationField label="Customer name" value={form.name} onChange={value => update('name', value)} />}
        {path !== 'payments' && <OperationField label="Email address" type="email" value={form.email} onChange={value => update('email', value)} />}
        {(path === 'patients' || path === 'appointments') && <OperationField label="Phone number" type="tel" value={form.phone} onChange={value => update('phone', value)} required={false} />}
        {path === 'staff' && <OperationSelect label="Role" value={form.role} options={staffRoles.map(role => ({ value: role, label: role }))} onChange={value => update('role', value)} />}
        {path === 'appointments' && <>
          <OperationSelect label="Visit type" value={form.type} options={['In person', 'Online'].map(type => ({ value: type, label: type }))} onChange={value => update('type', value)} />
          <OperationSelect label="Service" value={form.service} options={serviceOptions} onChange={value => update('service', value)} />
          <OperationSelect label="Clinician" value={form.doctorId} options={doctorOptions} onChange={value => update('doctorId', value)} />
          {form.type === 'In person' && <OperationSelect label="Location" value={form.branch} options={branchOptions} onChange={value => update('branch', value)} />}
          <OperationField label="Date" type="date" value={form.date} onChange={value => update('date', value)} min={editing ? undefined : new Date().toISOString().slice(0, 10)} />
          <OperationField label="Time" type="time" value={form.time} onChange={value => update('time', value)} />
        </>}
        {path === 'orders' && <>
          {form.items.map((item, index) => <div className="operation-order-item" key={`${index}-${item.productId}`}>
            <OperationSelect label={`Product ${index + 1}`} value={item.productId} options={availableProducts.map(product => ({ value: product.id, label: `${product.name} · ${currency(product.price)} · ${inventory[product.id] ?? product.stock} in stock` }))} onChange={value => updateOrderItem(index, 'productId', value)} />
            <OperationField label={`Quantity ${index + 1}`} type="number" value={item.quantity} onChange={value => updateOrderItem(index, 'quantity', value)} min="1" />
            {form.items.length > 1 && <button className="record-remove" type="button" onClick={() => setForm(current => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))}>Remove item</button>}
          </div>)}
          <button className="content-cancel" type="button" onClick={addOrderItem} disabled={!availableProducts.some(product => (inventory[product.id] ?? product.stock) > 0)}>+ Add product</button>
          <OperationSelect label="Payment method" value={form.payment} options={['Manual payment', 'Card (demo)'].map(payment => ({ value: payment, label: payment }))} onChange={value => update('payment', value)} />
          <p className="operation-total">Order total <strong>{currency(orderTotal)}</strong></p>
        </>}
        {path === 'payments' && <OperationSelect label="Payment method" value={form.payment} options={['Manual payment', 'Card (demo)'].map(payment => ({ value: payment, label: payment }))} onChange={value => update('payment', value)} />}
      </div>
      {feedback && <p className={`operation-feedback ${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
      <button className="button button-primary" type="submit" disabled={!canBook || !hasProducts}>{editing ? 'Save changes' : 'Save record'}</button>
    </form>
  </section>
}
