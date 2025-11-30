import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TextInput, PasswordInput, Button, Paper, Title, Container, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAuth } from '../contexts/AuthContext';
import { LoginRequest } from '../types/auth.types';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm<LoginRequest>({
    initialValues: {
      userName: '',
      password: '',
    },
    validate: {
      userName: (value) => (!value ? 'Vartotojo vardas privalomas' : null),
      password: (value) => (!value ? 'Slaptažodis privalomas' : null),
    },
  });

  const handleSubmit = async (values: LoginRequest) => {
    setLoading(true);
    try {
      await login(values);
      navigate('/movies');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title align="center" className="fade-in">
        Prisijungimas
      </Title>
      <Text color="dimmed" size="sm" align="center" mt={5}>
        Neturite paskyros?{' '}
        <Link to="/register" style={{ color: 'var(--primary-color)' }}>
          Registruotis
        </Link>
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md" className="fade-in">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <TextInput
            label="Vartotojo vardas"
            placeholder="Įveskite vartotojo vardą"
            required
            {...form.getInputProps('userName')}
          />
          <PasswordInput
            label="Slaptažodis"
            placeholder="Įveskite slaptažodį"
            required
            mt="md"
            {...form.getInputProps('password')}
          />
          <Button fullWidth mt="xl" type="submit" loading={loading}>
            Prisijungti
          </Button>
        </form>
      </Paper>
    </Container>
  );
}