import type { LegalDocument } from './types'

/**
 * Privacy notice. Written from how HELIXA works today (what the app stores, who can see it, how it is protected);
 * the legal team must review and approve it, then set `status: 'approved'` and `effective`.
 */
export const PRIVACY: LegalDocument = {
  title: 'Privacy notice',
  eyebrow: 'Your privacy',
  intro:
    'How HELIXA Longevity Ltd. collects, uses and protects your information, including your health information, and the choices you have.',
  status: 'draft',
  effective: null,
  sections: [
    {
      id: 'who',
      heading: 'Who we are',
      paragraphs: [
        'HELIXA Longevity Ltd. ("HELIXA", "we") provides preventive health and longevity programmes through this website and the HELIXA app, and is responsible for the information described here.',
        'For any question about your information, write to the Concierge Desk from Messages or the Support page.',
      ],
    },
    {
      id: 'collect',
      heading: 'What we collect',
      paragraphs: ['We collect only what we need to provide and run your care:'],
      bullets: [
        'Account details: your name, email, mobile number, date of birth, country of residence and time zone.',
        'Addresses for home visits and deliveries, with any access notes you add.',
        'Your health assessment answers and any documents you upload.',
        'Results from the laboratory and scan providers involved in your orders.',
        'Consultation records, approved notes, programmes and plans prepared by your HELIXA professionals.',
        'Monitoring ring data, such as sleep, activity, heart rate and heart-rate variability, once you connect the ring.',
        'Secure messages and the files you attach to them.',
        'Your consents and choices, with the version and date of each.',
        'Security information: the devices signed in to your account, sign-in attempts and a record of who viewed your information.',
      ],
    },
    {
      id: 'use',
      heading: 'How we use it',
      paragraphs: ['We use your information to:'],
      bullets: [
        'Provide your care: assess your health, arrange diagnostics and consultations, and prepare your programmes.',
        'Keep you safe, for example by contacting you about an important finding.',
        'Run your account, deliveries and appointments, and answer your messages.',
        'Keep HELIXA secure and prevent misuse.',
        'Meet our legal duties, such as keeping medical records.',
        'Send news and voyage updates only if you have agreed; you can turn this off at any time in Profile.',
      ],
    },
    {
      id: 'share',
      heading: 'Who can see it',
      paragraphs: [
        'Only authorised HELIXA doctors, practitioners and Concierge Desk staff can see your information, and each person sees only what their role needs. Every view of your record is logged.',
        'Each provider involved in an order, such as the laboratory, phlebotomy service, scan clinic, pharmacy or courier, receives only what it needs for its part, such as your name, address and the test ordered. Profile, then Data sharing, lists them.',
        'Companies that run HELIXA on our behalf, including Amazon Web Services for hosting and storage and Twilio for text-message codes, process information only on our instructions.',
        'We never sell your information.',
      ],
    },
    {
      id: 'protect',
      heading: 'How we protect it',
      paragraphs: [
        'Information travels over encrypted connections. Health information, such as assessment answers, clinical text and messages, and every uploaded or received document are encrypted again before they are stored.',
        'Sign-in is protected by your password, a verified mobile number and limits on repeated attempts. You can see and sign out your devices in Profile, then Security.',
      ],
    },
    {
      id: 'keep',
      heading: 'How long we keep it',
      paragraphs: [
        'We keep your information while your account is open. Medical records, such as results, consultation notes and prescriptions, must be kept for the period the law requires, even after you close your account. They are then kept securely and used only where the law requires.',
      ],
    },
    {
      id: 'rights',
      heading: 'Your choices and rights',
      paragraphs: ['You can:'],
      bullets: [
        'Get a copy of your information: Profile, then Your data. We send it securely within one month.',
        'Correct your details in Profile, or ask the Concierge Desk for locked details such as your name.',
        'Give or withdraw optional consents in Profile, then Consents. Withdrawing never removes reports already in your record.',
        'Choose your notification channels in Profile, then Notifications.',
        'Close your account in Profile.',
        'Object to or ask us to restrict some uses, and complain to a data protection authority, such as the Information Commissioner\'s Office in the UK.',
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookies and your browser',
      paragraphs: [
        'HELIXA uses one essential cookie to keep you signed in securely, and stores a little information in your browser to show your pages quickly. We do not use advertising cookies.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this notice',
      paragraphs: [
        'When this notice changes in a way that matters, we will tell you in HELIXA before the change applies. Consent wording you have agreed to, with its version and date, is always in Profile.',
      ],
    },
  ],
}
