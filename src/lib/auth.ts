import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { verifyCredentials } from "@/services/user.service";
import { loginSchema } from "@/validators/user.schema";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  // Les sessions sont des jetons signés (obligatoire avec la connexion par mot de passe).
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/connexion", error: "/connexion" },
  providers: [
    // Lit AUTH_GOOGLE_ID et AUTH_GOOGLE_SECRET.
    Google,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        return verifyCredentials(parsed.data.email, parsed.data.password);
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const existing = await prisma.user.findUnique({
        where: { email: user.email },
        select: { isActive: true },
      });
      // Un compte désactivé ne peut pas se connecter (nouveau compte : existing vaut null).
      return existing?.isActive ?? true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "CUSTOMER";
      }
      return token;
    },
    async session({ session, token }) {
      if (typeof token.id === "string") session.user.id = token.id;
      if (typeof token.role === "string") {
        switch (token.role) {
          case "CUSTOMER":
            session.user.role = "CUSTOMER";
            break;
          case "STAFF":
            session.user.role = "STAFF";
            break;
          case "ADMIN":
            session.user.role = "ADMIN";
            break;
          case "SUPER_ADMIN":
            session.user.role = "SUPER_ADMIN";
            break;
        }
      }
      return session;
    },
  },
});