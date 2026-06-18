import { Head, useForm, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { type User } from '@/types';
import Button from '@/Components/ui/Button';
import TextInput from '@/Components/ui/Input/TextInput';
import FormModal from '@/Components/ui/Modal/FormModal';
import { FontAwesomeIcon } from '@/lib/icons';
import { faUsers, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { toast } from '@/lib/toast';
import { useState } from 'react';

interface Props {
    users: User[];
}

export default function AdminUsers({ users }: Props) {
    const [modalOpen, setModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
    });

    function openModal() {
        reset();
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(route('admin.users.store'), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Usuário criado com sucesso!');
                closeModal();
            },
            onError: (err) => {
                toast.error(err.name || err.email || err.password || 'Erro ao criar usuário');
            },
        });
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Usuários
                </h2>
            }
        >
            <Head title="Usuários" />

            <div className="py-6">
                <div className="mb-4 flex justify-end">
                    <Button
                        variant="primary"
                        icon={faUserPlus}
                        onClick={openModal}
                    >
                        Novo Usuário
                    </Button>
                </div>

                <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                    {users.length === 0 ? (
                        <p className="p-6 text-gray-500 text-center">
                            Nenhum usuário cadastrado.
                        </p>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nome
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                            {user.name}
                                        </td>
                                        <td className="px-6 py-3 text-sm text-gray-600">
                                            {user.email}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <FormModal
                    open={modalOpen}
                    onClose={closeModal}
                    title="Novo Usuário"
                    size="md"
                    footer={
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="secondary"
                                onClick={closeModal}
                                disabled={processing}
                            >
                                Cancelar
                            </Button>
                            <Button
                                variant="primary"
                                icon={faUserPlus}
                                loading={processing}
                                onClick={handleSubmit}
                            >
                                Criar Usuário
                            </Button>
                        </div>
                    }
                >
                    <form id="create-user-form" onSubmit={handleSubmit} className="space-y-4">
                        <TextInput
                            label="Nome"
                            name="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            required
                            autoFocus
                        />
                        <TextInput
                            label="Email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            required
                        />
                        <TextInput
                            label="Senha"
                            type="password"
                            name="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            required
                        />
                    </form>
                </FormModal>
            </div>
        </AuthenticatedLayout>
    );
}
