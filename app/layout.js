import './globals.css';
import { Barlow, Barlow_Condensed } from 'next/font/google';

const text = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-text' });
const disp = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700'], variable: '--f-disp' });

export const metadata = {
  title: 'Ranking Aroeira Equipas',
  description: 'Ranking de seleção das equipas da Aroeira para os Interclubes Nacional, Mid-Amador e Sénior.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className={`${text.variable} ${disp.variable}`}>
      <body>{children}</body>
    </html>
  );
}
