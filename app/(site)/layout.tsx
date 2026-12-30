import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Choreo from "@/components/fx/Choreo";
import Gruezi from "@/components/swiss/Gruezi";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="site-content">
        <main id="inhalt">{children}</main>
        <Footer />
      </div>
      <Gruezi />
      <Choreo />
    </>
  );
}
