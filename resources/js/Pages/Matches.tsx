import { Head } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { type Match, type UserGuess } from '@/types';
import TextInput from '@/Components/ui/Input/TextInput';
import Button from '@/Components/ui/Button';
import { FontAwesomeIcon } from '@/lib/icons';
import { faFutbol, faLock, faCheck } from '@fortawesome/free-solid-svg-icons';
import { toast } from '@/lib/toast';
import { useState } from 'react';

const STATUS_MAP: Record<string, string> = {
    SCHEDULED: 'Agendado',
    TIMED: 'Agendado',
    LIVE: 'Ao Vivo',
    IN_PLAY: 'Ao Vivo',
    PAUSED: 'Pausado',
    FINISHED: 'Encerrado',
    AWARDED: 'Finalizado',
    POSTPONED: 'Adiado',
    SUSPENDED: 'Suspenso',
    CANCELLED: 'Cancelado',
};

const ROUND_LABELS: Record<string, string> = {
    GROUP_STAGE: 'Fase de Grupos',
    ROUND_OF_32: 'Oitavas de Final',
    ROUND_OF_16: 'Oitavas de Final',
    QUARTER_FINALS: 'Quartas de Final',
    SEMI_FINALS: 'Semifinais',
    THIRD_PLACE: '3º Lugar',
    FINAL: 'Final',
};

function isMatchEditable(status: string): boolean {
    return status === 'SCHEDULED' || status === 'TIMED';
}

function isMatchFinished(status: string): boolean {
    return ['FINISHED', 'AWARDED'].includes(status);
}

function isLive(status: string): boolean {
    return ['LIVE', 'IN_PLAY', 'PAUSED'].includes(status);
}

function getRoundLabel(round: string): string {
    const stage = round.split(' - ')[0];
    const matchday = round.split(' - ')[1];
    if (ROUND_LABELS[stage]) {
        return matchday ? `${ROUND_LABELS[stage]} (Rodada ${matchday})` : ROUND_LABELS[stage];
    }
    return round;
}

function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
    }) + ' ' + d.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
}

interface Props {
    matches: Record<string, Match[]>;
    guesses: Record<string, UserGuess>;
}

export default function Matches({ matches, guesses }: Props) {
    const [savingId, setSavingId] = useState<number | null>(null);
    const [inputs, setInputs] = useState<Record<number, { home: number | ''; away: number | '' }>>(
        () => {
            const initial: Record<number, { home: number | ''; away: number | '' }> = {};
            Object.values(matches).flat().forEach((m) => {
                const g = guesses[String(m.id)];
                initial[m.id] = {
                    home: g?.home_score ?? '',
                    away: g?.away_score ?? '',
                };
            });
            return initial;
        },
    );

    function setHomeInput(matchId: number, value: number | '') {
        setInputs((prev) => ({ ...prev, [matchId]: { ...prev[matchId], home: value } }));
    }

    function setAwayInput(matchId: number, value: number | '') {
        setInputs((prev) => ({ ...prev, [matchId]: { ...prev[matchId], away: value } }));
    }

    function submitGuess(matchId: number, homeScore: number, awayScore: number) {
        setSavingId(matchId);
        router.post(route('guesses.store'), {
            match_id: matchId,
            home_score: homeScore,
            away_score: awayScore,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Palpite salvo!');
                setSavingId(null);
            },
            onError: (errors) => {
                toast.error(errors.match_id || 'Erro ao salvar palpite');
                setSavingId(null);
            },
        });
    }

    function getGuess(matchId: number): UserGuess | undefined {
        return guesses[String(matchId)];
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Jogos
                </h2>
            }
        >
            <Head title="Jogos" />

            <div className="py-6">
                {Object.entries(matches).map(([round, roundMatches]) => (
                    <div key={round} className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">
                            {getRoundLabel(round)}
                        </h3>

                        <div className="overflow-x-auto bg-white shadow-sm rounded-lg">
                            {roundMatches.length === 0 ? (
                                <p className="p-6 text-gray-500 text-center">
                                    Nenhum jogo nesta fase.
                                </p>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Data/Hora
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider" colSpan={3}>
                                                Jogo
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Palpite
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Resultado
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ações
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {roundMatches.map((match) => {
                                            const editable = isMatchEditable(match.status);
                                            const finished = isMatchFinished(match.status);
                                            const guess = getGuess(match.id);
                                            const input = inputs[match.id] || { home: '', away: '' };
                                            const homeScore = match.home_score;
                                            const awayScore = match.away_score;
                                            const canSave = editable && !savingId && input.home !== '' && input.away !== '';

                                            return (
                                                <tr
                                                    key={match.id}
                                                    className={finished && guess ? 'bg-green-50' : undefined}
                                                >
                                                    <td className="px-4 py-2 text-sm text-gray-600 whitespace-nowrap">
                                                        {formatDate(match.match_date)}
                                                    </td>

                                                    <td className="px-2 py-2 text-right text-sm whitespace-nowrap">
                                                        {match.home_team.flag_url ? (
                                                            <img src={match.home_team.flag_url} alt={match.home_team.name} className="inline h-5 w-5 mr-1 align-middle" />
                                                        ) : (
                                                            <span className="inline-block w-5 mr-1 text-center text-xs">{match.home_team.code}</span>
                                                        )}
                                                        <span className="font-medium text-gray-900">{match.home_team.name}</span>
                                                    </td>

                                                    <td className="px-1 py-2 text-center text-xs text-gray-400 font-bold">
                                                        ×
                                                    </td>

                                                    <td className="px-2 py-2 text-left text-sm whitespace-nowrap">
                                                        <span className="font-medium text-gray-900">{match.away_team.name}</span>
                                                        {match.away_team.flag_url ? (
                                                            <img src={match.away_team.flag_url} alt={match.away_team.name} className="inline h-5 w-5 ml-1 align-middle" />
                                                        ) : (
                                                            <span className="inline-block w-5 ml-1 text-center text-xs">{match.away_team.code}</span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-2 text-center">
                                                        {editable ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <TextInput
                                                                    type="number"
                                                                    min={0}
                                                                    max={99}
                                                                    value={input.home}
                                                                    onChange={(e) => setHomeInput(match.id, e.target.value === '' ? '' : Number(e.target.value))}
                                                                    disabled={!editable}
                                                                    className="w-14 text-center text-sm"
                                                                />
                                                                <span className="text-gray-400 text-xs font-bold">×</span>
                                                                <TextInput
                                                                    type="number"
                                                                    min={0}
                                                                    max={99}
                                                                    value={input.away}
                                                                    onChange={(e) => setAwayInput(match.id, e.target.value === '' ? '' : Number(e.target.value))}
                                                                    disabled={!editable}
                                                                    className="w-14 text-center text-sm"
                                                                />
                                                            </div>
                                                        ) : finished && guess ? (
                                                            <div className="text-sm">
                                                                <span className="font-medium">{guess.home_score}</span>
                                                                <span className="text-gray-400 mx-1">×</span>
                                                                <span className="font-medium">{guess.away_score}</span>
                                                                {guess.points != null && (
                                                                    <span className="ml-1 text-xs text-green-600">
                                                                        (+{guess.points})
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">-</span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-2 text-center text-sm">
                                                        {finished && homeScore != null && awayScore != null ? (
                                                            <span className="font-bold text-gray-900">
                                                                {homeScore} × {awayScore}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-2 text-center text-sm">
                                                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                                            finished
                                                                ? 'bg-green-100 text-green-800'
                                                                : isLive(match.status)
                                                                    ? 'bg-yellow-100 text-yellow-800'
                                                                    : 'bg-gray-100 text-gray-600'
                                                        }`}>
                                                            {STATUS_MAP[match.status] || match.status}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-2 text-center">
                                                        {editable && (
                                                            <Button
                                                                size="sm"
                                                                variant="primary"
                                                                icon={savingId === match.id ? faLock : faCheck}
                                                                loading={savingId === match.id}
                                                                disabled={!canSave}
                                                                onClick={() => {
                                                                    if (input.home !== '' && input.away !== '') {
                                                                        submitGuess(match.id, Number(input.home), Number(input.away));
                                                                    }
                                                                }}
                                                            >
                                                                Salvar
                                                            </Button>
                                                        )}
                                                        {!editable && !finished && (
                                                            <FontAwesomeIcon icon={faLock} className="text-gray-400" />
                                                        )}
                                                        {finished && guess && (
                                                            <FontAwesomeIcon icon={faCheck} className="text-green-500" />
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </AuthenticatedLayout>
    );
}
