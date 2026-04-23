import CredentialsProvider from "next-auth/providers/credentials";

import { getCurrentUser, loginUser } from "./api";

export const authOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const tokenPayload = await loginUser({
          email: credentials.email,
          password: credentials.password,
        });

        if (!tokenPayload?.token) return null;

        let profile = null;
        try {
          profile = await getCurrentUser(tokenPayload.token);
        } catch {
          profile = null;
        }

        return {
          id: profile?.userId ?? credentials.email,
          email: profile?.email ?? credentials.email,
          name: profile
            ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim()
            : credentials.email,
          accessToken: tokenPayload.token,
          profile,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.profile = user.profile;
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user.profile = token.profile;

      return session;
    },
  },
};
