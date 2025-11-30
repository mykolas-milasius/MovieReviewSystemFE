import { useState, useEffect, useMemo } from 'react';
import { MRT_Row, MantineReactTable, MRT_ColumnDef } from 'mantine-react-table';
import { Box, Loader, Center, Button, Group, Modal, Select, ActionIcon, Tooltip } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { Movie, Actor } from '../types/movie.types';
import { moviesService } from '../services/movies.service';
import { actorsService } from '../services/actors.service';
import { useAuth } from '../contexts/AuthContext';
import { canDelete, canEdit } from '../utils/permissions';

interface GenreMovieActorsDetailPanelProps {
    row: MRT_Row<Movie>;
}

export default function GenreMovieActorsDetailPanel({ row }: GenreMovieActorsDetailPanelProps) {

    const { user, isAdmin } = useAuth();

    const [actors, setActors] = useState<Actor[]>([]);
    const [allActors, setAllActors] = useState<Actor[]>([]);
    const [loading, setLoading] = useState(true);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedActor, setSelectedActor] = useState<Actor | null>(null);

    const fetchActors = async () => {
        setLoading(true);
        try {
            const data = await moviesService.getActorsByMovieId(row.original.id);
            setActors(data);
        } catch (error) {
            console.error('Error fetching actors:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllActors = async () => {
        try {
            const data = await actorsService.getAll();
            setAllActors(data);
        } catch (error) {
            console.error('Error fetching all actors:', error);
        }
    };

    useEffect(() => {
        fetchActors();
        fetchAllActors();
    }, [row.original.id]);

    const addForm = useForm({
        initialValues: {
            actorId: '',
        },
        validate: {
            actorId: (value) => (!value ? 'Aktorius privalomas' : null),
        },
    });

    const handleAddActor = async (values: { actorId: string }) => {
        try {
            await moviesService.addActorToMovie(row.original.id, values.actorId);
            notifications.show({
                title: 'Sėkmė',
                message: 'Aktorius pridėtas prie filmo',
                color: 'green',
            });
            setAddModalOpen(false);
            addForm.reset();
            fetchActors();
        } catch (error) {
            console.error('Error adding actor:', error);
        }
    };

    const handleRemoveActor = async () => {
        if (!selectedActor) return;
        try {
            await moviesService.removeActorFromMovie(row.original.id, selectedActor.id);
            notifications.show({
                title: 'Sėkmė',
                message: 'Aktorius pašalintas iš filmo',
                color: 'green',
            });
            setDeleteModalOpen(false);
            setSelectedActor(null);
            fetchActors();
        } catch (error) {
            console.error('Error removing actor:', error);
        }
    };

    const openDeleteModal = (actor: Actor) => {
        setSelectedActor(actor);
        setDeleteModalOpen(true);
    };

    // Filtruojame aktorius, kurie dar nėra pridėti prie filmo
    const availableActors = allActors.filter(
        (actor) => !actors.some((a) => a.id === actor.id)
    );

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
                size: 300,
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
        <Box p="md" style={{ backgroundColor: '#f8f9fa' }}>
            <Group position="apart" mb="md">
                {canEdit(user, row.original.userId) && (
                    <Button
                        leftIcon={<IconPlus size={14} />}
                        size="xs"
                        onClick={() => setAddModalOpen(true)}
                        disabled={availableActors.length === 0}
                    >
                        Pridėti aktorių
                    </Button>
                )}
            </Group>

            <MantineReactTable
                columns={columns}
                data={actors}
                enablePagination={false}
                enableTopToolbar={false}
                enableBottomToolbar={false}
                enableRowActions
                positionActionsColumn="last"
                renderRowActions={({ row: actorRow }) => (
                    <Group spacing="xs" noWrap>
                        {canDelete(user, row.original.userId) && (

                            <Tooltip label="Pašalinti">
                                <ActionIcon color="red" size="sm" onClick={() => openDeleteModal(actorRow.original)}>
                                    <IconTrash size={14} />
                                </ActionIcon>
                            </Tooltip>
                        )}
                    </Group>
                )}
            />

            {/* Add Actor Modal */}
            <Modal
                opened={addModalOpen}
                onClose={() => {
                    setAddModalOpen(false);
                    addForm.reset();
                }}
                title={`Pridėti aktorių filmui "${row.original.title}"`}
                size="md"
            >
                <form onSubmit={addForm.onSubmit(handleAddActor)}>
                    <Select
                        label="Aktorius"
                        placeholder="Pasirinkite aktorių"
                        data={availableActors.map((a) => ({
                            value: String(a.id),
                            label: `${a.firstName} ${a.lastName}`,
                        }))}
                        required
                        searchable
                        {...addForm.getInputProps('actorId')}
                    />
                    <Group position="right" mt="xl">
                        <Button variant="subtle" onClick={() => setAddModalOpen(false)}>
                            Atšaukti
                        </Button>
                        <Button type="submit">Pridėti</Button>
                    </Group>
                </form>
            </Modal>

            {/* Remove Actor Modal */}
            <Modal
                opened={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setSelectedActor(null);
                }}
                title="Patvirtinti pašalinimą"
            >
                <p>
                    Ar tikrai norite pašalinti aktorių{' '}
                    <strong>
                        {selectedActor?.firstName} {selectedActor?.lastName}
                    </strong>{' '}
                    iš filmo?
                </p>
                <Group position="right" mt="xl">
                    <Button variant="subtle" onClick={() => setDeleteModalOpen(false)}>
                        Atšaukti
                    </Button>
                    <Button color="red" onClick={handleRemoveActor}>
                        Pašalinti
                    </Button>
                </Group>
            </Modal>
        </Box>
    );
}