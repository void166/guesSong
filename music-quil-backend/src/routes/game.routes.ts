import { Router } from "express";
import { searchSongs } from "../services/deezer";
import { SongController } from "../controllers/songController";



const router = Router();
const controller = new SongController();

router.get("/question", async (req,res)=>{
    const album = await  searchSongs("302127");


    res.json({
        id: album.id,
        link: album.link,
        title: album.title,
        artist: album.artist.name,
    cover: album.cover_medium
    })
})

router.get("/artist/:id/top", async (req,res)=>{
    controller.guessSongForArtist(req,res)
});

router.get("/artist/:id/all", async(req,res)=>{
    controller.fromArtist(req,res);
});

router.get("/album/:albumId",async (req, res)=>{
    controller.fromAlbum(req,res);
});

router.get("/genre/:genreId/songs",async (req, res)=>{
    controller.fromGenre(req,res);
});

export default router;