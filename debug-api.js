
const API_BASE_URL = 'https://drama-queen-api.vercel.app/api';

async function fetchApi(endpoint) {
    console.log(`Fetching ${API_BASE_URL}${endpoint}`);
    const res = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!res.ok) throw new Error(`Failed: ${res.status}`);
    return res.json();
}

async function test() {
    try {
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
