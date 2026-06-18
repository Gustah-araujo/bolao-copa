export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    is_admin?: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};

export interface Team {
    id: number;
    name: string;
    code: string | null;
    country: string;
    logo_url: string | null;
    flag_url: string | null;
    group_letter: string | null;
}

export interface Player {
    id: number;
    team_id: number;
    name: string;
    number: number | null;
    position: string | null;
    age: number | null;
}

export interface Match {
    id: number;
    home_team_id: number;
    away_team_id: number;
    match_date: string;
    status: string;
    home_score: number | null;
    away_score: number | null;
    home_score_ht: number | null;
    away_score_ht: number | null;
    round: string;
    group_letter: string | null;
    venue_name: string | null;
    venue_city: string | null;
    home_team: Team;
    away_team: Team;
}

export interface UserGuess {
    match_id: number;
    home_score: number;
    away_score: number;
    points: number | null;
}

export interface LeaderboardEntry {
    rank: number;
    name: string;
    total_points: number;
    exact_scores: number;
}
