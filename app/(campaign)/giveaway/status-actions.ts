'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { receiptId } from '@/lib/giveaway/security'
import { revokeAdminTexts, revokeMarketing } from '@/lib/giveaway/store'

export async function revokeAction(token:string) {
  const id=receiptId(token)
  if(id) await revokeMarketing(id)
  revalidatePath(`/giveaway/status/${token}`)
  redirect(`/giveaway/status/${token}?updated=1`)
}
export async function revokeAdminTextsAction(token:string) {
  const id=receiptId(token)
  if(id) await revokeAdminTexts(id)
  revalidatePath(`/giveaway/status/${token}`)
  redirect(`/giveaway/status/${token}?updated=1`)
}
