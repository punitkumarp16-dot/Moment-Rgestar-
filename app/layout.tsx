import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Digital Movement Register Website',
  description: 'Professional official office movement register with digital signatures, Firestore persistence, dashboard, advanced filters, and professional A4 print & PDF/Excel export.',
  openGraph: {
    title: 'Digital Movement Register Website',
    description: 'Professional official office movement register with digital signatures, Firestore persistence, dashboard, advanced filters, and professional A4 print & PDF/Excel export.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Digital Movement Register Website',
    description: 'Professional official office movement register with digital signatures, Firestore persistence, dashboard, advanced filters, and professional A4 print & PDF/Excel export.',
  },
};


export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
