import { AppShell, Container } from '@mantine/core';
import { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <AppShell
      padding="md"
      header={<Header />}
      footer={<Footer />}
      styles={(theme: { colorScheme: string; colors: { dark: any[]; gray: any[]; }; }) => ({
        main: {
          backgroundColor: theme.colorScheme === 'dark' ? theme.colors.dark[8] : theme.colors.gray[0],
          minHeight: 'calc(100vh - 150px)',
          paddingTop: '90px',
          paddingBottom: '100px',
        },
      })}
    >
      <Container size="xl" className="main-content">
        {children}
      </Container>
    </AppShell>
  );
}