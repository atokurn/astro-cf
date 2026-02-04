
import { fetchApi } from './src/lib/api/client';

async function test() {
    try {
        console.log("Fetching /drama/home...");
        const data = await fetchApi('/drama/home');
        console.log("Keys in data:", Object.keys(data));
        if (data.data) {
            console.log("Keys in data.data:", Object.keys(data.data));
            if (data.data.popular) {
                console.log("Popular count:", data.data.popular.length);
                console.log("First popular item:", JSON.stringify(data.data.popular[0], null, 2));
            } else {
                console.log("No popular in data.data");
            }
        } else {
            console.log("No data.data found, checking root popular");
            // Maybe it's at the root?
            if (data.popular) {
                console.log("Popular count:", data.popular.length);
                console.log("First popular item:", JSON.stringify(data.popular[0], null, 2));
            }
        }
    } catch (e) {
        console.error(e);
    }
}

test();
