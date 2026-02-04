// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

// Drama Types
export interface Drama {
    id: string;
    title: string;
    otherNames?: string[];
    image: string;
    releaseDate?: string;
    type?: string;
    country?: string;
    episodes?: number;
    status?: string;
    rating?: number;
    description?: string;
    genres?: string[];
}

export interface DramaDetail extends Drama {
    trailer?: string;
    cast?: Actor[];
    episodesList?: Episode[];
    year?: string;
}

export interface Episode {
    id: string;
    number: number;
    title?: string;
    thumbnail?: string;
    releaseDate?: string;
    videoUrl?: string;
    servers?: VideoServer[];
}

export interface VideoServer {
    name: string;
    url: string;
}

export interface Actor {
    id: string;
    name: string;
    image?: string;
    role?: string;
}

export interface Comment {
    id: string;
    user: string;
    content: string;
    date: string;
    rating?: number;
}

// Donghua Types
export interface Donghua {
    id: string;
    title: string;
    image: string;
    releaseDate?: string;
    episodes?: number;
    status?: string;
    rating?: number;
    description?: string;
    genres?: string[];
}

export interface DonghuaDetail extends Donghua {
    trailer?: string;
    episodesList?: Episode[];
    year?: string;
}

// Pagination Types
export interface PaginatedResponse<T> {
    data: T[];
    page: number;
    totalPages: number;
    totalItems: number;
}

// Home Page Types
export interface HomeData {
    popular: Drama[];
    latest: Drama[];
    featured?: Drama;
    ongoing?: Drama[];
    completed?: Drama[];
}
