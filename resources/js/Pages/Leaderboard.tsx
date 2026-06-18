import { Head, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { type LeaderboardEntry } from '@/types';
import { FontAwesomeIcon } from '@/lib/icons';
import { faTrophy } from '@fortawesome/free-solid-svg-icons';

interface Props {
    leaderboard: LeaderboardEntry[];
}

export default function Leaderboard({ leaderboard }: Props) {
    const user = usePage().props.auth.user;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Classificação
                </h2>
            }
        >
            <Head title="Classificação" />

            <div className="py-6">
                <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                    {leaderboard.length === 0 ? (
                        <p className="p-6 text-gray-500 text-center">
                            Nenhum participante ainda.
                        </p>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                                        #
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nome
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Pontos
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Placares Exatos
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {leaderboard.map((entry) => {
                                    const isCurrentUser = entry.name === user.name;

                                    return (
                                        <tr
                                            key={entry.rank}
                                            className={
                                                isCurrentUser
                                                    ? 'bg-primary-50'
                                                    : undefined
                                            }
                                        >
                                            <td className="px-6 py-3 text-sm text-gray-900 font-medium">
                                                {entry.rank <= 3 ? (
                                                    <span className="inline-flex items-center gap-1">
                                                        <FontAwesomeIcon
                                                            icon={faTrophy}
                                                            className={`h-4 w-4 ${
                                                                entry.rank === 1
                                                                    ? 'text-yellow-500'
                                                                    : entry.rank === 2
                                                                        ? 'text-gray-400'
                                                                        : 'text-amber-600'
                                                            }`}
                                                        />
                                                        {entry.rank}
                                                    </span>
                                                ) : (
                                                    entry.rank
                                                )}
                                            </td>
                                            <td className="px-6 py-3 text-sm">
                                                <span
                                                    className={
                                                        isCurrentUser
                                                            ? 'font-bold text-primary-700'
                                                            : 'text-gray-900'
                                                    }
                                                >
                                                    {entry.name}
                                                    {isCurrentUser && ' (você)'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                                                {entry.total_points}
                                            </td>
                                            <td className="px-6 py-3 text-right text-sm text-gray-600">
                                                {entry.exact_scores}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
