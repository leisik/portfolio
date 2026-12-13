import { Resend } from 'resend'

export const config = {
  path: '/api/contact',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip'] },
}

export default async function contact(request) {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return new Response(null, { status: 415 })
  }

  const body = await request.text()
  if (body.length > 15000) return new Response(null, { status: 413 })

  let fields
  try {
    fields = JSON.parse(body)
  } catch {
    return new Response(null, { status: 400 })
  }

  const name = typeof fields?.name === 'string' ? fields.name.trim() : ''
  const email = typeof fields?.email === 'string' ? fields.email.trim() : ''
  const message = typeof fields?.message === 'string' ? fields.message.trim() : ''
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
      email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      !message || message.length > 1800) {
    return new Response(null, { status: 400 })
  }

  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env
  if (!RESEND_API_KEY || !CONTACT_FROM || !CONTACT_TO) {
    return new Response(null, { status: 503 })
  }

  try {
    const { data, error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM,
      to: CONTACT_TO,
      replyTo: email,
      subject: `Portfolio inquiry from ${name}`,
      text: `${message}\n\n${name}\nReply to: ${email}`,
    })
    if (error || !data?.id) {
      console.error('Resend contact submission failed', error?.name)
      return new Response(null, { status: 502 })
    }
    console.info('Resend contact email accepted', data.id)
    return Response.json({ ok: true })
  } catch {
    console.error('Resend contact request failed')
    return new Response(null, { status: 502 })
  }
}
