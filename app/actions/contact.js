'use server'
import { createPublicSupabaseClient } from '@/lib/supabase/public'
import { invalidContactFields } from '@/lib/contactValidation'
import { sendContactMail } from '@/lib/contactMail'
import { getContent } from '@/lib/content'

const clip = (value, max) => String(value ?? '').trim().slice(0, max)

async function saveToDatabase(payload) {
  const supabase = createPublicSupabaseClient()
  if (!supabase) return false

  try {
    const { error } = await supabase.from('messages').insert(payload)
    if (error) {
      console.error('[contact] mesaj kaydedilemedi:', error.message)
      return false
    }
    return true
  } catch (error) {
    console.error('[contact] mesaj kaydedilemedi:', error.message)
    return false
  }
}

export async function sendMessage(_previousState, formData) {
  if (clip(formData.get('website'), 10)) return { status: 'success' }

  const payload = {
    name:         clip(formData.get('name'), 120),
    email:        clip(formData.get('email'), 200),
    organization: clip(formData.get('organization'), 200) || null,
    subject:      clip(formData.get('subject'), 200),
    message:      clip(formData.get('message'), 5000),
  }

  const fields = invalidContactFields(payload)
  if (fields.length > 0) return { status: 'error', code: 'invalid', fields }

  const contact = await getContent('contact')
  const [mailed, saved] = await Promise.all([
    sendContactMail(payload, contact.email),
    saveToDatabase(payload),
  ])

  if (!mailed && !saved) return { status: 'error', code: 'unavailable' }
  return { status: 'success' }
}
