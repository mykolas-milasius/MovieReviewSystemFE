import { NavLink } from 'react-router-dom';
import { Group, Stack, Button } from '@mantine/core';
import { IconMovie, IconUsers, IconCategory, IconStar, IconLogin, IconLogout } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  mobile?: boolean;
  onClose?: () => void;
}

interface NavLinkItem {
  to: string;
  label: string;
  icon: any;
}

export default function Navigation({ mobile, onClose }: NavigationProps) {
  const { isAuthenticated, logout, user } = useAuth();

  const links: NavLinkItem[] = [
    { to: '/movies', label: 'Filmai', icon: IconMovie },
    { to: '/actors', label: 'Aktoriai', icon: IconUsers },
    { to: '/genres', label: 'Žanrai', icon: IconCategory },
    { to: '/reviews', label: 'Atsiliepimai', icon: IconStar },
  ];

  const NavLinks = () => links.map((link) => (
    <NavLink
      key={link.to}
      to={link.to}
      onClick={mobile ? onClose : undefined}
      className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
    >
      <Button
        variant="subtle"
        leftIcon={<link.icon size={18} />}
        className="nav-button"
      >
        {link.label}
      </Button>
    </NavLink>
  ));

  const AuthButton = () => (
    isAuthenticated ? (
      <Button
        variant="outline"
        color="red"
        leftIcon={<IconLogout size={18} />}
        onClick={() => {
          logout();
          if (onClose) onClose();
        }}
      >
        Atsijungti
      </Button>
    ) : (
      <NavLink to="/login" onClick={mobile ? onClose : undefined}>
        <Button
          variant="filled"
          leftIcon={<IconLogin size={18} />}
        >
          Prisijungti
        </Button>
      </NavLink>
    )
  );

  if (mobile) {
    return (
      <Stack spacing="sm" className="mobile-navigation">
        <NavLinks />
        <AuthButton />
      </Stack>
    );
  }

  return (
    <Group spacing="sm" className="desktop-navigation">
      <NavLinks />
      <AuthButton />
    </Group>
  );
}