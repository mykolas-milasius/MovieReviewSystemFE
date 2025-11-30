import { useState, useEffect, useMemo } from 'react';
import { MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Button, Group, Modal, TextInput, Textarea, ActionIcon, Tooltip, Text, Center } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconEye } from '@tabler/icons-react';
import { Actor, CreateActorDTO, UpdateActorDTO } from '../types/movie.types';
import { actorsService } from '../services/actors.service';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

export default function ActorsPage() {
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();

    const [actors, setActors] = useState<Actor[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedActor, setSelectedActor] = useState<Actor | null>(null);

    // Fetch actors
    const fetchActors = async () => {
        console.log('Fetching actors...');
        setLoading(true);
        setError(null);
        try {
            const data = await actorsService.getAll();
            console.log('Actors fetched:', data);
            setActors(data);
        } catch (error: any) {
            console.error('Error fetching actors:', error);
            console.error('Error response:', error.response?.data);
            setError(error.message || 'Nepavyko užkrauti aktorių');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActors();
    }, []);

    // Create form
    const createForm = useForm<CreateActorDTO>({
        initialValues: {
            firstName: '',
            lastName: '',
            birthDate: '',
            bio: '',
        },
        validate: {
            firstName: (value) => (!value ? 'Vardas privalomas' : null),
            lastName: (value) => (!value ? 'Pavardė privaloma' : null),
            birthDate: (value) => (!value ? 'Gimimo data privaloma' : null),
            bio: (value) => (!value ? 'Biografija privaloma' : null),
        },
    });

    // Edit form
    const editForm = useForm<UpdateActorDTO>({
        initialValues: {
            firstName: '',
            lastName: '',
            birthDate: '',
            bio: '',
        },
        validate: {
            firstName: (value) => (!value ? 'Vardas privalomas' : null),
            lastName: (value) => (!value ? 'Pavardė privaloma' : null),
            birthDate: (value) => (!value ? 'Gimimo data privaloma' : null),
            bio: (value) => (!value ? 'Biografija privaloma' : null),
        },
    });

    // Handlers
    const handleCreate = async (values: CreateActorDTO) => {
        try {
            await actorsService.create(values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Aktorius sukurtas',
                color: 'green',
            });
            setCreateModalOpen(false);
            createForm.reset();
            fetchActors();
        } catch (error) {
            console.error('Error creating actor:', error);
        }
    };

    const handleEdit = async (values: UpdateActorDTO) => {
        if (!selectedActor) return;
        try {
            await actorsService.update(selectedActor.id, values);
            notifications.show({
                title: 'Sėkmė',
                message: 'Aktorius atnaujintas',
                color: 'green',
            });
            setEditModalOpen(false);
            setSelectedActor(null);
            fetchActors();
        } catch (error) {
            console.error('Error updating actor:', error);
        }
    };

    const handleDelete = async () => {
        if (!selectedActor) return;
        try {
            await actorsService.delete(selectedActor.id);
            notifications.show({
                title: 'Sėkmė',
                message: 'Aktorius ištrintas',
                color: 'green',
            });
            setDeleteModalOpen(false);
            setSelectedActor(null);
            fetchActors();
        } catch (error) {
            console.error('Error deleting actor:', error);
        }
    };

    const openEditModal = (actor: Actor) => {
        setSelectedActor(actor);
        editForm.setValues({
            firstName: actor.firstName,
            lastName: actor.lastName,
            birthDate: actor.birthDate.split('T')[0],
            bio: actor.bio,
        });
        setEditModalOpen(true);
    };

    const openDeleteModal = (actor: Actor) => {
        setSelectedActor(actor);
        setDeleteModalOpen(true);
    };

    // Table columns
    const columns = useMemo<MRT_ColumnDef<Actor>[]>(
        () => [
            {
                accessorKey: 'firstName',
                header: 'Vardas',
            },
            {
                accessorKey: 'lastName',
                header: 'Pavardė',
            },
            {
                accessorKey: 'birthDate',
                header: 'Gimimo data',
                Cell: ({ cell }) => new Date(cell.getValue<string>()).toLocaleDateString('lt-LT'),
            },
            {
                accessorKey: 'bio',
                header: 'Biografija',
                size: 400,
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
                <h1>Aktoriai</h1>
                <Button leftIcon={<IconPlus size={18} />} onClick={() => setCreateModalOpen(true)}>
                    Pridėti aktorių
                </Button>
            </Group>

            <MantineReactTable
                columns={columns}
                data={actors}
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row }) => (
                    <Group spacing="xs" noWrap>
                        <Tooltip label="Peržiūrėti">
                            <ActionIcon color="blue" onClick={() => navigate(`/actors/${row.original.id}`)}>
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
                title="Pridėti naują aktorių"
                size="lg"
            >
                <form onSubmit={createForm.onSubmit(handleCreate)}>
                    <TextInput
                        label="Vardas"
                        placeholder="Įveskite vardą"
                        required
                        {...createForm.getInputProps('firstName')}
                    />
                    <TextInput
                        label="Pavardė"
                        placeholder="Įveskite pavardę"
                        required
                        mt="md"
                        {...createForm.getInputProps('lastName')}
                    />
                    <TextInput
                        label="Gimimo data"
                        type="date"
                        required
                        mt="md"
                        {...createForm.getInputProps('birthDate')}
                    />
                    <Textarea
                        label="Biografija"
                        placeholder="Įveskite biografiją"
                        required
                        mt="md"
                        minRows={4}
                        {...createForm.getInputProps('bio')}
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
                    setSelectedActor(null);
                }}
                title="Redaguoti aktorių"
                size="lg"
            >
                <form onSubmit={editForm.onSubmit(handleEdit)}>
                    <TextInput
                        label="Vardas"
                        placeholder="Įveskite vardą"
                        required
                        {...editForm.getInputProps('firstName')}
                    />
                    <TextInput
                        label="Pavardė"
                        placeholder="Įveskite pavardę"
                        required
                        mt="md"
                        {...editForm.getInputProps('lastName')}
                    />
                    <TextInput
                        label="Gimimo data"
                        type="date"
                        required
                        mt="md"
                        {...editForm.getInputProps('birthDate')}
                    />
                    <Textarea
                        label="Biografija"
                        placeholder="Įveskite biografiją"
                        required
                        mt="md"
                        minRows={4}
                        {...editForm.getInputProps('bio')}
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
                    setSelectedActor(null);
                }}
                title="Patvirtinti trynimą"
            >
                <p>
                    Ar tikrai norite ištrinti aktorių <strong>{selectedActor?.firstName} {selectedActor?.lastName}</strong>?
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