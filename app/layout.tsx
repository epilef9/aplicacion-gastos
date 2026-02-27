import './globals.css';
import { UserProvider } from '../src/contexts/UserContext';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark overflow-x-hidden">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <title>Finance</title>
      </head>
      <body className="min-h-dvh overflow-x-hidden antialiased">
        {/* Global background */}
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#05060a_0%,#040713_38%,#03040a_100%)]" />
          <div className="absolute -top-40 left-[-10%] h-[520px] w-[520px] rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute top-[-18%] right-[-12%] h-[560px] w-[560px] rounded-full bg-violet-500/15 blur-3xl" />
          <div className="absolute bottom-[-22%] left-[18%] h-[520px] w-[520px] rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:64px_64px]" />
          <div className="absolute inset-0 opacity-[0.10] mix-blend-overlay [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] via-transparent to-transparent" />
        </div>
        <UserProvider>
          <div className="app-surface">{children}</div>
        </UserProvider>
      </body>
    </html>
  );
}
