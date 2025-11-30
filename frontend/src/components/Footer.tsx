import { Footer as MantineFooter, Container, Group, Text, ActionIcon } from '@mantine/core';
import { IconBrandGithub, IconBrandTwitter, IconBrandLinkedin } from '@tabler/icons-react';

export default function Footer() {
  return (
    <MantineFooter height={80} p="md" className="app-footer">
      <Container size="xl" className="footer-container">
        <Group position="apart" className="footer-content">
          <div>
            <Text size="sm" weight={500}>MovieDB © 2025</Text>
            <Text size="xs" color="dimmed">Visa teisių saugoma</Text>
          </div>

          <Group spacing="xs">
            <ActionIcon size="lg" variant="default" radius="xl">
              <IconBrandGithub size={18} stroke={1.5} />
            </ActionIcon>
            <ActionIcon size="lg" variant="default" radius="xl">
              <IconBrandTwitter size={18} stroke={1.5} />
            </ActionIcon>
            <ActionIcon size="lg" variant="default" radius="xl">
              <IconBrandLinkedin size={18} stroke={1.5} />
            </ActionIcon>
          </Group>
        </Group>

        <Text size="xs" color="dimmed" align="center" mt="md">
          Sukurta naudojant React, Mantine UI ir MantineReactTable
        </Text>
      </Container>
    </MantineFooter>
  );
}