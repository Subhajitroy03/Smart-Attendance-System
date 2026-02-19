import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { comparePasswords } from '@/lib/auth';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const useMock = !process.env.MONGODB_URI || process.env.USE_MOCK_AUTH === '1';

        if (useMock) {
          const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
          const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@school.edu';
          const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';

          const matchesUser =
            credentials.username === ADMIN_USERNAME ||
            credentials.username === ADMIN_EMAIL;

          if (matchesUser && credentials.password === ADMIN_PASSWORD) {
            return {
              id: 'mock-admin',
              name: ADMIN_USERNAME,
              email: ADMIN_EMAIL,
              role: 'admin',
            };
          }

          return null;
        }

        // dynamic imports so Next build doesn't bundle DB or memory server
        try {
          const { default: dbConnect } = await import('@/lib/db');
          const { default: Admin } = await import('@/models/Admin');

          await dbConnect();
          const admin = await Admin.findOne({
            $or: [
              { username: credentials.username },
              { email: credentials.username },
            ],
          });

          if (admin) {
            const isValid = await comparePasswords(credentials.password, admin.password);
            if (isValid) {
              return {
                id: admin._id.toString(),
                name: admin.username,
                email: admin.email,
                role: 'admin',
              };
            }
            // if password mismatch, fallthrough to mock fallback below
          }
        } catch (err) {
          console.warn('DB auth failed, falling back to mock admin:', err?.message || err);
          // fallthrough to mock auth
        }

        // Last-resort mock fallback (useful during frontend-only development)
        const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@school.edu';
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';

        const matchesUser =
          credentials.username === ADMIN_USERNAME ||
          credentials.username === ADMIN_EMAIL;

        if (matchesUser && credentials.password === ADMIN_PASSWORD) {
          return {
            id: 'mock-admin',
            name: ADMIN_USERNAME,
            email: ADMIN_EMAIL,
            role: 'admin',
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: string }).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role: string; id: string }).role = token.role as string;
        (session.user as { id: string }).id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/',
    error: '/',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
