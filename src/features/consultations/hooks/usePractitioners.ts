import { getPractitioners } from '../api/consultationsApi'
import { useRemote } from '@/hooks/useRemote'

export const usePractitioners = () => useRemote(getPractitioners, 'practitioners', "We couldn't load the practitioners.")
