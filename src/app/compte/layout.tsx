import { AccountNav } from "@/components/account/account-nav";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Container } from "@/components/ui/container";
import { signOutAction } from "@/app/(auth)/actions";
import { requireUser } from "@/lib/session";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <Header />
      <main className="bg-soft py-10">
        <Container>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-navy">Mon compte</h1>
              <p className="text-sm text-muted">{user.name ?? user.email}</p>
            </div>
            <form action={signOutAction}>
              <button className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-soft">
                Se déconnecter
              </button>
            </form>
          </div>
          <AccountNav />
          <div className="mt-6 rounded-3xl border border-line bg-white p-6 sm:p-8">{children}</div>
        </Container>
      </main>
      <Footer />
    </>
  );
}