"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { requestCode, signInWithDiscord, verifyCode, type LoginState } from "@/app/login/actions";
import SocialIcon from "@/components/SocialIcon";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";

// Anmeldung in einem Schritt mit Discord oder in zweien per E-Mail: Adresse, dann Code.
export default function LoginForm({ next, fehler }: { next: string; fehler?: "link" | "discord" }) {
  const [sent, setSent] = useState<LoginState | null>(null);
  const [emailState, emailAction, emailPending] = useActionState(
    async (prev: LoginState, form: FormData) => {
      const res = await requestCode(prev, form);
      if (res.step === "code") setSent(res);
      return res;
    },
    { step: "email", email: "" } as LoginState,
  );

  if (sent) return <CodeStep key={sent.email} sent={sent} next={next} onBack={() => setSent(null)} />;

  const emailError =
    emailState.error ??
    (fehler === "link" ? "Der Link aus der E-Mail ist abgelaufen oder wurde schon benutzt. Fordere einen neuen Code an." : undefined);

  return (
    <div className="flex flex-col gap-8">
      <form action={signInWithDiscord}>
        <input type="hidden" name="weiter" value={next} />
        {fehler === "discord" && (
          <p role="alert" className="mb-4 border-l-2 border-danger pl-4 text-danger">
            Die Anmeldung mit Discord hat nicht geklappt. Versuch es nochmal oder nimm die E-Mail unten.
          </p>
        )}
        <SubmitButton
          busy="Weiter zu Discord…"
          className="flex h-12 w-full items-center justify-center gap-3 rounded-[var(--radius)] bg-[#5865F2] px-5 font-medium text-white transition-[background-color,transform] duration-200 hover:bg-[#4752c4] active:scale-[0.98] disabled:opacity-60"
        >
          <SocialIcon type="discord" className="h-5 w-5 shrink-0" />
          Mit Discord anmelden
        </SubmitButton>
      </form>

      <div className="flex items-center gap-4 text-sm text-muted">
        <span aria-hidden className="h-px flex-1 bg-line" />
        oder per E-Mail
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>

      <form action={emailAction} className="flex flex-col gap-5">
        <input type="hidden" name="weiter" value={next} />
        <div>
          <label htmlFor="email" className="dash-label">E-Mail-Adresse</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            defaultValue={emailState.email}
            placeholder="name@beispiel.ch"
            aria-invalid={Boolean(emailState.error)}
            aria-describedby={emailError ? "email-fehler" : undefined}
            className="dash-input !h-12"
          />
          {emailError && <p id="email-fehler" role="alert" className="mt-3 text-danger">{emailError}</p>}
        </div>
        <button type="submit" disabled={emailPending} className="dash-btn !h-12">
          {emailPending ? "Code wird verschickt…" : "Login-Code schicken"}
        </button>
      </form>
    </div>
  );
}

function CodeStep({ sent, next, onBack }: { sent: LoginState; next: string; onBack: () => void }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(verifyCode, { step: "code", email: sent.email });
  const input = useRef<HTMLInputElement>(null);

  // Nach einem falschen Code gleich neu tippen können
  useEffect(() => {
    if (state.error) input.current?.select();
  }, [state]);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="weiter" value={next} />
      <input type="hidden" name="email" value={sent.email} />
      <p role="status">{sent.info}</p>
      <div>
        <label htmlFor="code" className="dash-label">Code aus der E-Mail</label>
        <input
          ref={input}
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          pattern="[0-9 ]{6,9}"
          title="6 Ziffern"
          required
          autoFocus
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "code-fehler" : undefined}
          className="dash-input nums !h-14 !text-2xl tracking-[0.3em]"
        />
        {state.error && <p id="code-fehler" role="alert" className="mt-3 text-danger">{state.error}</p>}
      </div>
      <button type="submit" disabled={pending} className="dash-btn !h-12">
        {pending ? "Code wird geprüft…" : "Einloggen"}
      </button>
      <button type="button" onClick={onBack} className="dash-link min-h-11 self-start text-sm">
        Andere Adresse oder neuer Code
      </button>
    </form>
  );
}
