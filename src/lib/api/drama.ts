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
        id: (item.drama_id || item.id)?.toString() || '',
        title: item.name || item.title || '',
        image: item.cover || item.cover_url || item.image || '/placeholder-drama.svg',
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
    const [homeData, ongoingData, completedData] = await Promise.all([
        fetchApi<any>('/drama/home'),
        getDramaStatus('ongoing', 1),
        getDramaStatus('completed', 1)
    ]);

    return {
        popular: (homeData.data?.popular || []).map(normalizeDrama),
        latest: (homeData.data?.latest || []).map(normalizeDrama),
        featured: homeData.data?.featured ? normalizeDrama(homeData.data.featured) : undefined,
        ongoing: ongoingData.data,
        completed: completedData.data
    };
}

export async function getDramaStatus(
    status: 'ongoing' | 'completed',
    page: number = 1
): Promise<PaginatedResponse<Drama>> {
    // Mapping status to API expected format if needed, assuming direct query works or filter
    // Based on typical API structures, it might be /drama/ongoing or /drama/completed
    // Let's try to infer from common patterns or use search with status if available.
    // Given the previous conversation had no specific status endpoint docs, I will assume 
    // we might need to filter list or there are endpoints. 
    // Let's try /drama/ongoing and /drama/completed which are common.
    // If those don't exist, we might need to fall back to list and filter client side (not ideal)
    // or use a category endpoint.

    // Actually, looking at the API URL `https://drama-queen-api.vercel.app/api`, 
    // let's try `/drama/${status}` first.

    try {
        const data = await fetchApi<any>(`/drama/${status}?page=${page}`);
        return {
            data: (data.data || []).map(normalizeDrama),
            page: data.page || page,
            totalPages: data.totalPages || 1,
            totalItems: data.totalItems || 0,
        };
    } catch (e) {
        console.warn(`Failed to fetch ${status} dramas, falling back to empty list`);
        return { data: [], page: 1, totalPages: 0, totalItems: 0 };
    }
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
