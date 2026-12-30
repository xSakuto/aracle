import { Suspense } from "react";
import AccountBox from "@/components/dashboard/shell/AccountBox";
import Nav, { Badge } from "@/components/dashboard/shell/Nav";
import SearchPalette from "@/components/dashboard/shell/SearchPalette";
import Shell from "@/components/dashboard/shell/Shell";
import { countOpenInquiries, countPendingIncidents, toAccount } from "@/lib/dashboard/data";
import { navGroups, searchItems } from "@/lib/dashboard/nav";
import { requireMember } from "@/lib/session";
import "./dashboard.css";

export const metadata = {
  title: "Team-Bereich",
  robots: { index: false, follow: false },
};

// Der Rahmen wartet auf nichts und geht sofort raus. Was von der Person abhängt, steckt in
// eigenen Teilen hinter Suspense. Die verbindliche Rechteprüfung macht jede Seite selbst.

async function NavSlot() {
  const { me } = await requireMember();
  return (
    <Nav
      groups={navGroups(me)}
      badges={{
        "/dashboard/anfragen": <Suspense fallback={null}><InquiryBadge /></Suspense>,
        "/dashboard/status": <Suspense fallback={null}><IncidentBadge /></Suspense>,
      }}
    />
  );
}

async function InquiryBadge() {
  return <Badge n={await countOpenInquiries()} label="offen" />;
}

async function IncidentBadge() {
  return <Badge n={await countPendingIncidents()} label="zu prüfen" />;
}

async function AccountSlot() {
  const { me, user } = await requireMember();
  return <AccountBox account={toAccount(me, user.email)} />;
}

async function SearchSlot() {
  const { me } = await requireMember();
  return <SearchPalette items={searchItems(me)} sourceUrl="/dashboard/suche" />;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      nav={<Suspense fallback={<Nav groups={navGroups(null)} loading />}><NavSlot /></Suspense>}
      account={<Suspense fallback={<AccountBox account={null} />}><AccountSlot /></Suspense>}
      search={<Suspense fallback={null}><SearchSlot /></Suspense>}
    >
      {children}
    </Shell>
  );
}
