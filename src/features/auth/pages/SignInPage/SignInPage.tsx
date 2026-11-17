import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Collapse } from "@/components/motion/Collapse";
import { Reveal } from "@/components/motion/Reveal";
import { Alert } from "@/components/ui/Alert/Alert";
import { Divider } from "@/components/ui/Divider/Divider";
import { AlternativeSignIn } from "../../components/AlternativeSignIn/AlternativeSignIn";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { AuthSplitLayout } from "../../components/AuthSplitLayout/AuthSplitLayout";
import { CreateAccountPrompt } from "../../components/CreateAccountPrompt/CreateAccountPrompt";
import { EditorialHero } from "../../components/EditorialHero/EditorialHero";
import { SignInForm } from "../../components/SignInForm/SignInForm";
import { useSignIn } from "../../hooks/useSignIn";
import styles from "./SignInPage.module.css";

const UNAVAILABLE_METHOD_NOTICE = {
  passkey:
    "Passkey sign-in is coming soon. For now, please sign in with your email and password.",
  code: "One-time codes by email are coming soon. For now, please sign in with your email and password.",
} as const;

type AlternativeMethod = keyof typeof UNAVAILABLE_METHOD_NOTICE;

export function SignInPage() {
  const { signIn, error, clearError } = useSignIn();
  const [pendingMethod, setPendingMethod] = useState<AlternativeMethod | null>(
    null,
  );

  const handleEdit = () => {
    clearError();
    setPendingMethod(null);
  };

  return (
    <AuthSplitLayout hero={<EditorialHero />}>
      <title>Sign in · HELIXA</title>

      <AuthCard
        eyebrow="Member access"
        title="Welcome back"
        description="Sign in to view your diagnostics, clinician reviews and personal health plans."
      >
        <Reveal>
          <Collapse show={pendingMethod !== null}>
            {pendingMethod && (
              <Alert tone="info" className={styles.notice}>
                {UNAVAILABLE_METHOD_NOTICE[pendingMethod]}
              </Alert>
            )}
          </Collapse>
          <SignInForm
            onSubmit={signIn}
            serverError={error}
            onEdit={handleEdit}
          />
        </Reveal>

        <Reveal>
          <Divider label="or" />
        </Reveal>

        <Reveal>
          <AlternativeSignIn
            onPasskey={() => setPendingMethod("passkey")}
            onOneTimeCode={() => setPendingMethod("code")}
          />
        </Reveal>

        <Reveal>
          <p className={styles.security}>
            <ShieldCheck
              size={15}
              strokeWidth={1.8}
              className={styles.securityIcon}
              aria-hidden
            />
            Your health information is encrypted and confidential.
          </p>
        </Reveal>
      </AuthCard>

      <CreateAccountPrompt />
    </AuthSplitLayout>
  );
}
