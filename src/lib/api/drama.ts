import { fetchApi } from './client';
import type {
    Drama,
    DramaDetail,
    Episode,
    HomeData,
    PaginatedResponse,
    Comment
} from '@/types/api';

// Helper function to normalize API data to Drama interface
function normalizeDrama(item: any): Drama {
    let genres: string[] = [];
    try {
        if (typeof item.genre === 'string') {
            genres = JSON.parse(item.genre);
        } else if (Array.isArray(item.genre)) {
            genres = item.genre;
        }
    } catch (e) {
        // Fallback if genre parsing fails
        genres = [];
    }

    return {
        id: item.id?.toString() || '',
        title: item.name || item.title || '',
        image: item.cover_url || item.image || '/placeholder-drama.jpg',
        releaseDate: item.tahun_rilis || item.releaseDate,
        episodes: item.jumlah_episode || item.episodes,
        status: item.is_finish ? 'Completed' : 'Ongoing',
        rating: undefined,
        genres: genres,
        type: item.type,
        country: item.negara || item.country
    };
}

function normalizeEpisode(item: any): Episode {
    return {
        id: item.id?.toString() || '',
        number: item.episodeNumber || item.number || 0,
        title: `Episode ${item.episodeNumber || item.number || 0}`,
        thumbnail: undefined,
        releaseDate: undefined,
        videoUrl: item.videoUrl || item.videoUrlPro || item.videoUrlRaw,
        servers: []
    };
}

export async function getDramaHome(): Promise<HomeData> {
    const data = await fetchApi<any>('/drama/home');
    return {
        popular: (data.popular || []).map(normalizeDrama),
        latest: (data.latest || []).map(normalizeDrama),
        featured: data.featured ? normalizeDrama(data.featured) : undefined,
    };
}

export async function getDramaList(
    page: number = 1,
    limit: number = 20
): Promise<PaginatedResponse<Drama>> {
    const data = await fetchApi<any>(`/drama/list?page=${page}&limit=${limit}`);
    return {
        data: (data.data || []).map(normalizeDrama),
        page: data.page || page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalItems || 0,
    };
}

export async function getPopularDramas(
    page: number = 1
): Promise<PaginatedResponse<Drama>> {
    const data = await fetchApi<any>(`/drama/popular?page=${page}`);
    return {
        data: (data.data || []).map(normalizeDrama),
        page: data.page || page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalItems || 0,
    };
}

export async function getLatestDramas(
    page: number = 1
): Promise<PaginatedResponse<Drama>> {
    const data = await fetchApi<any>(`/drama/latest?page=${page}`);
    return {
        data: (data.data || []).map(normalizeDrama),
        page: data.page || page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalItems || 0,
    };
}

export async function searchDrama(
    query: string,
    page: number = 1
): Promise<PaginatedResponse<Drama>> {
    const data = await fetchApi<any>(`/drama/search?q=${encodeURIComponent(query)}&page=${page}`);
    return {
        data: (data.data || []).map(normalizeDrama),
        page: data.page || page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalItems || 0,
    };
}

export async function getDramaDetail(id: string): Promise<DramaDetail> {
    const data = await fetchApi<any>(`/drama/detail/${id}`);
    const normalized = normalizeDrama(data.data || data); // Handle if wrapped in data or direct

    // Add detail specific fields
    return {
        ...normalized,
        description: data.sinopsis || (data.data && data.data.sinopsis) || '',
        trailer: data.trailer || (data.data && data.data.trailer),
        year: normalized.releaseDate?.split('-')[0]
    };
}

export async function getDramaEpisodes(id: string): Promise<Episode[]> {
    const data = await fetchApi<any>(`/drama/episodes/${id}`);
    return (data.data || []).map(normalizeEpisode);
}

export async function getDramaComments(id: string): Promise<Comment[]> {
    const data = await fetchApi<any>(`/drama/comments/${id}`);
    return data.comments || [];
}
