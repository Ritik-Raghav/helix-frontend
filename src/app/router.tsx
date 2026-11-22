import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { RouteErrorPage } from '@/pages/RouteErrorPage/RouteErrorPage'

/** Every top-level route shows the HELIXA error page (and recovers from a stale build) instead of the default. */
const withErrorPage = (routes: RouteObject[]): RouteObject[] =>
  routes.map((route) => ({ errorElement: <RouteErrorPage />, ...route }))

// Each page is loaded on demand so every screen ships as its own chunk.
export const router = createBrowserRouter(withErrorPage([
  { path: ROUTES.root, element: <Navigate to={ROUTES.signIn} replace /> },
  {
    path: ROUTES.signIn,
    lazy: async () => ({
      Component: (await import('@/features/auth/pages/SignInPage/SignInPage')).SignInPage,
    }),
  },
  {
    path: ROUTES.forgotPassword,
    lazy: async () => ({
      Component: (await import('@/features/auth/pages/ForgotPasswordPage/ForgotPasswordPage')).ForgotPasswordPage,
    }),
  },
  {
    path: ROUTES.privacy,
    lazy: async () => ({
      Component: (await import('@/features/legal/pages/LegalPage/LegalPage')).PrivacyPage,
    }),
  },
  {
    path: ROUTES.terms,
    lazy: async () => ({
      Component: (await import('@/features/legal/pages/LegalPage/LegalPage')).TermsPage,
    }),
  },
  {
    path: ROUTES.paymentReturn,
    lazy: async () => ({
      Component: (await import('@/features/payment-return/pages/PaymentReturnPage/PaymentReturnPage')).PaymentReturnPage,
    }),
  },
  {
    // Public: reachable signed in or out (sign-in page, footer, sidebar).
    path: ROUTES.support,
    lazy: async () => ({
      Component: (await import('@/features/support/pages/SupportPage/SupportPage')).SupportPage,
    }),
  },
  {
    // Persistent layout so the stepper animates between steps.
    path: ROUTES.onboarding.root,
    lazy: async () => ({
      Component: (await import('@/features/onboarding/layout/OnboardingLayout')).OnboardingLayout,
    }),
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.onboarding.account} replace />,
      },
      {
        path: ROUTES.onboarding.account,
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/account/AccountStep')).AccountStep,
        }),
      },
      {
        path: ROUTES.onboarding.route,
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/route/RouteStep')).RouteStep,
        }),
      },
      {
        path: ROUTES.onboarding.consent,
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/consent/ConsentStep')).ConsentStep,
        }),
      },
      {
        path: ROUTES.onboarding.assessment,
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/assessment/layout/AssessmentLayout')).AssessmentLayout,
        }),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/assessment/pages/AssessmentIndex/AssessmentIndex'))
                .AssessmentIndex,
            }),
          },
          {
            path: 'review',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/assessment/pages/ReviewPage/ReviewPage'))
                .ReviewPage,
            }),
          },
          {
            path: 'submitted',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/assessment/pages/SubmittedPage/SubmittedPage'))
                .SubmittedPage,
            }),
          },
          {
            path: ':sectionId',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/assessment/pages/SectionPage/SectionPage'))
                .SectionPage,
            }),
          },
        ],
      },
      {
        path: ROUTES.onboarding.diagnostics,
        children: [
          { index: true, element: <Navigate to={ROUTES.onboarding.diagnosticsBloodTest} replace /> },
          {
            path: 'blood-test',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/diagnostics/pages/BloodTestPage/BloodTestPage'))
                .BloodTestPage,
            }),
          },
          {
            path: 'ring',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/diagnostics/pages/RingPage/RingPage')).RingPage,
            }),
          },
          {
            path: 'summary',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/steps/diagnostics/pages/SummaryPage/SummaryPage')).SummaryPage,
            }),
          },
          { path: '*', element: <Navigate to={ROUTES.onboarding.diagnosticsBloodTest} replace /> },
        ],
      },
      {
        path: ROUTES.onboarding.payment,
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/payment/PaymentStep')).PaymentStep,
        }),
      },
      // Steps not built yet keep the onboarding shell instead of falling through to 404.
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('@/features/onboarding/steps/placeholder/StepPlaceholder')).StepPlaceholder,
        }),
      },
    ],
  },
  {
    // Signed-in app (G13+). The shell checks the session and that registration is complete.
    lazy: async () => ({
      Component: (await import('@/features/app/layout/AppShell')).AppShell,
    }),
    children: [
      {
        path: ROUTES.dashboard,
        lazy: async () => ({
          Component: (await import('@/features/dashboard/pages/DashboardPage')).DashboardPage,
        }),
      },
      {
        path: ROUTES.orders,
        lazy: async () => ({
          Component: (await import('@/features/orders/pages/OrdersPage/OrdersPage')).OrdersPage,
        }),
      },
      {
        path: ROUTES.ringTracking,
        lazy: async () => ({
          Component: (await import('@/features/orders/pages/RingTrackingPage/RingTrackingPage')).RingTrackingPage,
        }),
      },
      {
        path: ROUTES.bloodTestTracking,
        lazy: async () => ({
          Component: (await import('@/features/orders/pages/BloodTestTrackingPage/BloodTestTrackingPage'))
            .BloodTestTrackingPage,
        }),
      },
      {
        path: ROUTES.results,
        lazy: async () => ({
          Component: (await import('@/features/results/pages/ResultsHubPage/ResultsHubPage')).ResultsHubPage,
        }),
      },
      {
        path: ROUTES.report,
        lazy: async () => ({
          Component: (await import('@/features/results/pages/ReportViewerPage/ReportViewerPage')).ReportViewerPage,
        }),
      },
      {
        path: ROUTES.consultations,
        lazy: async () => ({
          Component: (await import('@/features/consultations/pages/ConsultationsHubPage/ConsultationsHubPage'))
            .ConsultationsHubPage,
        }),
      },
      {
        path: ROUTES.consultationBook,
        lazy: async () => ({
          Component: (await import('@/features/consultations/pages/BookConsultationPage/BookConsultationPage'))
            .BookConsultationPage,
        }),
      },
      {
        path: ROUTES.consultation,
        lazy: async () => ({
          Component: (await import('@/features/consultations/pages/ConsultationDetailPage/ConsultationDetailPage'))
            .ConsultationDetailPage,
        }),
      },
      {
        path: ROUTES.consultationReschedule,
        lazy: async () => ({
          Component: (await import('@/features/consultations/pages/BookConsultationPage/BookConsultationPage'))
            .RescheduleConsultationPage,
        }),
      },
      {
        path: ROUTES.consultationVisit,
        lazy: async () => ({
          Component: (await import('@/features/consultations/pages/VideoVisitPage/VideoVisitPage')).VideoVisitPage,
        }),
      },
      {
        path: ROUTES.schedule,
        lazy: async () => ({
          Component: (await import('@/features/schedule/pages/SchedulePage/SchedulePage')).SchedulePage,
        }),
      },
      {
        path: ROUTES.scheduleItem,
        lazy: async () => ({
          Component: (await import('@/features/schedule/pages/ScheduleItemPage/ScheduleItemPage')).ScheduleItemPage,
        }),
      },
      {
        path: ROUTES.programmes,
        lazy: async () => ({
          Component: (await import('@/features/programmes/pages/ProgrammesHubPage/ProgrammesHubPage')).ProgrammesHubPage,
        }),
      },
      {
        path: ROUTES.plan,
        lazy: async () => ({
          Component: (await import('@/features/programmes/pages/PlanPage/PlanPage')).PlanPage,
        }),
      },
      {
        path: ROUTES.programme,
        lazy: async () => ({
          Component: (await import('@/features/programmes/pages/ProgrammePage/ProgrammePage')).ProgrammePage,
        }),
      },
      {
        path: ROUTES.ring,
        lazy: async () => ({
          Component: (await import('@/features/ring/pages/RingPage/RingPage')).RingPage,
        }),
      },
      {
        path: ROUTES.ringMetric,
        lazy: async () => ({
          Component: (await import('@/features/ring/pages/RingMetricPage/RingMetricPage')).RingMetricPage,
        }),
      },
      {
        path: ROUTES.profile,
        lazy: async () => ({
          Component: (await import('@/features/profile/pages/ProfilePage/ProfilePage')).ProfilePage,
        }),
      },
      {
        path: ROUTES.messageThread,
        lazy: async () => ({
          Component: (await import('@/features/messages/pages/MessagesPage/MessagesPage')).MessagesPage,
        }),
      },
    ],
  },
  {
    path: '*',
    lazy: async () => ({
      Component: (await import('@/pages/NotFoundPage/NotFoundPage')).NotFoundPage,
    }),
  },
]))

type LazyRoute = { path?: string; lazy?: (() => Promise<unknown>) | object; children?: LazyRoute[] }

/**
 * Downloads the code of every signed-in page in the background (after the first page has shown), so
 * moving between pages doesn't wait for it. Each page's code is fetched once and cached by the browser.
 */
export function preloadAppPages() {
  const shell = (router.routes as LazyRoute[]).find((route) => route.children?.some((child) => child.path === ROUTES.dashboard))
  for (const route of shell?.children ?? []) {
    if (typeof route.lazy === 'function') void route.lazy().catch(() => undefined)
  }
}
