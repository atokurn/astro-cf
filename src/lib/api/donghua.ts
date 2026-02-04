import { fetchApi } from './client';
import type {
    Donghua,
    DonghuaDetail,
    Episode,
    PaginatedResponse
} from '@/types/api';

export async function getDonghuaList(
    page: number = 1
): Promise<PaginatedResponse<Donghua>> {
    const data = await fetchApi<any>(`/donghua/list?page=${page}`);
    return {
        data: data.data || [],
        page: data.page || page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalItems || 0,
    };
}

export async function getDonghuaDetail(id: string): Promise<DonghuaDetail> {
    return await fetchApi<DonghuaDetail>(`/donghua/detail/${id}`);
}

export async function getDonghuaEpisodes(id: string): Promise<Episode[]> {
    const data = await fetchApi<any>(`/donghua/episodes/${id}`);
    return data.episodes || [];
}
