export interface LegalSection {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface LegalDocument {
  title: string
  eyebrow: string
  intro: string
  /** "draft" shows a notice that the wording awaits legal approval. Set "approved" with `effective` once signed off. */
  status: 'draft' | 'approved'
  /** ISO date the approved version takes effect. */
  effective: string | null
  sections: LegalSection[]
}
