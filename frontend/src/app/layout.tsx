import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ThemeProvider } from '@/context/ThemeContext';
import { RobotHandCursor } from '@/components/ui/RobotHandCursor';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'Humorphic Lab - Autonomous Robotics & 3D Cybernetics',
  description:
    'Autonomous robotics research space transforming mathematical ideas into sentient physical actuators through biomorphic kinematics, deep perception engines, and 3D WebGL telemetry.',
  keywords: [
    '3D Web',
    'Robotics',
    'Three.js',
    'React Three Fiber',
    'Cybernetics',
    'Kinematics',
    'AI Control',
    'Humanoid Robot',
  ],
  authors: [{ name: 'Humorphic Robotics Lab' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Humorphic Lab - Autonomous Robotics & 3D Cybernetics',
    description:
      'Explore our 32-DOF biomorphic autonomous humanoid platform in interactive 3D WebGL.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn("dark scroll-smooth", "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('humorphic-theme');
                  if (saved === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                  } else {
                    document.documentElement.classList.remove('light');
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-cyber-bg text-slate-100 antialiased flex flex-col justify-between">
        <ThemeProvider>
          <RobotHandCursor />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
