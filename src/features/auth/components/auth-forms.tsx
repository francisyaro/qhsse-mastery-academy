"use client";

import * as React from "react";
import Link from "next/link";
import {
  deleteAccountAction,
  requestPasswordResetAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
  updatePasswordAction,
  type ActionResult,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Input, Label } from "@/components/ui/primitives";

const initialState: ActionResult = {};

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) return null;
  return <p className="mt-1 text-xs text-danger">{errors[0]}</p>;
}

export function SignInForm({
  nextPath,
  googleEnabled,
  queryError,
}: {
  nextPath?: string;
  googleEnabled: boolean;
  queryError?: string;
}) {
  const [state, action, pending] = React.useActionState(signInAction, initialState);

  return (
    <div className="space-y-6">
      {queryError === "lien_invalide" && (
        <Alert tone="warning">
          Le lien de confirmation ou de réinitialisation est invalide ou a expiré.
        </Alert>
      )}
      {state.error && <Alert tone="danger">{state.error}</Alert>}

      <form action={action} className="space-y-4">
        {nextPath && <input type="hidden" name="next" value={nextPath} />}
        <div>
          <Label htmlFor="email">Adresse électronique</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
          <FieldError errors={state.fieldErrors?.email} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mot de passe</Label>
            <Link href="/mot-de-passe-oublie" className="text-xs text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1"
          />
          <FieldError errors={state.fieldErrors?.password} />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Connexion..." : "Se connecter"}
        </Button>
      </form>

      {googleEnabled && (
        <form action={signInWithGoogleAction}>
          <Button type="submit" variant="outline" className="w-full">
            Continuer avec Google
          </Button>
        </form>
      )}
    </div>
  );
}

export function SignUpForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [state, action, pending] = React.useActionState(signUpAction, initialState);

  return (
    <div className="space-y-6">
      {state.error && <Alert tone="danger">{state.error}</Alert>}

      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="fullName">Nom complet</Label>
          <Input id="fullName" name="fullName" type="text" autoComplete="name" required className="mt-1" />
          <FieldError errors={state.fieldErrors?.fullName} />
        </div>
        <div>
          <Label htmlFor="email">Adresse électronique</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
          <FieldError errors={state.fieldErrors?.email} />
        </div>
        <div>
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            10 caractères minimum, incluant majuscule, minuscule et chiffre.
          </p>
          <FieldError errors={state.fieldErrors?.password} />
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1"
          />
          <FieldError errors={state.fieldErrors?.confirmPassword} />
        </div>
        <div className="flex items-start gap-2">
          <input id="acceptTerms" name="acceptTerms" type="checkbox" required className="mt-1 h-4 w-4" />
          <label htmlFor="acceptTerms" className="text-xs text-muted-foreground">
            J&apos;accepte les{" "}
            <Link href="/conditions-utilisation" className="text-primary hover:underline">
              conditions d&apos;utilisation
            </Link>{" "}
            et la{" "}
            <Link href="/confidentialite" className="text-primary hover:underline">
              politique de confidentialité
            </Link>
            . Je comprends que les certificats délivrés sont des certificats internes de réussite.
          </label>
        </div>
        <FieldError errors={state.fieldErrors?.acceptTerms} />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Création du compte..." : "Créer mon compte"}
        </Button>
      </form>

      {googleEnabled && (
        <form action={signInWithGoogleAction}>
          <Button type="submit" variant="outline" className="w-full">
            Continuer avec Google
          </Button>
        </form>
      )}
    </div>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = React.useActionState(requestPasswordResetAction, initialState);

  return (
    <div className="space-y-4">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}
      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="email">Adresse électronique</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
          <FieldError errors={state.fieldErrors?.email} />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Envoi..." : "Envoyer le lien de réinitialisation"}
        </Button>
      </form>
    </div>
  );
}

export function UpdatePasswordForm() {
  const [state, action, pending] = React.useActionState(updatePasswordAction, initialState);

  return (
    <div className="space-y-4">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="password">Nouveau mot de passe</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            10 caractères minimum, incluant majuscule, minuscule et chiffre.
          </p>
          <FieldError errors={state.fieldErrors?.password} />
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1"
          />
          <FieldError errors={state.fieldErrors?.confirmPassword} />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Enregistrement..." : "Mettre à jour le mot de passe"}
        </Button>
      </form>
    </div>
  );
}

export function DeleteAccountForm() {
  const [state, action, pending] = React.useActionState(deleteAccountAction, initialState);

  return (
    <div className="space-y-4">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      <form action={action} className="space-y-3">
        <div>
          <Label htmlFor="confirmation">
            Saisissez <strong>SUPPRIMER</strong> pour confirmer la suppression définitive de votre compte
          </Label>
          <Input id="confirmation" name="confirmation" type="text" required className="mt-1 max-w-xs" />
          <FieldError errors={state.fieldErrors?.confirmation} />
        </div>
        <Button type="submit" variant="danger" disabled={pending}>
          {pending ? "Suppression..." : "Supprimer définitivement mon compte"}
        </Button>
      </form>
    </div>
  );
}
