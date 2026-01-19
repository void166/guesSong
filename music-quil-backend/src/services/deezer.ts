import axios from 'axios';

export async function searchSongs(id: string){
    const res = await axios.get(
        `https://api.deezer.com/album/${id}`
    );

    return res.data;
}