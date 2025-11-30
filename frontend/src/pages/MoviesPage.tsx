import { useState, useEffect, useMemo } from 'react';
import { MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Button, Group, Modal, TextInput, ActionIcon, Tooltip, Text, Center, MultiSelect, Badge } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconEye } from '@tabler/icons-react';
import { Movie, CreateMovieDTO, UpdateMovieDTO, Actor, Genre } from '../types/movie.types';
import { moviesService } from '../services/movies.service';
import { actorsService } from '../services/actors.service';
import { genresService } from '../services/genres.service';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

export default function MoviesPage() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Fetch movies
  const fetchMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await moviesService.getAll();
      setMovies(data);
    } catch (error: any) {
      setError(error.message || 'Nepavyko užkrauti filmų');
    } finally {
      setLoading(false);
    }
  };

  // Fetch actors and genres
  const fetchActorsAndGenres = async () => {
    try {
      const [actorsData, genresData] = await Promise.all([
        actorsService.getAll(),
        genresService.getAll(),
      ]);
      setActors(actorsData);
      setGenres(genresData);
    } catch (error) {
      console.error('Error fetching actors/genres:', error);
    }
  };

  useEffect(() => {
    fetchMovies();
    fetchActorsAndGenres();
  }, []);

  // Create form
  const createForm = useForm<CreateMovieDTO>({
    initialValues: {
      title: '',
      releaseDate: '',
      rating: 0,
      actorIds: [],
      genreIds: [],
    },
    validate: {
      title: (value) => (!value ? 'Pavadinimas privalomas' : null),
      releaseDate: (value) => (!value ? 'Išleidimo data privaloma' : null),
      rating: (value) => (value < 0 || value > 10 ? 'Reitingas turi būti nuo 0 iki 10' : null),
    },
  });

  // Edit form
  const editForm = useForm<UpdateMovieDTO>({
    initialValues: {
      title: '',
      releaseDate: '',
      rating: 0,
      actorIds: [],
      genreIds: [],
    },
    validate: {
      title: (value) => (!value ? 'Pavadinimas privalomas' : null),
      releaseDate: (value) => (!value ? 'Išleidimo data privaloma' : null),
      rating: (value) => (value < 0 || value > 10 ? 'Reitingas turi būti nuo 0 iki 10' : null),
    },
  });

  // Handlers
  const handleCreate = async (values: CreateMovieDTO) => {
    try {
      await moviesService.create(values);
      notifications.show({
        title: 'Sėkmė',
        message: 'Filmas sukurtas',
        color: 'green',
      });
      setCreateModalOpen(false);
      createForm.reset();
      fetchMovies();
    } catch (error) {
      console.error('Error creating movie:', error);
    }
  };

  const handleEdit = async (values: UpdateMovieDTO) => {
    if (!selectedMovie) return;
    try {
      await moviesService.update(selectedMovie.id, values);
      notifications.show({
        title: 'Sėkmė',
        message: 'Filmas atnaujintas',
        color: 'green',
      });
      setEditModalOpen(false);
      setSelectedMovie(null);
      fetchMovies();
    } catch (error) {
      console.error('Error updating movie:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedMovie) return;
    try {
      await moviesService.delete(selectedMovie.id);
      notifications.show({
        title: 'Sėkmė',
        message: 'Filmas ištrintas',
        color: 'green',
      });
      setDeleteModalOpen(false);
      setSelectedMovie(null);
      fetchMovies();
    } catch (error) {
      console.error('Error deleting movie:', error);
    }
  };

  const openEditModal = (movie: Movie) => {
    setSelectedMovie(movie);
    editForm.setValues({
      title: movie.title,
      releaseDate: movie.releaseDate.split('T')[0],
      rating: movie.rating,
      actorIds: movie.actors?.map(a => Number(a.id)) || [],
      genreIds: movie.genres?.map(g => Number(g.id)) || [],
    });
    setEditModalOpen(true);
  };

  const openDeleteModal = (movie: Movie) => {
    setSelectedMovie(movie);
    setDeleteModalOpen(true);
  };

  // Table columns
  const columns = useMemo<MRT_ColumnDef<Movie>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Pavadinimas',
      },
      {
        accessorKey: 'releaseDate',
        header: 'Išleidimo data',
        Cell: ({ cell }) => new Date(cell.getValue<string>()).toLocaleDateString('lt-LT'),
      },
      {
        accessorKey: 'rating',
        header: 'Reitingas',
        Cell: ({ cell }) => `${cell.getValue<number>()} / 10`,
      },
      {
        accessorKey: 'actors',
        header: 'Aktoriai',
        Cell: ({ cell }) => {
          const movieActors = cell.getValue<Actor[]>();
          return (
            <Group spacing="xs">
              {movieActors?.map(actor => (
                <Badge key={actor.id} size="sm">
                  {actor.firstName} {actor.lastName}
                </Badge>
              )) || '-'}
            </Group>
          );
        },
      },
      {
        accessorKey: 'genres',
        header: 'Žanrai',
        Cell: ({ cell }) => {
          const movieGenres = cell.getValue<Genre[]>();
          return (
            <Group spacing="xs">
              {movieGenres?.map(genre => (
                <Badge key={genre.id} size="sm" color="green">
                  {genre.title}
                </Badge>
              )) || '-'}
            </Group>
          );
        },
      },
    ],
    []
  );

  if (error) {
    return (
      <div className="fade-in">
        <Center style={{ height: '400px' }}>
          <Text color="red">{error}</Text>
        </Center>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <Group position="apart" mb="md">
        <h1>Filmai</h1>
        <Button leftIcon={<IconPlus size={18} />} onClick={() => setCreateModalOpen(true)}>
          Pridėti filmą
        </Button>
      </Group>

      <MantineReactTable
        columns={columns}
        data={movies}
        enableRowActions
        positionActionsColumn="last"
        renderRowActions={({ row }) => (
          <Group spacing="xs" noWrap>
            <Tooltip label="Peržiūrėti">
              <ActionIcon color="blue" onClick={() => navigate(`/movies/${row.original.id}`)}>
                <IconEye size={18} />
              </ActionIcon>
            </Tooltip>
            {canEdit(user, row.original.userId) && (
              <Tooltip label="Redaguoti">
                <ActionIcon color="orange" onClick={() => openEditModal(row.original)}>
                  <IconEdit size={18} />
                </ActionIcon>
              </Tooltip>
            )}
            {canDelete(user, row.original.userId) && (
              <Tooltip label="Ištrinti">
                <ActionIcon color="red" onClick={() => openDeleteModal(row.original)}>
                  <IconTrash size={18} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        )}
        state={{
          isLoading: loading,
        }}
        enablePagination
        enableSorting
        enableColumnFilters
      />

      {/* Create Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          createForm.reset();
        }}
        title="Pridėti naują filmą"
        size="lg"
      >
        <form onSubmit={createForm.onSubmit(handleCreate)}>
          <TextInput
            label="Pavadinimas"
            placeholder="Įveskite filmo pavadinimą"
            required
            {...createForm.getInputProps('title')}
          />
          <TextInput
            label="Išleidimo data"
            type="date"
            required
            mt="md"
            {...createForm.getInputProps('releaseDate')}
          />
          <TextInput
            label="Reitingas (0-10)"
            type="number"
            placeholder="Įveskite reitingą"
            required
            mt="md"
            min={0}
            max={10}
            step={0.1}
            {...createForm.getInputProps('rating')}
          />
          <MultiSelect
            label="Aktoriai"
            placeholder="Pasirinkite aktorius"
            data={actors.map(a => ({ value: String(a.id), label: `${a.firstName} ${a.lastName}` }))}
            mt="md"
            searchable
            value={createForm.values.actorIds.map(String)}
            onChange={(value) => createForm.setFieldValue('actorIds', value.map(Number))}
          />
          <MultiSelect
            label="Žanrai"
            placeholder="Pasirinkite žanrus"
            data={genres.map(g => ({ value: String(g.id), label: g.title }))}
            mt="md"
            searchable
            value={createForm.values.genreIds.map(String)}
            onChange={(value) => createForm.setFieldValue('genreIds', value.map(Number))}
          />
          <Group position="right" mt="xl">
            <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
              Atšaukti
            </Button>
            <Button type="submit">Sukurti</Button>
          </Group>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        opened={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedMovie(null);
        }}
        title="Redaguoti filmą"
        size="lg"
      >
        <form onSubmit={editForm.onSubmit(handleEdit)}>
          <TextInput
            label="Pavadinimas"
            placeholder="Įveskite filmo pavadinimą"
            required
            {...editForm.getInputProps('title')}
          />
          <TextInput
            label="Išleidimo data"
            type="date"
            required
            mt="md"
            {...editForm.getInputProps('releaseDate')}
          />
          <TextInput
            label="Reitingas (0-10)"
            type="number"
            placeholder="Įveskite reitingą"
            required
            mt="md"
            min={0}
            max={10}
            step={0.1}
            {...editForm.getInputProps('rating')}
          />
          <MultiSelect
            label="Aktoriai"
            placeholder="Pasirinkite aktorius"
            data={actors.map(a => ({ value: String(a.id), label: `${a.firstName} ${a.lastName}` }))}
            mt="md"
            searchable
            value={editForm.values.actorIds.map(String)}
            onChange={(value) => editForm.setFieldValue('actorIds', value.map(Number))}
          />
          <MultiSelect
            label="Žanrai"
            placeholder="Pasirinkite žanrus"
            data={genres.map(g => ({ value: String(g.id), label: g.title }))}
            mt="md"
            searchable
            value={editForm.values.genreIds.map(String)}
            onChange={(value) => editForm.setFieldValue('genreIds', value.map(Number))}
          />
          <Group position="right" mt="xl">
            <Button variant="subtle" onClick={() => setEditModalOpen(false)}>
              Atšaukti
            </Button>
            <Button type="submit">Išsaugoti</Button>
          </Group>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        opened={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedMovie(null);
        }}
        title="Patvirtinti trynimą"
      >
        <p>
          Ar tikrai norite ištrinti filmą <strong>{selectedMovie?.title}</strong>?
        </p>
        <Group position="right" mt="xl">
          <Button variant="subtle" onClick={() => setDeleteModalOpen(false)}>
            Atšaukti
          </Button>
          <Button color="red" onClick={handleDelete}>
            Ištrinti
          </Button>
        </Group>
      </Modal>
    </div>
  );
}