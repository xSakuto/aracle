import { signOut } from "@/app/login/actions";
import { PageHead } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";

/** Eingeloggt, aber die Adresse gehört zu keinem Teamprofil. */
export default function NoProfile({ email }: { email: string | undefined }) {
  return (
    <>
      <PageHead
        title="Kein Profil verknüpft"
        help={`Du bist als ${email ?? "unbekannte Adresse"} eingeloggt, aber diese Adresse ist keinem Teamprofil zugeordnet. Bitte Joel, sie in deinem Profil einzutragen.`}
      />
      <form action={signOut}>
        <SubmitButton busy="Meldet ab…">Abmelden</SubmitButton>
      </form>
    </>
  );
}
