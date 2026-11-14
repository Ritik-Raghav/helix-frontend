import { useRemote } from '@/hooks/useRemote'
import { getPlan, getProgramme, getProgrammesHub } from '../api/programmesApi'
import type { ProgrammeSlug } from '../model/types'

export const useProgrammesHub = () => useRemote(getProgrammesHub, 'programmes', "We couldn't load your programmes.")

export const useProgramme = (slug: ProgrammeSlug) =>
  useRemote(() => getProgramme(slug), `programme:${slug}`, "We couldn't load this programme.", "We couldn't find that programme.")

export const usePlan = () => useRemote(getPlan, 'plan', "We couldn't load your plan.")
