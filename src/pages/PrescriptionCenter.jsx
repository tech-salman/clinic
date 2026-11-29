import { useState } from 'react'
import { Badge, EmptyState } from '../components/shared'

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const createId = () => `RX-${Date.now().toString().slice(-6)}`
const blankItem = () => ({ name: '', strength: '', dosage: '', frequency: '', duration: '', instructions: '' })
const formatDate = value => {
  if (!value) return 'Not specified'
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
const statusTone = status => status === 'Issued' ? 'green' : 'blue'
const isImageFile = prescription => prescription.uploadedFile?.type?.startsWith('image/')

function createDraft(patient, appointments, doctors, prescription) {
  const doctor = doctors.find(item => item.id === prescription?.doctorId)
    || doctors.find(item => item.name === prescription?.doctorName)
    || doctors[0]
  return {
    id: prescription?.id || createId(),
    patientEmail: patient.email,
    patientName: patient.name,
    patientId: patient.patientId,
    type: prescription?.type || 'Digital Prescription',
    title: prescription?.title || '',
    appointmentId: prescription?.appointmentId || '',
    consultationDate: prescription?.consultationDate || today(),
    consultationType: prescription?.consultationType || 'In person',
    doctorId: doctor?.id || '',
    items: prescription?.items?.length ? prescription.items.map(item => ({ ...item })) : [blankItem()],
    additionalInstructions: prescription?.additionalInstructions || '',
    uploadedFile: prescription?.uploadedFile || null,
  }
}

export function PrescriptionCenter({ patient, appointments = [], doctors = [], prescriptions = [], clinicSettings = {}, canManage = false, onSave, onUpdate }) {
  const [selectedId, setSelectedId] = useState(null)
  const [mode, setMode] = useState(null)
  const [step, setStep] = useState('edit')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState(() => createDraft(patient, appointments, doctors))
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  const selectedPrescription = prescriptions.find(item => item.id === selectedId)
  const selectedDoctor = doctors.find(item => item.id === draft.doctorId)
    || doctors.find(item => item.name === selectedPrescription?.doctorName)
  const sortedPrescriptions = [...prescriptions].sort((a, b) => String(b.issueDate || '').localeCompare(String(a.issueDate || '')))
  const filteredPrescriptions = sortedPrescriptions.filter(item => [
    item.id, item.doctorName, item.consultationType, item.title, item.issueDate, item.appointmentId, item.type,
  ].join(' ').toLowerCase().includes(search.trim().toLowerCase()))

  const startCreate = type => {
    setDraft(createDraft(patient, appointments, doctors))
    setEditingId(null)
    setSelectedId(null)
    setMode(type)
    setStep('edit')
    setError('')
    setSuccess('')
  }

  const startEdit = prescription => {
    setDraft(createDraft(patient, appointments, doctors, prescription))
    setEditingId(prescription.id)
    setSelectedId(null)
    setMode('digital')
    setStep('edit')
    setError('')
    setSuccess('')
  }

  const validate = () => {
    if (!patient?.email || !patient?.name) return 'Patient details are missing.'
    if (!draft.doctorId || !selectedDoctor) return 'Select a prescriber.'
    if (!draft.consultationDate) return 'Enter the consultation date.'
    if (mode === 'upload') {
      if (!draft.title.trim()) return 'Enter a document title.'
      if (!draft.uploadedFile?.dataUrl) return 'Choose a prescription document to upload.'
      return ''
    }
    if (!draft.items.length) return 'Add at least one prescribed item.'
    if (draft.items.some(item => !item.name.trim() || !item.strength.trim() || !item.dosage.trim() || !item.frequency.trim() || !item.duration.trim())) {
      return 'Complete the item name, strength, dosage, frequency and duration for each row.'
    }
    return ''
  }

  const preview = () => {
    const message = validate()
    if (message) {
      setError(message)
      return
    }
    setError('')
    setStep('preview')
  }

  const save = () => {
    const message = validate()
    if (message) {
      setError(message)
      setStep('edit')
      return
    }
    const record = {
      ...draft,
      type: mode === 'upload' ? 'Uploaded Prescription' : 'Digital Prescription',
      status: mode === 'upload' ? 'Uploaded' : 'Issued',
      doctorName: selectedDoctor.name,
      doctorQualifications: selectedDoctor.qualifications || selectedDoctor.title || 'Clinician',
      doctorSpeciality: selectedDoctor.field || selectedDoctor.title || 'Clinical care',
      issueDate: editingId ? prescriptions.find(item => item.id === editingId)?.issueDate || today() : today(),
      items: mode === 'upload' ? [] : draft.items.map(item => ({ ...item })),
      additionalInstructions: draft.additionalInstructions.trim(),
    }
    setSaving(true)
    setError('')
    window.setTimeout(() => {
      const result = editingId ? onUpdate?.(editingId, record) : onSave?.(record)
      setSaving(false)
      if (!result?.ok) {
        setError(result?.message || 'The prescription could not be saved.')
        setStep('edit')
        return
      }
      setMode(null)
      setSelectedId(null)
      setSuccess(result.message || (editingId ? 'Prescription updated successfully.' : 'Prescription created successfully.'))
    }, 350)
  }

  const download = prescription => {
    if (prescription.type === 'Uploaded Prescription' && prescription.uploadedFile?.dataUrl) return
    window.print()
  }

  if (mode) {
    const previewRecord = {
      ...draft,
      type: mode === 'upload' ? 'Uploaded Prescription' : 'Digital Prescription',
      status: mode === 'upload' ? 'Uploaded' : 'Issued',
      doctorName: selectedDoctor?.name || '',
      doctorQualifications: selectedDoctor?.qualifications || selectedDoctor?.title || '',
      doctorSpeciality: selectedDoctor?.field || selectedDoctor?.title || '',
      issueDate: editingId ? prescriptions.find(item => item.id === editingId)?.issueDate || today() : today(),
      items: mode === 'upload' ? [] : draft.items,
    }
    return <section className="prescription-center">
      <div className="prescription-section-heading"><div><span className="eyebrow">{editingId ? 'UPDATE RECORD' : mode === 'upload' ? 'EXTERNAL DOCUMENT' : 'NEW DIGITAL RECORD'}</span><h2>{step === 'preview' ? 'Review prescription' : editingId ? 'Edit prescription' : mode === 'upload' ? 'Upload prescription' : 'Create prescription'}</h2><p>Demo workspace · Medical details are entered by the authorised prescriber.</p></div><button className="content-cancel" type="button" onClick={() => { setMode(null); setError('') }}>Back to list</button></div>
      {step === 'edit' ? <div className="prescription-editor">
        <section className="prescription-form-panel">
          <h3>Patient information</h3>
          <div className="prescription-readonly-grid"><div><span>Patient</span><strong>{patient.name}</strong></div><div><span>Patient ID</span><strong>{patient.patientId}</strong></div></div>
        </section>
        <section className="prescription-form-panel">
          <h3>Consultation</h3>
          <label className="prescription-field"><span>Related appointment</span><select value={draft.appointmentId} onChange={event => {
            const appointment = appointments.find(item => item.id === event.target.value)
            setDraft(current => ({ ...current, appointmentId: event.target.value, consultationDate: appointment?.dateISO || current.consultationDate, consultationType: appointment?.type || current.consultationType }))
          }}><option value="">No linked appointment</option>{appointments.map(item => <option key={item.id} value={item.id}>{item.id} · {item.service} · {item.date}</option>)}</select></label>
          <div className="prescription-input-grid">
            <label className="prescription-field"><span>Consultation date</span><input type="date" value={draft.consultationDate} onChange={event => setDraft(current => ({ ...current, consultationDate: event.target.value }))} required /></label>
            <label className="prescription-field"><span>Consultation type</span><select value={draft.consultationType} onChange={event => setDraft(current => ({ ...current, consultationType: event.target.value }))}><option>In person</option><option>Online</option><option>General consultation</option></select></label>
          </div>
        </section>
        <section className="prescription-form-panel">
          <h3>Prescriber</h3>
          <label className="prescription-field"><span>Doctor</span><select value={draft.doctorId} onChange={event => setDraft(current => ({ ...current, doctorId: event.target.value }))} required><option value="">Select a prescriber</option>{doctors.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          {selectedDoctor && <p className="prescription-doctor-meta">{selectedDoctor.qualifications || selectedDoctor.title || 'Clinician'} · {selectedDoctor.field || selectedDoctor.title || 'Clinical care'}</p>}
        </section>
        {mode === 'upload'
          ? <section className="prescription-form-panel">
            <h3>Uploaded document</h3>
            <label className="prescription-field"><span>Document title</span><input value={draft.title} onChange={event => setDraft(current => ({ ...current, title: event.target.value }))} placeholder="Prescription document" required /></label>
            <label className="prescription-field"><span>File (PDF, PNG or JPEG · up to 500 KB)</span><input type="file" accept=".pdf,image/png,image/jpeg,application/pdf" onChange={event => {
              const file = event.target.files?.[0]
              if (!file) return
              if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)) {
                setError('Choose a PDF, PNG or JPEG document.')
                return
              }
              if (file.size > 500 * 1024) {
                setError('This demo supports files up to 500 KB.')
                return
              }
              const reader = new FileReader()
              reader.onload = () => {
                if (typeof reader.result !== 'string') {
                  setError('The selected file could not be read.')
                  return
                }
                setDraft(current => ({ ...current, uploadedFile: { name: file.name, type: file.type, dataUrl: reader.result } }))
                setError('')
              }
              reader.onerror = () => setError('The selected file could not be read.')
              reader.readAsDataURL(file)
            }} required={!draft.uploadedFile} /></label>
            {draft.uploadedFile && <p className="prescription-file-status">Ready to attach: {draft.uploadedFile.name}</p>}
          </section>
          : <section className="prescription-form-panel">
            <div className="prescription-panel-heading"><h3>Prescribed items</h3><span>{draft.items.length} {draft.items.length === 1 ? 'item' : 'items'}</span></div>
            <div className="prescription-item-editor-list">{draft.items.map((item, index) => <fieldset className="prescription-item-editor" key={index}>
              <legend>Item {index + 1}</legend>
              <button className="prescription-remove-item" type="button" disabled={draft.items.length === 1} onClick={() => setDraft(current => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button>
              <label className="prescription-field prescription-item-name"><span>Medicine / item name</span><input value={item.name} onChange={event => setDraft(current => ({ ...current, items: current.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, name: event.target.value } : entry) }))} placeholder="Enter exactly as prescribed" required /></label>
              {[
                ['strength', 'Strength'], ['dosage', 'Dosage'], ['frequency', 'Frequency'], ['duration', 'Duration'],
              ].map(([key, label]) => <label className="prescription-field" key={key}><span>{label}</span><input value={item[key]} onChange={event => setDraft(current => ({ ...current, items: current.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, [key]: event.target.value } : entry) }))} placeholder="Enter prescriber details" required /></label>)}
              <label className="prescription-field prescription-item-instructions"><span>Instructions (optional)</span><input value={item.instructions} onChange={event => setDraft(current => ({ ...current, items: current.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, instructions: event.target.value } : entry) }))} placeholder="Additional item-specific instructions" /></label>
            </fieldset>)}</div>
            <button type="button" className="button button-outline prescription-add-item" onClick={() => setDraft(current => ({ ...current, items: [...current.items, blankItem()] }))}>+ Add medicine/item</button>
          </section>}
        <section className="prescription-form-panel">
          <h3>Additional instructions</h3>
          <label className="prescription-field"><span>Doctor's notes (optional)</span><textarea rows="4" value={draft.additionalInstructions} onChange={event => setDraft(current => ({ ...current, additionalInstructions: event.target.value }))} placeholder="Enter any additional instructions from the prescriber" /></label>
        </section>
        {error && <p className="operation-feedback error" role="alert">{error}</p>}
        <div className="prescription-form-actions"><button type="button" className="button button-primary" onClick={preview}>Preview prescription <span>↗</span></button></div>
      </div> : <>
        <PrescriptionDocument prescription={previewRecord} patient={patient} clinicSettings={clinicSettings} preview />
        {error && <p className="operation-feedback error" role="alert">{error}</p>}
        <div className="prescription-form-actions"><button type="button" className="button button-outline" onClick={() => setStep('edit')} disabled={saving}>Back to edit</button><button type="button" className="button button-primary" onClick={save} disabled={saving}>{saving ? 'Saving prescription…' : editingId ? 'Save changes' : 'Save prescription'} {!saving && <span>✓</span>}</button></div>
      </>}
    </section>
  }

  if (selectedPrescription) return <div className="prescription-center">
    <PrescriptionDocument
      prescription={selectedPrescription}
      patient={patient}
      clinicSettings={clinicSettings}
      onBack={() => setSelectedId(null)}
      onEdit={canManage && selectedPrescription.type !== 'Uploaded Prescription' ? () => startEdit(selectedPrescription) : undefined}
      onDownload={() => download(selectedPrescription)}
    />
  </div>

  return <section className="prescription-center">
    <div className="prescription-section-heading"><div><span className="eyebrow">{canManage ? 'PATIENT RECORD' : 'YOUR HEALTH RECORD'}</span><h2>Prescriptions</h2><p>{canManage ? `Prescription history for ${patient.name}.` : 'Documents shared with you by your care team.'}</p></div>
      {canManage && <div className="prescription-header-actions"><button type="button" className="button button-outline" onClick={() => startCreate('upload')}>Upload prescription</button><button type="button" className="button button-primary" onClick={() => startCreate('digital')}>+ Create prescription</button></div>}
    </div>
    {!canManage && <div className="prescription-demo-note"><strong>Demonstration records</strong><span>These records are for this local demo only. Follow the advice given by your licensed clinician.</span></div>}
    {success && <p className="operation-feedback success" role="status">{success}</p>}
    {prescriptions.length > 0 && <label className="prescription-search"><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by ID, doctor or date" aria-label="Search prescriptions" /></label>}
    {!prescriptions.length ? <EmptyState title="No prescriptions yet" text="Prescriptions issued or shared after your consultations will appear here." /> : !filteredPrescriptions.length ? <EmptyState title="No matching prescriptions" text="Try another prescription ID, doctor or date." /> : <div className="prescription-list">{filteredPrescriptions.map(item => <article className="prescription-list-card" key={item.id}>
      <div className="prescription-list-main"><span className="eyebrow">{item.type === 'Uploaded Prescription' ? 'UPLOADED PRESCRIPTION' : 'DIGITAL PRESCRIPTION'}</span><h3>Prescription #{item.id}</h3><p>{item.doctorName || 'Prescriber not specified'} · {formatDate(item.issueDate)}</p><span className="prescription-consultation">{item.consultationType || 'Consultation'}{item.appointmentId ? ` · ${item.appointmentId}` : ''}</span></div>
      <div className="prescription-list-meta"><Badge tone={statusTone(item.status)}>{item.status || 'Issued'}</Badge><button type="button" className="text-link" onClick={() => setSelectedId(item.id)}>View prescription →</button>{item.type === 'Uploaded Prescription' && item.uploadedFile?.dataUrl
        ? <a className="text-link" href={item.uploadedFile.dataUrl} download={item.uploadedFile.name || `${item.id}-document`}>Download document ↓</a>
        : <button type="button" className="text-link" onClick={() => { setSelectedId(item.id); window.setTimeout(() => window.print(), 100) }}>Download PDF ↓</button>}</div>
    </article>)}</div>}
  </section>
}

function PrescriptionDocument({ prescription, patient, clinicSettings, onBack, onEdit, onDownload, preview = false }) {
  const uploaded = prescription.type === 'Uploaded Prescription'
  const uploadedImage = isImageFile(prescription)
  return <>
    {!preview && <div className="prescription-detail-actions no-print"><button type="button" className="button button-outline" onClick={onBack}>← Back</button><div>{onEdit && <button type="button" className="button button-outline" onClick={onEdit}>Edit details</button>}{uploaded && prescription.uploadedFile?.dataUrl
      ? <a className="button button-primary" href={prescription.uploadedFile.dataUrl} download={prescription.uploadedFile.name || `${prescription.id}-document`}>Download document ↓</a>
      : <button type="button" className="button button-primary" onClick={onDownload}>Download PDF ↓</button>}<button type="button" className="button button-outline" onClick={() => window.print()}>Print</button></div></div>}
    <article className={`prescription-document prescription-print-area ${preview ? 'prescription-preview' : ''}`}>
      <div className="prescription-document-header"><span className="prescription-brand-mark">n</span><div><strong>{clinicSettings.clinicName || 'Nourish Clinic'}</strong><span>{clinicSettings.address || 'Clinic & Wellness'}</span><span>{clinicSettings.contactEmail || ''}{clinicSettings.phone ? ` · ${clinicSettings.phone}` : ''}</span></div><Badge tone="gold">DEMO DATA</Badge></div>
      <div className="prescription-document-title"><div><span className="eyebrow">{uploaded ? 'UPLOADED PRESCRIPTION' : 'DIGITAL PRESCRIPTION'}</span><h2>{uploaded ? prescription.title || 'Uploaded prescription' : 'Prescription'}</h2></div><div><strong>#{prescription.id}</strong><span>Issued {formatDate(prescription.issueDate)}</span></div></div>
      <div className="prescription-document-grid">
        <section><span className="prescription-document-label">PATIENT</span><strong>{patient.name}</strong><span>Patient ID · {patient.patientId}</span></section>
        <section><span className="prescription-document-label">PRESCRIBER</span><strong>{prescription.doctorName || 'Not specified'}</strong><span>{prescription.doctorQualifications || 'Clinician'}</span><span>{prescription.doctorSpeciality || ''}</span></section>
        <section><span className="prescription-document-label">CONSULTATION</span><strong>{prescription.consultationType || 'Consultation'}</strong><span>{formatDate(prescription.consultationDate)}</span><span>{prescription.appointmentId ? `Reference · ${prescription.appointmentId}` : 'No appointment reference'}</span></section>
      </div>
      {uploaded ? <section className="prescription-document-items">
        <h3>Attached document</h3>
        {prescription.uploadedFile?.dataUrl ? uploadedImage
          ? <img className="prescription-upload-preview" src={prescription.uploadedFile.dataUrl} alt={prescription.title || prescription.uploadedFile.name || 'Uploaded prescription'} />
          : <a className="prescription-upload-file" href={prescription.uploadedFile.dataUrl} download={prescription.uploadedFile.name || `${prescription.id}-document`}>Open or download {prescription.uploadedFile.name || 'uploaded document'} ↓</a>
          : <p className="muted">No file is attached to this record.</p>}
      </section> : <section className="prescription-document-items">
        <h3>Prescribed items</h3>
        {prescription.items?.length ? <div className="prescription-item-table-wrap"><table className="prescription-item-table"><thead><tr><th>Medicine / item</th><th>Strength</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead><tbody>{prescription.items.map((item, index) => <tr key={`${item.name}-${index}`}><td>{item.name}</td><td>{item.strength}</td><td>{item.dosage}</td><td>{item.frequency}</td><td>{item.duration}</td><td>{item.instructions || '—'}</td></tr>)}</tbody></table></div> : <p className="muted">No item details have been entered.</p>}
      </section>}
      {prescription.additionalInstructions && <section className="prescription-document-notes"><h3>Additional instructions</h3><p>{prescription.additionalInstructions}</p></section>}
      <footer className="prescription-document-footer"><div><span>Issued by</span><strong>{prescription.doctorName || 'Not specified'}</strong><span>{formatDate(prescription.issueDate)}</span></div><span className="prescription-demo-footer">Demonstration record only · Not a real prescription</span></footer>
    </article>
    {!preview && <p className="prescription-print-hint no-print">Use your browser’s print dialog and choose “Save as PDF” to download a PDF copy.</p>}
  </>
}
