import { useState, useEffect, useMemo } from 'react';
import { MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Button, Group, Modal, TextInput, Textarea, ActionIcon, Tooltip, Text, Center } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconEye } from '@tabler/icons-react';
import { Genre, CreateGenreDTO, UpdateGenreDTO } from '../types/movie.types';
import { genresService } from '../services/genres.service';
import { useNavigate } from 'react-router-dom';
import GenreMoviesDetailPanel from './GenreMoviesDetailPanel';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

export default function GenresPage() {
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();

    const [genres, setGenres] = useState<Genre[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);

    // Fetch genres
    const fetchGenres = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await genresService.getAll();
            setGenres(data);
        } catch (error: any) {
            setError(error.message || 'Nepavyko užkrauti žanrų');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGenres();
    }, []);

    // Create form
    const createForm = useForm<CreateGenreDTO>({
        initialValues: {
            title: '',
            description: '',
        },
        validate: {
            title: (value) => (!value ? 'Pavadinimas privalomas' : null),
            description: (value) => (!value ? 'Aprašymas privalomas' : null),
        },
    });

    // Edit form
    const editForm = useForm<UpdateGenreDTO>({
        initialValues: {
            title: '',
            description: '',
        },
        validate: {
            title: (value) => (!value ? 'Pavadinimas privalomas' : null),
            description: (value) => (!value ? 'Aprašymas privalomas' : null),
        },
    });

    // Handlers
    const handleCreate = async (values: CreateGenreDTO) => {
        try {
            await genresService.create(values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Žanras sukurtas',
                color: 'green',
            });
            setCreateModalOpen(false);
            createForm.reset();
            fetchGenres();
        } catch (error) {
            console.error('Error creating genre:', error);
        }
    };

    const handleEdit = async (values: UpdateGenreDTO) => {
        if (!selectedGenre) return;
        try {
            await genresService.update(selectedGenre.id, values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Žanras atnaujintas',
                color: 'green',
            });
            setEditModalOpen(false);
            setSelectedGenre(null);
            fetchGenres();
        } catch (error) {
            console.error('Error updating genre:', error);
        }
    };

    const handleDelete = async () => {
        if (!selectedGenre) return;
        try {
            await genresService.delete(selectedGenre.id);
            notifications.show({
                title: 'Sėkmė',
                message: 'Žanras ištrintas',
                color: 'green',
            });
            setDeleteModalOpen(false);
            setSelectedGenre(null);
            fetchGenres();
        } catch (error) {
            console.error('Error deleting genre:', error);
        }
    };

    const openEditModal = (genre: Genre) => {
        setSelectedGenre(genre);
        editForm.setValues({
            title: genre.title,
            description: genre.description,
        });
        setEditModalOpen(true);
    };

    const openDeleteModal = (genre: Genre) => {
        setSelectedGenre(genre);
        setDeleteModalOpen(true);
    };

    // Table columns
    const columns = useMemo<MRT_ColumnDef<Genre>[]>(
        () => [
            {
                accessorKey: 'title',
                header: 'Pavadinimas',
            },
            {
                accessorKey: 'description',
                header: 'Aprašymas',
                size: 500,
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
                <h1>Žanrai</h1>
                <Button leftIcon={<IconPlus size={18} />} onClick={() => setCreateModalOpen(true)}>
                    Pridėti žanrą
                </Button>
            </Group>

            <MantineReactTable
                columns={columns}
                data={genres}
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row }) => (
                    <Group spacing="xs" noWrap>
                        <Tooltip label="Peržiūrėti">
                            <ActionIcon color="blue" onClick={() => navigate(`/genres/${row.original.id}`)}>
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
                renderDetailPanel={GenreMoviesDetailPanel}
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
                title="Pridėti naują žanrą"
                size="lg"
            >
                <form onSubmit={createForm.onSubmit(handleCreate)}>
                    <TextInput
                        label="Pavadinimas"
                        placeholder="Įveskite žanro pavadinimą"
                        required
                        {...createForm.getInputProps('title')}
                    />
                    <Textarea
                        label="Aprašymas"
                        placeholder="Įveskite aprašymą"
                        required
                        mt="md"
                        minRows={4}
                        {...createForm.getInputProps('description')}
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
                    setSelectedGenre(null);
                }}
                title="Redaguoti žanrą"
                size="lg"
            >
                <form onSubmit={editForm.onSubmit(handleEdit)}>
                    <TextInput
                        label="Pavadinimas"
                        placeholder="Įveskite žanro pavadinimą"
                        required
                        {...editForm.getInputProps('title')}
                    />
                    <Textarea
                        label="Aprašymas"
                        placeholder="Įveskite aprašymą"
                        required
                        mt="md"
                        minRows={4}
                        {...editForm.getInputProps('description')}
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
                    setSelectedGenre(null);
                }}
                title="Patvirtinti trynimą"
            >
                <p>
                    Ar tikrai norite ištrinti žanrą <strong>{selectedGenre?.title}</strong>?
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