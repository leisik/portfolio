import { Resend } from 'resend'

export const config = {
  path: '/api/contact',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip'] },
}

const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character])
}

function renderContactEmail({ name, email, message }) {
  const messageHtml = escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>')

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0;padding:0;background-color:#f5f3ee;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f5f3ee;table-layout:fixed;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <!--[if mso]><table role="presentation" width="560" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;table-layout:fixed;background-color:#fff;border:1px solid #dedad2;border-radius:12px;font-family:Arial,sans-serif;color:#242424;">
            <tr>
              <td style="padding:28px 24px;">
                <h1 style="margin:0 0 24px;font-size:26px;line-height:32px;font-weight:600;">New portfolio inquiry</h1>
                <p style="margin:0;font-size:16px;line-height:24px;overflow-wrap:anywhere;word-wrap:break-word;">
                  <strong>${escapeHtml(name)}</strong><br>
                  <span style="color:#6b6660;">${escapeHtml(email)}</span>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;border-top:1px solid #dedad2;font-size:16px;line-height:26px;overflow-wrap:anywhere;word-wrap:break-word;">
                ${messageHtml}
              </td>
            </tr>
          </table>
          <!--[if mso]></td></tr></table><![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`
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
      html: renderContactEmail({ name, email, message }),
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
