import { getConsultationsHub } from '../api/consultationsApi'
import { useRemote } from '@/hooks/useRemote'

export const useConsultationsHub = () => useRemote(getConsultationsHub, 'hub', "We couldn't load your consultations.")
