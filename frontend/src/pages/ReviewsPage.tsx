import { useState, useEffect, useMemo } from 'react';
import { MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Button, Group, Modal, TextInput, Textarea, Select, ActionIcon, Tooltip, Text, Center } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconEye } from '@tabler/icons-react';
import { Review, CreateReviewDTO, UpdateReviewDTO, Movie } from '../types/movie.types';
import { reviewsService } from '../services/reviews.service';
import { moviesService } from '../services/movies.service';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

export default function ReviewsPage() {
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();

    const [reviews, setReviews] = useState<Review[]>([]);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedReview, setSelectedReview] = useState<Review | null>(null);

    // Fetch reviews
    const fetchReviews = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await reviewsService.getAll();
            setReviews(data);
        } catch (error: any) {
            setError(error.message || 'Nepavyko užkrauti atsiliepimų');
        } finally {
            setLoading(false);
        }
    };

    // Fetch movies for select
    const fetchMovies = async () => {
        try {
            const data = await moviesService.getAll();
            setMovies(data);
        } catch (error) {
            console.error('Error fetching movies:', error);
        }
    };

    useEffect(() => {
        fetchReviews();
        fetchMovies();
    }, []);

    // Create form
    const createForm = useForm<CreateReviewDTO>({
        initialValues: {
            author: '',
            content: '',
            rating: 0,
            createdAt: new Date().toISOString().split('T')[0],
            movieId: 0,
        },
        validate: {
            author: (value) => (!value ? 'Autorius privalomas' : null),
            content: (value) => (!value ? 'Turinys privalomas' : null),
            rating: (value) => (value < 0 || value > 10 ? 'Reitingas turi būti nuo 0 iki 10' : null),
            movieId: (value) => (!value || value === 0 ? 'Filmas privalomas' : null),
        },
    });

    // Edit form
    const editForm = useForm<UpdateReviewDTO>({
        initialValues: {
            author: '',
            content: '',
            rating: 0,
            createdAt: new Date().toISOString().split('T')[0],
            movieId: 0,
        },
        validate: {
            author: (value) => (!value ? 'Autorius privalomas' : null),
            content: (value) => (!value ? 'Turinys privalomas' : null),
            rating: (value) => (value < 0 || value > 10 ? 'Reitingas turi būti nuo 0 iki 10' : null),
            movieId: (value) => (!value || value === 0 ? 'Filmas privalomas' : null),
        },
    });

    // Handlers
    const handleCreate = async (values: CreateReviewDTO) => {
        try {
            await reviewsService.create(values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Atsiliepimas sukurtas',
                color: 'green',
            });
            setCreateModalOpen(false);
            createForm.reset();
            fetchReviews();
        } catch (error) {
            console.error('Error creating review:', error);
        }
    };

    const handleEdit = async (values: UpdateReviewDTO) => {
        if (!selectedReview) return;
        try {
            await reviewsService.update(selectedReview.id, values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Atsiliepimas atnaujintas',
                color: 'green',
            });
            setEditModalOpen(false);
            setSelectedReview(null);
            fetchReviews();
        } catch (error) {
            console.error('Error updating review:', error);
        }
    };

    const handleDelete = async () => {
        if (!selectedReview) return;
        try {
            await reviewsService.delete(selectedReview.id);
            notifications.show({
                title: 'Sėkmė',
                message: 'Atsiliepimas ištrintas',
                color: 'green',
            });
            setDeleteModalOpen(false);
            setSelectedReview(null);
            fetchReviews();
        } catch (error) {
            console.error('Error deleting review:', error);
        }
    };

    const openEditModal = (review: Review) => {
        setSelectedReview(review);
        editForm.setValues({
            author: review.author,
            content: review.content,
            rating: review.rating,
            createdAt: review.createdAt.split('T')[0],
            movieId: review.movieId,
        });
        setEditModalOpen(true);
    };

    const openDeleteModal = (review: Review) => {
        setSelectedReview(review);
        setDeleteModalOpen(true);
    };

    // Table columns
    const columns = useMemo<MRT_ColumnDef<Review>[]>(
        () => [
            {
                accessorKey: 'author',
                header: 'Autorius',
            },
            {
                accessorKey: 'content',
                header: 'Turinys',
                size: 300,
            },
            {
                accessorKey: 'rating',
                header: 'Reitingas',
                Cell: ({ cell }) => `${cell.getValue<number>()} / 10`,
            },
            {
                accessorKey: 'createdAt',
                header: 'Sukurta',
                Cell: ({ cell }) => new Date(cell.getValue<string>()).toLocaleDateString('lt-LT'),
            },
            {
                accessorKey: 'movieId',
                header: 'Filmas',
                Cell: ({ cell }) => {
                    const movieId = cell.getValue<number>();
                    const movie = movies.find(m => Number(m.id) === movieId);
                    return movie?.title || '-';
                },
            },
        ],
        [movies]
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
                <h1>Atsiliepimai</h1>
                <Button leftIcon={<IconPlus size={18} />} onClick={() => setCreateModalOpen(true)}>
                    Pridėti atsiliepimą
                </Button>
            </Group>

            <MantineReactTable
                columns={columns}
                data={reviews}
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row }) => (
                    <Group spacing="xs" noWrap>
                        <Tooltip label="Peržiūrėti">
                            <ActionIcon color="blue" onClick={() => navigate(`/reviews/${row.original.id}`)}>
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
                title="Pridėti naują atsiliepimą"
                size="lg"
            >
                <form onSubmit={createForm.onSubmit(handleCreate)}>
                    <TextInput
                        label="Autorius"
                        placeholder="Įveskite autoriaus vardą"
                        required
                        {...createForm.getInputProps('author')}
                    />
                    <Textarea
                        label="Turinys"
                        placeholder="Įveskite atsiliepimo turinį"
                        required
                        mt="md"
                        minRows={4}
                        {...createForm.getInputProps('content')}
                    />
                    <TextInput
                        label="Reitingas (0-10)"
                        type="number"
                        placeholder="Įveskite reitingą"
                        required
                        mt="md"
                        min={0}
                        max={10}
                        {...createForm.getInputProps('rating')}
                    />
                    <TextInput
                        label="Sukūrimo data"
                        type="date"
                        required
                        mt="md"
                        {...createForm.getInputProps('createdAt')}
                    />
                    <Select
                        label="Filmas"
                        placeholder="Pasirinkite filmą"
                        data={movies.map((m) => ({ value: m.id, label: m.title }))}
                        required
                        mt="md"
                        searchable
                        {...createForm.getInputProps('movieId')}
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
                    setSelectedReview(null);
                }}
                title="Redaguoti atsiliepimą"
                size="lg"
            >
                <form onSubmit={editForm.onSubmit(handleEdit)}>
                    <TextInput
                        label="Autorius"
                        placeholder="Įveskite autoriaus vardą"
                        required
                        {...editForm.getInputProps('author')}
                    />
                    <Textarea
                        label="Turinys"
                        placeholder="Įveskite atsiliepimo turinį"
                        required
                        mt="md"
                        minRows={4}
                        {...editForm.getInputProps('content')}
                    />
                    <TextInput
                        label="Reitingas (0-10)"
                        type="number"
                        placeholder="Įveskite reitingą"
                        required
                        mt="md"
                        min={0}
                        max={10}
                        {...editForm.getInputProps('rating')}
                    />
                    <TextInput
                        label="Sukūrimo data"
                        type="date"
                        required
                        mt="md"
                        {...editForm.getInputProps('createdAt')}
                    />
                    <Select
                        label="Filmas"
                        placeholder="Pasirinkite filmą"
                        data={movies.map((m) => ({ value: m.id, label: m.title }))}
                        required
                        mt="md"
                        searchable
                        {...editForm.getInputProps('movieId')}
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
                    setSelectedReview(null);
                }}
                title="Patvirtinti trynimą"
            >
                <p>
                    Ar tikrai norite ištrinti atsiliepimą autoriaus <strong>{selectedReview?.author}</strong>?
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