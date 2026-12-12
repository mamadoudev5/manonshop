import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="bg-soft px-4 py-12">
        <div className="mx-auto w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}