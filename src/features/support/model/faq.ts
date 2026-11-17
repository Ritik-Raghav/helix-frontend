import { ROUTES } from '@/config/routes'

export interface FaqItem {
  id: string
  question: string
  answer: string
  /** Where the guest does it in HELIXA (opens after sign-in). */
  link?: { label: string; to: string }
}

export interface FaqTopic {
  id: string
  title: string
  items: FaqItem[]
}

/** Answers describe what HELIXA does today; keep them in step with the screens they point to. */
export const FAQ: FaqTopic[] = [
  {
    id: 'account',
    title: 'Your account',
    items: [
      {
        id: 'sign-in',
        question: "I can't sign in",
        answer:
          'Check that you are using the email address you registered with. After several incorrect passwords in a row your account is paused for 15 minutes to keep it safe; wait, then try again. If you have forgotten your password, choose "Forgot password?" on the sign-in page: we text a code to the mobile number on your account so you can set a new one.',
        link: { label: 'Reset your password', to: ROUTES.forgotPassword },
      },
      {
        id: 'contact-details',
        question: 'How do I change my email or mobile number?',
        answer:
          'Open Profile, then Edit contact details. Changing your email needs your password. A new mobile number is confirmed with a six-digit code sent to it by text message.',
        link: { label: 'Personal details', to: `${ROUTES.profile}#details` },
      },
      {
        id: 'identity',
        question: 'My name, date of birth or country is wrong',
        answer:
          'These are locked because they confirm your identity and the rules for care where you live. Message the Concierge Desk and they will correct them with you.',
      },
      {
        id: 'devices',
        question: 'How do I sign out of another device?',
        answer:
          'Profile, then Security, lists every device signed in to your account. You can sign one out, or all of them except the one you are using. Changing your password also signs out every other device.',
        link: { label: 'Security', to: `${ROUTES.profile}#security` },
      },
    ],
  },
  {
    id: 'orders',
    title: 'Orders and deliveries',
    items: [
      {
        id: 'where',
        question: 'Where is my blood test kit or ring?',
        answer:
          'Orders shows every order and the step it has reached. Once it has been dispatched you will also see the courier and its tracking.',
        link: { label: 'Orders', to: ROUTES.orders },
      },
      {
        id: 'address',
        question: 'Can I change the delivery address or ring size?',
        answer:
          'Until your ring is dispatched you can change its size and delivery address from the order. Addresses saved in Profile are used for new orders; anything already on its way keeps the address it was sent to.',
        link: { label: 'Addresses', to: `${ROUTES.profile}#addresses` },
      },
      {
        id: 'replace',
        question: 'My ring needs replacing or returning',
        answer: 'Send the Concierge Desk a secure message with what has happened, and they will arrange it with you.',
      },
    ],
  },
  {
    id: 'care',
    title: 'Results and care',
    items: [
      {
        id: 'results',
        question: 'When will my results appear?',
        answer:
          'The original laboratory report appears in Results as soon as it is released, exactly as issued. Your HELIXA professionals then review it and go through it with you.',
        link: { label: 'Results', to: ROUTES.results },
      },
      {
        id: 'message-doctor',
        question: 'Can I message my doctor or practitioner?',
        answer:
          'Yes. In Messages you can write to your care team, your medical doctor or your Ayurvedic practitioner. Replies usually arrive within one working day. Messages are not for emergencies.',
        link: { label: 'Messages', to: ROUTES.messages },
      },
      {
        id: 'reschedule',
        question: 'How do I change a consultation?',
        answer:
          'Open the consultation to reschedule or cancel it. Close to the start time the change is arranged by the Concierge Desk instead; the consultation page tells you when that applies.',
        link: { label: 'Consultations', to: ROUTES.consultations },
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy and your data',
    items: [
      {
        id: 'who',
        question: 'Who can see my information?',
        answer:
          'Authorised HELIXA doctors, practitioners and the Concierge Desk, and each provider involved in an order, which receives only what it needs. Profile, then Data sharing, lists them. Every view of your record is logged.',
        link: { label: 'Data sharing', to: `${ROUTES.profile}#sharing` },
      },
      {
        id: 'copy',
        question: 'How do I get a copy of my data or close my account?',
        answer:
          'Both are in Profile. A copy of your data is sent to you securely within one month. When an account is closed, HELIXA must still keep medical records for the period the law requires.',
        link: { label: 'Your data', to: `${ROUTES.profile}#export` },
      },
      {
        id: 'notifications',
        question: 'How do I choose which notifications I get?',
        answer:
          'Profile, then Notifications, turns email, text messages and app notifications on or off. Important findings and changes to your onboard schedule are always sent. Emails and texts never contain clinical details.',
        link: { label: 'Notifications', to: `${ROUTES.profile}#notifications` },
      },
    ],
  },
]

const normalise = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, '')

/** Topics with only the questions where every searched word starts a word ("ring" finds rings, not sharing). */
export function searchFaq(query: string): FaqTopic[] {
  const words = normalise(query).split(/\s+/).filter(Boolean)
  if (!words.length) return FAQ
  return FAQ.map((topic) => ({
    ...topic,
    items: topic.items.filter((item) => {
      const text = normalise(`${topic.title} ${item.question} ${item.answer}`).split(/\s+/)
      return words.every((word) => text.some((candidate) => candidate.startsWith(word)))
    }),
  })).filter((topic) => topic.items.length > 0)
}
