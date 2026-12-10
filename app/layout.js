import './globals.css';
import { Archivo } from 'next/font/google';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--f-text' });

export const metadata = {
  title: 'Ranking Aroeira Equipas',
  description: 'Ranking de seleção das equipas da Aroeira para os Interclubes Nacional, Mid-Amador e Sénior.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
