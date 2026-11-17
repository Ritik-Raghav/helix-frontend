import type { LegalDocument } from './types'

/**
 * Terms of use. Written from how HELIXA works today; the legal team must review and complete them (including
 * governing law and liability) and approve them, then set `status: 'approved'` and `effective`.
 */
export const TERMS: LegalDocument = {
  title: 'Terms of use',
  eyebrow: 'Terms',
  intro: 'The agreement between you and HELIXA Longevity Ltd. for using the HELIXA website, app and services.',
  status: 'draft',
  effective: null,
  sections: [
    {
      id: 'about',
      heading: 'About these terms',
      paragraphs: [
        'These terms apply when you create a HELIXA account and use the website, the HELIXA app and the services they give access to. The consents you give during registration, and any package or membership you choose, form part of this agreement.',
      ],
    },
    {
      id: 'eligibility',
      heading: 'Who can join',
      paragraphs: ['To join HELIXA you must:'],
      bullets: [
        'Be 18 or older.',
        'Live in a country where HELIXA operates.',
        'Be able to receive medication and formulations at your address.',
      ],
    },
    {
      id: 'account',
      heading: 'Your account',
      paragraphs: [
        'Your account is for you alone. Please give accurate details, keep your password private and keep your mobile number up to date; we use it to confirm it is you. Tell the Concierge Desk straight away if you think someone else has used your account.',
      ],
    },
    {
      id: 'service',
      heading: 'What HELIXA provides',
      paragraphs: [
        'HELIXA offers preventive health and longevity care: a health assessment, diagnostics such as blood tests and the HELIXA Monitoring Ring, consultations with medical doctors and Ayurvedic practitioners, and the Cellular Advantage™ and Sacred Vitality™ programmes, at home or during a voyage.',
        'Clinical decisions are made by qualified professionals after reviewing your information. Please keep your own doctor informed of your care.',
      ],
    },
    {
      id: 'emergency',
      heading: 'Not for emergencies',
      paragraphs: [
        'HELIXA does not provide emergency care. Nobody monitors your account, messages or ring data in real time, and the ring does not diagnose a condition, change treatment or raise an alarm. In an emergency, call your local emergency number.',
      ],
    },
    {
      id: 'orders',
      heading: 'Orders, kits and the ring',
      paragraphs: [
        'Kits and the ring are delivered to the address you give. You can change the ring\'s size and delivery address until it is dispatched. If something arrives damaged or the ring needs replacing, contact the Concierge Desk.',
      ],
    },
    {
      id: 'consultations',
      heading: 'Consultations',
      paragraphs: [
        'You can book, reschedule or cancel consultations in HELIXA. Close to the start time, changes are arranged by the Concierge Desk. Consultation notes are shared with you once your professional has approved them.',
      ],
    },
    {
      id: 'fees',
      heading: 'Fees',
      paragraphs: [
        'Your package or membership sets out what is included. Prescribed medication and formulations are not included and are charged separately.',
      ],
    },
    {
      id: 'messages',
      heading: 'Secure messages',
      paragraphs: [
        'You can message your HELIXA team about your care. Replies usually arrive within one working day. Messages are for non-urgent questions only.',
      ],
    },
    {
      id: 'use',
      heading: 'Using HELIXA fairly',
      paragraphs: [
        'Please use HELIXA only for your own care, do not try to access anyone else\'s information or interfere with the service, and treat our team with courtesy.',
      ],
    },
    {
      id: 'ending',
      heading: 'Ending your account',
      paragraphs: [
        'You can ask to close your account at any time in Profile. The Concierge Desk will settle anything already paid for, booked or on its way. We must keep medical records for the period the law requires, as explained in the privacy notice.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      paragraphs: [
        'If these terms change in a way that matters, we will tell you in HELIXA before the change applies. Nothing in these terms limits rights you have by law. For any question, write to the Concierge Desk.',
      ],
    },
  ],
}
