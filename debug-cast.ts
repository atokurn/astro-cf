
import { fetchApi } from './src/lib/api/client';

async function test() {
    try {
        // Use a known ID, e.g., from the popular list or a specific one if known.
        // Let's try grabbing a popular one first to get a valid ID.
        const home = await fetchApi('/drama/home');
        const popularId = home.data?.popular?.[0]?.drama_id || home.data?.popular?.[0]?.id;

        if (popularId) {
            console.log(`Fetching detail for ID: ${popularId}`);
            const detail = await fetchApi(`/drama/detail/${popularId}`);
            console.log("Detail keys:", Object.keys(detail));
            if (detail.data) {
                console.log("Detail.data keys:", Object.keys(detail.data));
                // Check for generic cast fields
                const castFields = Object.keys(detail.data).filter(k => k.includes('cast') || k.includes('actor') || k.includes('pemain'));
                console.log("Potential cast fields:", castFields);
                if (detail.data.cast) console.log("Cast data:", JSON.stringify(detail.data.cast?.slice(0, 2), null, 2));
                if (detail.data.actors) console.log("Actors data:", JSON.stringify(detail.data.actors?.slice(0, 2), null, 2));
            }
        }
    } catch (e) {
        console.error(e);
    }
}

test();
