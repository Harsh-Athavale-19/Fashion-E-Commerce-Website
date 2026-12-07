import Footer from "../home/Footer";
import Navbar from "../navbar/Navbar";
import SearchInput from "../ui/SearchInput";
import AnnouncementBar from "./AnnouncementBar";

export default function FrontendLayout({
  children,
  bleed = false,
}: {
  children: React.ReactNode;
  /** true = no max-width wrapper, so a page can run full-width sections (home). */
  bleed?: boolean;
}) {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <SearchInput />
      <main className="flex-1">
        {bleed ? (
          children
        ) : (
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
