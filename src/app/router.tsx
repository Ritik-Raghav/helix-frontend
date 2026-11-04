import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'

// Each page is loaded on demand so every screen ships as its own chunk.
export const router = createBrowserRouter([
  { path: ROUTES.root, element: <Navigate to={ROUTES.signIn} replace /> },
  {
    path: ROUTES.signIn,
    lazy: async () => ({
      Component: (await import('@/features/auth/pages/SignInPage/SignInPage')).SignInPage,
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
            path: '*',
            lazy: async () => ({
              Component: (
                await import('@/features/onboarding/steps/diagnostics/pages/DiagnosticsPlaceholder/DiagnosticsPlaceholder')
              ).DiagnosticsPlaceholder,
            }),
          },
        ],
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
    path: '*',
    lazy: async () => ({
      Component: (await import('@/pages/NotFoundPage/NotFoundPage')).NotFoundPage,
    }),
  },
])
