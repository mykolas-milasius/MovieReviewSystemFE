import { Header as MantineHeader, Group, Text, Burger, Container } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFile } from '@tabler/icons-react';
import Navigation from './Navigation';

export default function Header() {
  const [opened, { toggle }] = useDisclosure(false);

  return (
    <MantineHeader height={70} p="md" className="app-header">
      <Container size="xl" className="header-container">
        <Group position="apart" className="header-content">
          <Group spacing="xs">
            <IconFile size={32} stroke={2} />
            <Text size="xl" weight={700}>MovieDB</Text>
          </Group>

          {/* Desktop Navigation */}
          <div className="desktop-nav">
            <Navigation />
          </div>

          {/* Mobile Burger */}
          <Burger
            opened={opened}
            onClick={toggle}
            className="mobile-burger"
            size="sm"
          />
        </Group>

        {/* Mobile Navigation */}
        {opened && (
          <div className="mobile-nav">
            <Navigation mobile onClose={toggle} />
          </div>
        )}
      </Container>
    </MantineHeader>
  );
}