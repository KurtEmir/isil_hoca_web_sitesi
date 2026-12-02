const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const DEFAULT_FROM    = 'İletişim Formu - Işıl Boy Ergül <onboarding@resend.dev>'

export const isMailConfigured = Boolean(process.env.RESEND_API_KEY)

function mailBody({ name, email, organization, subject, message }) {
  return [
    `Ad Soyad: ${name}`,
    `E-posta: ${email}`,
    `Kurum: ${organization || '-'}`,
    `Konu: ${subject}`,
    '',
    message,
  ].join('\n')
}

export async function sendContactMail(payload, to) {
  if (!isMailConfigured || !to) return false

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from:     process.env.RESEND_FROM || DEFAULT_FROM,
        to:       [to],
        reply_to: payload.email,
        subject:  `Web sitesi: ${payload.subject} — ${payload.name}`,
        text:     mailBody(payload),
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      console.error('[contact] e-posta gönderilemedi:', response.status, await response.text())
      return false
    }
    return true
  } catch (error) {
    console.error('[contact] e-posta gönderilemedi:', error.message)
    return false
  }
}
