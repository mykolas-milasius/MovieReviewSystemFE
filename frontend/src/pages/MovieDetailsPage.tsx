import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Paper, Title, Text, Badge, Group, Button, Loader, Center, Divider } from '@mantine/core';
import { IconArrowLeft, IconCalendar } from '@tabler/icons-react';
import { Movie } from '../types/movie.types';
import { moviesService } from '../services/movies.service';

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id) return;
      try {
        const data = await moviesService.getById(id);
        setMovie(data);
      } catch (error) {
        console.error('Error fetching movie:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <Center style={{ height: '400px' }}>
        <Loader size="xl" />
      </Center>
    );
  }

  if (!movie) {
    return (
      <Center style={{ height: '400px' }}>
        <Text>Filmas nerastas</Text>
      </Center>
    );
  }

  return (
    <div className="fade-in">
      <Button
        leftIcon={<IconArrowLeft size={18} />}
        variant="subtle"
        onClick={() => navigate('/movies')}
        mb="md"
      >
        Grįžti atgal
      </Button>

      <Paper shadow="sm" p="xl" radius="md">
        <Title order={1} mb="md">
          {movie.title}
        </Title>

        <Group spacing="xs" mb="lg">
          <IconCalendar size={18} />
          <Text color="dimmed">
            {new Date(movie.releaseDate).toLocaleDateString('lt-LT')}
          </Text>
        </Group>

        <Divider my="md" />

        {/* <Title order={3} mb="sm">
          Aprašymas
        </Title>
        <Text mb="lg">{movie.}</Text> */}

        <Divider my="md" />

        <Title order={3} mb="sm">
          Žanrai
        </Title>
        <Group spacing="xs" mb="lg">
          {movie.genres && movie.genres.length > 0 ? (
            movie.genres.map((genre) => (
              <Badge key={genre.id} size="lg" variant="filled">
                {genre.title}
              </Badge>
            ))
          ) : (
            <Text color="dimmed">Žanrai nenurodyti</Text>
          )}
        </Group>

        <Divider my="md" />

        <Title order={3} mb="sm">
          Aktoriai
        </Title>
        <Group spacing="xs">
          {movie.actors && movie.actors.length > 0 ? (
            movie.actors.map((actor) => (
              <Badge key={actor.id} size="lg" variant="outline">
                {actor.firstName + " " + actor.lastName}
              </Badge>
            ))
          ) : (
            <Text color="dimmed">Aktoriai nenurodyti</Text>
          )}
        </Group>
      </Paper>
    </div>
  );
}