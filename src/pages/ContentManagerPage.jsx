import { useState } from 'react'

const collectionFields = {
  services: {
    label: 'Services',
    identity: 'id',
    identitySource: 'name',
    fields: [
      ['name', 'Service name'], ['category', 'Category'], ['detail', 'Description', 'textarea'],
      ['duration', 'Duration'], ['price', 'Price (PKR)', 'number'], ['image', 'Image URL or Unsplash image ID'],
    ],
    blank: { id: '', name: '', category: '', detail: '', duration: '', price: 0, image: '' },
  },
  doctors: {
    label: 'Doctors',
    identity: 'id',
    identitySource: 'name',
    fields: [
      ['name', 'Name'], ['title', 'Role / title'], ['field', 'Specialty'], ['experience', 'Experience'],
      ['bio', 'Biography', 'textarea'], ['branches', 'Locations'], ['qualifications', 'Qualifications'],
      ['image', 'Image URL or Unsplash image ID'],
    ],
    blank: { id: '', name: '', title: '', field: '', experience: '', bio: '', branches: '', qualifications: '', image: '' },
  },
  branches: {
    label: 'Locations',
    identity: 'id',
    identitySource: 'name',
    fields: [
      ['name', 'Location name'], ['address', 'Address'], ['phone', 'Phone'], ['hours', 'Opening hours'],
      ['mapUrl', 'Map URL'],
    ],
    blank: { id: '', name: '', address: '', phone: '', hours: '', mapUrl: '' },
  },
  products: {
    label: 'Medicines',
    identity: 'id',
    identitySource: 'name',
    fields: [
      ['name', 'Medicine name'], ['category', 'Category'], ['price', 'Price (PKR)', 'number'],
      ['stock', 'Starting stock', 'number'], ['desc', 'Description', 'textarea'],
      ['image', 'Image URL or Unsplash image ID'],
    ],
    blank: { id: '', name: '', category: '', price: 0, stock: 0, desc: '', image: '' },
  },
  posts: {
    label: 'Journal posts',
    identity: 'slug',
    identitySource: 'title',
    fields: [
      ['title', 'Title'], ['category', 'Category'], ['author', 'Author'], ['date', 'Publish date'], ['status', 'Status (Published or Draft)'],
      ['text', 'Article text', 'textarea'], ['image', 'Image URL or Unsplash image ID'],
    ],
    blank: { slug: '', title: '', category: '', author: '', date: '', text: '', image: '' },
  },
}

const pageFields = {
  home: [
    ['heroEyebrow', 'Hero label'], ['heroTitle', 'Hero title'], ['heroAccent', 'Hero title accent'],
    ['heroDescription', 'Hero description', 'textarea'], ['heroImage', 'Hero image URL or Unsplash image ID'],
    ['heroImageAlt', 'Hero image description'], ['personalImage', 'Personal care image URL or Unsplash image ID'],
    ['personalImageAlt', 'Personal care image description'], ['heroNoteTitle', 'Hero note title'], ['heroNoteText', 'Hero note text'],
    ['proofTitle', 'Community message'], ['proofText', 'Community subtext'],
    ['trustHeading', 'Trust strip label'], ['trustItems', 'Trust strip items (one per line)', 'lines'],
    ['servicesEyebrow', 'Services section label'], ['servicesTitle', 'Services section title'],
    ['servicesDescription', 'Services section description', 'textarea'],
    ['doctorEyebrow', 'Clinician section label'], ['doctorCaption', 'Clinician image caption'],
    ['doctorTitle', 'Clinician section title'], ['doctorDescription', 'Clinician section description', 'textarea'],
    ['doctorButton', 'Clinician button label'], ['shopEyebrow', 'Shop section label'], ['shopTitle', 'Shop section title'],
    ['shopDescription', 'Shop section description', 'textarea'], ['journalEyebrow', 'Journal section label'],
    ['journalTitle', 'Journal section title'], ['journalAccent', 'Journal title accent'],
    ['closingEyebrow', 'Closing section label'], ['closingTitle', 'Closing title'],
    ['closingAccent', 'Closing title accent'], ['closingDescription', 'Closing description', 'textarea'],
  ],
  about: [
    ['eyebrow', 'Page label'], ['title', 'Title'], ['accent', 'Title accent'],
    ['description', 'Introduction', 'textarea'], ['image', 'Image URL or Unsplash image ID'],
    ['imageAlt', 'Image description'], ['approachEyebrow', 'Approach label'],
    ['approachTitle', 'Approach heading'], ['values', 'Approach values (title | description per line)', 'pairs'],
    ['branchesEyebrow', 'Locations label'], ['branchesTitle', 'Locations heading'],
    ['branchesDescription', 'Locations description', 'textarea'],
  ],
  services: [
    ['eyebrow', 'Page label'], ['title', 'Title'], ['accent', 'Title accent'], ['description', 'Introduction', 'textarea'],
  ],
  shop: [
    ['eyebrow', 'Page label'], ['title', 'Title'], ['accent', 'Title accent'], ['description', 'Introduction', 'textarea'],
  ],
  journal: [
    ['eyebrow', 'Page label'], ['title', 'Title'], ['accent', 'Title accent'],
    ['description', 'Introduction', 'textarea'], ['articleSectionTitle', 'Article section heading'],
    ['articleClosing', 'Article closing text', 'textarea'],
  ],
  booking: [
    ['eyebrow', 'Page label'], ['title', 'Title'], ['accent', 'Title accent'], ['description', 'Introduction', 'textarea'],
  ],
}

const settingsFields = [
  ['clinicName', 'Clinic name'], ['brandLabel', 'Brand text'], ['brandTagline', 'Brand subtitle'],
  ['footerTagline', 'Footer description', 'textarea'], ['contactEmail', 'Contact email'], ['phone', 'Phone'],
  ['address', 'Address'], ['openingHours', 'Opening hours'], ['whatsappUrl', 'WhatsApp URL'],
  ['bookButtonLabel', 'Booking button label'], ['navLinks', 'Header links (label | route per line)', 'links'],
  ['footerLinks', 'Footer links (label | route per line)', 'links'],
  ['socialLinks', 'Social links (label | URL per line)', 'social'],
]

const pageLabels = { home: 'Home page', about: 'About page', services: 'Services page', shop: 'Shop page', journal: 'Journal page', booking: 'Booking page' }

function slugify(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function serializeField(value, type) {
  if (type === 'lines') return Array.isArray(value) ? value.join('\n') : ''
  if (type === 'pairs' || type === 'links' || type === 'social') return typeof value === 'string' ? value : Array.isArray(value) ? value.map(item => `${item.title || item.label || ''} | ${item.description || item.path || item.url || ''}`).join('\n') : ''
  return value ?? ''
}

function parseField(value, type) {
  if (type === 'lines') return value.split('\n').map(line => line.trim()).filter(Boolean)
  if (type === 'pairs' || type === 'links' || type === 'social') {
    return value.split('\n').map(line => line.split('|').map(part => part.trim())).filter(parts => parts[0] && parts[1]).map(([first, second]) => type === 'pairs' ? { title: first, description: second } : type === 'social' ? { label: first, url: second } : { label: first, [second.startsWith('/') || second.startsWith('http') ? 'path' : 'url']: second })
  }
  return value
}

function labelFor(record, config) {
  return record[config.identitySource] || 'Untitled item'
}

export function ContentManagerPage({ content, onContentChange, initialSection, initialAction }) {
  const startingCollection = collectionFields[initialSection] ? initialSection : null
  const [section, setSection] = useState(startingCollection || 'home')
  const [draft, setDraft] = useState(() => startingCollection
    ? initialAction === 'add' ? { ...collectionFields[startingCollection].blank } : null
    : { ...content.pages.home })
  const [selectedIndex, setSelectedIndex] = useState(startingCollection && initialAction === 'add' ? -1 : null)
  const [confirmIndex, setConfirmIndex] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const isCollection = Boolean(collectionFields[section])
  const isSettings = section === 'settings'
  const fields = isCollection ? collectionFields[section].fields : isSettings ? settingsFields : pageFields[section]
  const source = isSettings ? content.settings : isCollection ? content[section] : content.pages[section]

  const openSection = nextSection => {
    setSection(nextSection)
    setSelectedIndex(null)
    setConfirmIndex(null)
    setError('')
    setMessage('')
    if (collectionFields[nextSection]) setDraft(null)
    else setDraft({ ...(nextSection === 'settings' ? content.settings : content.pages[nextSection]) })
  }

  const updateDraft = (key, value) => setDraft(current => ({ ...current, [key]: value }))
  const editItem = (item, index) => {
    setSelectedIndex(index)
    setConfirmIndex(null)
    setError('')
    setMessage('')
    setDraft({ ...item })
  }
  const addItem = () => {
    setSelectedIndex(-1)
    setConfirmIndex(null)
    setError('')
    setMessage('')
    setDraft({ ...collectionFields[section].blank })
  }

  const save = event => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (isCollection) {
      const config = collectionFields[section]
      const record = { ...draft }
      const sourceName = String(record[config.identitySource] || '').trim()
      if (!sourceName) { setError(`${config.fields[0][1]} is required.`); return }
      record[config.identity] = String(record[config.identity] || slugify(sourceName) || `${section}-${Date.now()}`).trim()
      config.fields.filter(([, , type]) => type === 'number').forEach(([key]) => { record[key] = Math.max(0, Number(record[key]) || 0) })
      const collision = source.some((item, index) => index !== selectedIndex && item[config.identity] === record[config.identity])
      if (collision) { setError('That item ID is already in use. Choose a unique ID.'); return }
      const next = selectedIndex === -1 ? [...source, record] : source.map((item, index) => index === selectedIndex ? record : item)
      onContentChange(current => ({ ...current, [section]: next }), `${config.label}: ${sourceName}`)
      setSelectedIndex(null)
      setDraft(null)
      setMessage(`${config.label.slice(0, -1)} saved.`)
      return
    }

    const savedDraft = { ...draft }
    fields.filter(([, , type]) => ['lines', 'pairs', 'links', 'social'].includes(type)).forEach(([key, , type]) => {
    savedDraft[key] = parseField(typeof draft[key] === 'string' ? draft[key] : serializeField(draft[key], type), type)
    })
    onContentChange(current => isSettings
    ? { ...current, settings: { ...current.settings, ...savedDraft } }
    : { ...current, pages: { ...current.pages, [section]: { ...current.pages[section], ...savedDraft } } }, isSettings ? 'Site settings' : pageLabels[section])
    setMessage(`${isSettings ? 'Site settings' : pageLabels[section]} saved.`)
  }

  const removeItem = index => {
    const config = collectionFields[section]
    const removed = source[index]
    onContentChange(current => ({ ...current, [section]: current[section].filter((_, itemIndex) => itemIndex !== index) }), `${config.label} removed: ${labelFor(removed, config)}`)
    if (selectedIndex === index) { setSelectedIndex(null); setDraft(null) }
    setConfirmIndex(null)
    setMessage(`${labelFor(removed, config)} removed.`)
  }

  const renderFields = () => fields.map(([key, label, type]) => {
    const value = draft?.[key]
    const serialized = serializeField(value, type)
    return <label className="content-field" key={key}><span>{label}</span>{type === 'textarea' || type === 'lines' || type === 'pairs' || type === 'links'
      || type === 'social' ? <textarea rows={type === 'textarea' ? 4 : 5} value={serialized} onChange={event => updateDraft(key, event.target.value)} />
      : <input type={type === 'number' ? 'number' : 'text'} min={type === 'number' ? 0 : undefined} value={value ?? ''} onChange={event => updateDraft(key, type === 'number' ? event.target.value : event.target.value)} />}{type === 'links' && <small>Use one item per line. Separate label and route/URL with |.</small>}{key === 'image' || key === 'heroImage' ? <small>Accepts a full image URL or an Unsplash image ID.</small> : null}</label>
  })

  return <section className="content-manager">
    <div className="content-intro"><div><h2>Website content</h2><p>Changes save in this browser and appear on the public pages right away.</p></div><span className="badge">Live content</span></div>
    <div className="content-tabs" aria-label="Content sections">
      <div><strong>Pages & settings</strong>{['home', 'about', 'services', 'shop', 'journal', 'booking', 'settings'].map(key => <button key={key} className={section === key ? 'selected' : ''} onClick={() => openSection(key)}>{key === 'settings' ? 'Site settings' : pageLabels[key]}</button>)}</div>
      <div><strong>Public collections</strong>{Object.entries(collectionFields).map(([key, config]) => <button key={key} className={section === key ? 'selected' : ''} onClick={() => openSection(key)}>{config.label}</button>)}</div>
    </div>
    <div className={isCollection ? 'content-workspace collection-workspace' : 'content-workspace'}>
      {isCollection && <div className="content-list"><div className="content-list-heading"><strong>{collectionFields[section].label}</strong><button className="button button-primary" type="button" onClick={addItem}>+ Add</button></div>{source.map((item, index) => <div className={selectedIndex === index ? 'content-list-item selected' : 'content-list-item'} key={item[collectionFields[section].identity] || index}><button type="button" onClick={() => editItem(item, index)}><strong>{labelFor(item, collectionFields[section])}</strong><span>{item.category || item.title || item.field || item.address || ''}</span></button>{confirmIndex === index ? <span className="content-confirm"><button type="button" onClick={() => removeItem(index)}>Remove</button><button type="button" onClick={() => setConfirmIndex(null)}>Keep</button></span> : <button className="content-remove" type="button" aria-label={`Remove ${labelFor(item, collectionFields[section])}`} onClick={() => setConfirmIndex(index)}>Remove</button>}</div>)}{!source.length && <p className="content-empty">No items yet. Add the first one.</p>}</div>}
      <form className="content-editor" onSubmit={save}>
        <div className="content-editor-heading"><div><span className="eyebrow">{isCollection ? collectionFields[section].label : isSettings ? 'GLOBAL SETTINGS' : 'PAGE COPY'}</span><h3>{isCollection ? draft ? selectedIndex === -1 ? 'Add item' : 'Edit item' : 'Select an item' : isSettings ? 'Site settings' : pageLabels[section]}</h3></div>{isCollection && draft && <button className="content-cancel" type="button" onClick={() => { setDraft(null); setSelectedIndex(null); setError('') }}>Cancel</button>}</div>
        {draft ? <>{error && <p role="alert" className="content-error">{error}</p>}{message && <p role="status" className="content-message">{message}</p>}<div className="content-fields">{renderFields()}</div><button className="button button-primary" type="submit">{isCollection ? 'Save item' : 'Save changes'}</button></> : <p className="content-empty">Select an item to edit, or add a new item.</p>}
      </form>
    </div>
  </section>
}
