import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  onExplore?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, onExplore }) => {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground antialiased selection:bg-accent/15 selection:text-accent">
      <Navbar onExplore={onExplore} />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </div>
  );
};
