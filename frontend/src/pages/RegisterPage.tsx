import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TextInput, PasswordInput, Button, Paper, Title, Container, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAuth } from '../contexts/AuthContext';

interface RegisterForm {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm<RegisterForm>({
    initialValues: {
      userName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validate: {
      userName: (value) => (!value ? 'Vartotojo vardas privalomas' : null),
      email: (value) => (!/^\S+@\S+$/.test(value) ? 'Neteisingas el. pašto formatas' : null),
      password: (value) => (value.length < 6 ? 'Slaptažodis turi būti bent 6 simboliai' : null),
      confirmPassword: (value, values) =>
        value !== values.password ? 'Slaptažodžiai nesutampa' : null,
    },
  });

  const handleSubmit = async (values: RegisterForm) => {
    setLoading(true);
    try {
      await register({
        userName: values.userName,
        email: values.email,
        password: values.password,
      });
      navigate('/login');
    } catch (error) {
      console.error('Register error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title align="center" className="fade-in">
        Registracija
      </Title>
      <Text color="dimmed" size="sm" align="center" mt={5}>
        Jau turite paskyrą?{' '}
        <Link to="/login" style={{ color: 'var(--primary-color)' }}>
          Prisijungti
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
          <TextInput
            label="El. paštas"
            placeholder="jusu@email.com"
            required
            mt="md"
            {...form.getInputProps('email')}
          />
          <PasswordInput
            label="Slaptažodis"
            placeholder="Įveskite slaptažodį"
            required
            mt="md"
            {...form.getInputProps('password')}
          />
          <PasswordInput
            label="Pakartokite slaptažodį"
            placeholder="Pakartokite slaptažodį"
            required
            mt="md"
            {...form.getInputProps('confirmPassword')}
          />
          <Button fullWidth mt="xl" type="submit" loading={loading}>
            Registruotis
          </Button>
        </form>
      </Paper>
    </Container>
  );
}