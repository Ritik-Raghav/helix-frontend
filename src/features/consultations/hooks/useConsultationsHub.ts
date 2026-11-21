import { getConsultationsHub } from '../api/consultationsApi'
import { forgetRemote, useRemote } from '@/hooks/useRemote'

const KEY = 'hub'

export const useConsultationsHub = () => useRemote(getConsultationsHub, KEY, "We couldn't load your consultations.")

/** After booking, moving or cancelling: the remembered hub is out of date. */
export const forgetConsultationsHub = () => forgetRemote(KEY)
