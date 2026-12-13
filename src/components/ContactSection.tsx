import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'

export function ContactSection() {
  const copy = useCopy()
  const labels = copy.contactForm
  const emailLink = `mailto:${profile.email}`

  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function sendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name')).trim()
    const email = String(fields.get('email')).trim()
    const message = String(fields.get('message')).trim()
    const messageField = form.elements.namedItem('message')

    if (!message && messageField instanceof HTMLTextAreaElement) {
      messageField.setCustomValidity(labels.emptyMessage)
      messageField.reportValidity()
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
        {status !== 'sent' && <form className="contact-form" onSubmit={sendEmail} aria-describedby="contact-form-status" data-home-stagger>
            <label className="contact-field">
              <Icon name="user" size={19} />
              <span className="visually-hidden">{labels.name}</span>
              <input name="name" autoComplete="name" placeholder={labels.name} pattern=".*\S.*" maxLength={100} readOnly={status === 'sending'} required />
            </label>
            <label className="contact-field">
              <Icon name="mail" size={19} />
              <span className="visually-hidden">{labels.email}</span>
              <input name="email" type="email" autoComplete="email" placeholder={labels.email} maxLength={254} readOnly={status === 'sending'} required />
            </label>
            <label className="contact-field contact-field-message">
              <Icon name="message" size={19} />
              <span className="visually-hidden">{labels.message}</span>
              <textarea name="message" placeholder={labels.message} rows={4} maxLength={1800} readOnly={status === 'sending'} required
                onInput={(event) => event.currentTarget.setCustomValidity('')} />
            </label>
            <button className="button button-dark contact-submit" type="submit" disabled={status === 'sending'}>
              <Icon name="send" size={16} />
              {status === 'sending' ? labels.sending : labels.send}
            </button>
        </form>}
        <div id="contact-form-status" role="status">
          {status === 'sending' && <span className="visually-hidden">{labels.sending}</span>}
          {status === 'error' && <p className="contact-form-error">{labels.error}</p>}
          {status === 'sent' && <div className="contact-success">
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
