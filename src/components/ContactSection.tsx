import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { useCopy } from './language-context'
import { Icon, type IconName } from './portfolio-ui'

type Field = 'name' | 'email' | 'message'

const fields = [
  { key: 'name', icon: 'user', type: 'text', autoComplete: 'name', maxLength: 100 },
  { key: 'email', icon: 'mail', type: 'email', autoComplete: 'email', maxLength: 254 },
  { key: 'message', icon: 'message', type: undefined, autoComplete: undefined, maxLength: 1800 },
] as const satisfies readonly { key: Field; icon: IconName; type?: string; autoComplete?: string; maxLength: number }[]

// Matches the check in netlify/functions/contact.mjs.
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

export function ContactSection() {
  const copy = useCopy()
  const labels = copy.contactForm
  const emailLink = `mailto:${profile.email}`

  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const [invalid, setInvalid] = useState<Partial<Record<Field, boolean>>>({})
  const success = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'sent') success.current?.focus()
  }, [status])

  async function sendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const message = String(data.get('message')).trim()

    const errors = { name: !name, email: !emailPattern.test(email), message: !message }
    setInvalid(errors)
    const firstInvalid = fields.find(({ key }) => errors[key])
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid.key}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })
      if (!response.ok || (await response.json()).ok !== true) {
        setStatus('error')
        return
      }
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return <section className="frame contact" id="contact" aria-labelledby="contact-heading">
    <h2 className="section-heading" id="contact-heading" data-home-reveal="contact"><span>{copy.contactLabel}</span></h2>
    <p className="contact-intro" data-home-reveal="contact">
      <span>{copy.contactIntro}</span>
      <span>{copy.contactOutro}</span>
    </p>

    <div className="contact-layout">
      <div>
        {status !== 'sent' && <form className="contact-form" onSubmit={sendEmail} noValidate aria-describedby="contact-form-status" data-home-stagger>
            {fields.map(({ key, icon, type, autoComplete, maxLength }) => {
              const props = {
                id: `contact-${key}`,
                name: key,
                // A blank placeholder lets CSS detect an empty field with :placeholder-shown.
                placeholder: ' ',
                maxLength,
                readOnly: status === 'sending',
                required: true,
                'aria-invalid': invalid[key] || undefined,
                'aria-describedby': invalid[key] ? `contact-${key}-error` : undefined,
                onInput: () => setInvalid((current) => current[key] ? { ...current, [key]: false } : current),
              }
              return <div className="contact-field" key={key}>
                <label htmlFor={props.id}>{labels[key]} <span aria-hidden="true">*</span></label>
                <div className="contact-control">
                  <Icon name={icon} size={19} />
                  {key === 'message' ? <textarea {...props} rows={4} /> : <input {...props} type={type} autoComplete={autoComplete} />}
                </div>
                {invalid[key] && <p className="contact-field-error" id={`contact-${key}-error`}>{labels.errors[key]}</p>}
              </div>
            })}
            <button className="button button-dark contact-submit" type="submit" aria-disabled={status === 'sending'}>
              <Icon name="send" size={16} />
              {status === 'sending' ? labels.sending : labels.send}
            </button>
        </form>}
        <div id="contact-form-status" role="status">
          {status === 'sending' && <span className="visually-hidden">{labels.sending}</span>}
          {status === 'error' && <p className="contact-form-error">{labels.error}</p>}
          {status === 'sent' && <div className="contact-success" ref={success} tabIndex={-1}>
            <span className="contact-success-icon"><Icon name="mailCheck" size={30} /></span>
            <p>{labels.sent}</p>
          </div>}
        </div>
      </div>

      <address className="contact-details">
        <ul data-home-stagger>
          <li><a href={emailLink}><Icon name="mail" />{profile.email}</a></li>
          <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Icon name="linkedin" />{profile.linkedin.replace(/^https:\/\/(?:www\.)?/, '').replace(/\/$/, '')}<Icon name="up" size={13} /></a></li>
          <li><a href={profile.github} target="_blank" rel="noopener noreferrer"><Icon name="github" />{profile.github.replace(/^https:\/\//, '')}<Icon name="up" size={13} /></a></li>
          <li><Icon name="location" />{labels.location}</li>
        </ul>
      </address>
    </div>
  </section>
}
