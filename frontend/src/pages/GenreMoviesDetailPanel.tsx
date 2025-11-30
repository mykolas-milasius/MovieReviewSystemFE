import { useState, useEffect, useMemo } from 'react';
import { MRT_Row, MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Box, Loader, Center, Button, Group, Modal, TextInput, ActionIcon, Tooltip } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash } from '@tabler/icons-react';
import { Genre, Movie, CreateMovieDTO } from '../types/movie.types';
import { genresService } from '../services/genres.service';
import { moviesService } from '../services/movies.service';
import GenreMovieActorsDetailPanel from './GenreMovieActorsDetailPanel';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

interface GenreMoviesDetailPanelProps {
    row: MRT_Row<Genre>;
}

interface MovieOnlyDTO {
    title: string;
    releaseDate: string;
    rating: number;
    genreIds: number[];
}

export default function GenreMoviesDetailPanel({ row }: GenreMoviesDetailPanelProps) {
    const { user, isAdmin } = useAuth();


    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

    const fetchMovies = async () => {
        setLoading(true);
        try {
            const data = await genresService.getMoviesByGenreId(row.original.id);
            setMovies(data);
        } catch (error) {
            console.error('Error fetching movies:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, [row.original.id]);

    // Create form - naudoja paprastą create
    const createForm = useForm<CreateMovieDTO>({
        initialValues: {
            title: '',
            releaseDate: '',
            rating: 0,
            actorIds: [],
            genreIds: [Number(row.original.id)],
        },
        validate: {
            title: (value) => (!value ? 'Pavadinimas privalomas' : null),
            releaseDate: (value) => (!value ? 'Išleidimo data privaloma' : null),
            rating: (value) => (value < 0 || value > 10 ? 'Reitingas turi būti nuo 0 iki 10' : null),
        },
    });

    // Edit form - naudoja updateMovieOnly
    const editForm = useForm<MovieOnlyDTO>({
        initialValues: {
            title: '',
            releaseDate: '',
            rating: 0,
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
                message: `Filmas pridėtas į žanrą "${row.original.title}"`,
                color: 'green',
            });
            setCreateModalOpen(false);
            createForm.reset();
            createForm.setFieldValue('genreIds', [Number(row.original.id)]);
            createForm.setFieldValue('actorIds', []);
            fetchMovies();
        } catch (error) {
            console.error('Error creating movie:', error);
        }
    };

    const handleEdit = async (values: MovieOnlyDTO) => {
        if (!selectedMovie) return;
        try {
            const updatedGenreIds = values.genreIds.includes(Number(row.original.id))
                ? values.genreIds
                : [...values.genreIds, Number(row.original.id)];

            await moviesService.updateMovieOnly(selectedMovie.id, {
                ...values,
                genreIds: updatedGenreIds,
            });
            notifications.show({
                title: 'Sėkmė',
                message: 'Filmas atnaujintas (aktoriai išlaikyti)',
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
            genreIds: movie.genres?.map(g => Number(g.id)) || [],
        });
        setEditModalOpen(true);
    };

    const openDeleteModal = (movie: Movie) => {
        setSelectedMovie(movie);
        setDeleteModalOpen(true);
    };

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
        ],
        []
    );

    if (loading) {
        return (
            <Center p="md">
                <Loader size="sm" />
            </Center>
        );
    }

    return (
        <Box p="md" style={{ backgroundColor: '#f1f3f5' }}>
            <Group position="apart" mb="md">
                <Button
                    leftIcon={<IconPlus size={16} />}
                    size="xs"
                    onClick={() => setCreateModalOpen(true)}
                >
                    Sukurti filmą su "{row.original.title}" žanru
                </Button>
            </Group>

            <MantineReactTable
                columns={columns}
                data={movies}
                enablePagination={false}
                enableTopToolbar={false}
                enableBottomToolbar={false}
                enableExpanding
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row: movieRow }) => (
                    <Group spacing="xs" noWrap>
                        {canEdit(user, movieRow.original.userId) && (
                            <Tooltip label="Redaguoti">
                                <ActionIcon color="orange" size="sm" onClick={() => openEditModal(movieRow.original)}>
                                    <IconEdit size={16} />
                                </ActionIcon>
                            </Tooltip>
                        )}
                        {canDelete(user, movieRow.original.userId) && (
                            <Tooltip label="Ištrinti">
                                <ActionIcon color="red" size="sm" onClick={() => openDeleteModal(movieRow.original)}>
                                    <IconTrash size={16} />
                                </ActionIcon>
                            </Tooltip>
                        )}

                    </Group>
                )}
                renderDetailPanel={GenreMovieActorsDetailPanel}
            />

            {/* Create Modal */}
            <Modal
                opened={createModalOpen}
                onClose={() => {
                    setCreateModalOpen(false);
                    createForm.reset();
                    createForm.setFieldValue('genreIds', [Number(row.original.id)]);
                    createForm.setFieldValue('actorIds', []);
                }}
                title={`Pridėti filmą į žanrą "${row.original.title}"`}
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
        </Box>
    );
}