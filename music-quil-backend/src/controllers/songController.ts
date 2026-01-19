import { Request, Response } from "express";
import axios from "axios";
import { buildQuiz } from "../utils/answer";
import { count } from "node:console";
import { sourceMapsEnabled } from "node:process";



export class SongController {
  async fromGenre(req: Request, res: Response) {
    const { genreId } = req.params;

    if (!genreId) {
        return res.status(400).json({ error: "Genre ID шаардлагатай" });
    }

    try {
        const radioRes = await axios.get(
            `https://api.deezer.com/genre/${genreId}/radios`
        );
        console.log("Радио жагсаалт:", radioRes.data);

        if (!radioRes.data.data || radioRes.data.data.length === 0) {
            return res.status(404).json({ error: "Радио олдсонгүй" });
        }

        const radio = radioRes.data.data[
            Math.floor(Math.random() * radioRes.data.data.length)
        ];
        console.log("Сонгогдсон радио:", radio);

        const tracksRes = await axios.get(
            `https://api.deezer.com/radio/${radio.id}/tracks`
        );

        const songs = tracksRes.data.data
            .filter((t: any) => t.preview)
            .map((t: any) => ({
                id: t.id,
                title: t.title,
                preview: t.preview,
                artist: t.artist.name,
            }));

        if (songs.length === 0) {
            return res.status(404).json({ error: "Preview-тэй дуу олдсонгүй" });
        }

        if (songs.length < 4) {
            return res.status(404).json({ error: "Хангалттай дуу олдсонгүй (4-өөс бага)" });
        }

        const quiz  = buildQuiz(songs);


        

        res.status(200).json({
          source: "genre",
          genreId,
          radioName: radio.title,
          counte: songs.length,
          ...quiz
        })

    } catch (error) {
        console.error("Алдаа гарлаа:", error);
        return res.status(500).json({ error: "Серверийн алдаа гарлаа" });
    }
}


async fromAlbum(req: Request, res: Response) {
  const { albumId } = req.params;

  if (!albumId) {
    return res.status(400).json({ error: "album id hooson bn" });
  }

  try {
    const albumRes = await axios.get(
      `https://api.deezer.com/album/${albumId}`
    );

    const albumData = albumRes.data;

    const songs = albumData.tracks.data
      .filter((song: any) => song.preview)
      .map((song: any) => ({
        id: song.id,
        title: song.title,
        preview: song.preview,
        duration: song.duration,
        artist: song.artist.name,
      }));

    if (songs.length < 4) {
      return res
        .status(404)
        .json({ error: "Хангалттай дуу олдсонгүй (4-өөс бага)" });
    }


    const quiz = buildQuiz(songs);


    res.status(200).json({
      source: "album",
      albumId,
      albumName: albumData.title,
      count: songs.length,
      ...quiz
    })
  } catch (err: any) {
    console.error("Album error:", err.message);
    return res.status(500).json({ error: "Server aldaa" });
  }
}


    async fromArtist(req: Request, res: Response) {
        try {

          const { id } = req.params;
          console.log(id)
    
          const artistRes = await axios.get(
            `https://api.deezer.com/artist/${id}`
          );
    
          const artistName = artistRes.data.name;
    
          const searchRes = await axios.get(
            `https://api.deezer.com/search`,
            {
              params: {
                q: `artist:"${artistName}"`,
                limit: 50,
              },
            }
          );
    

          const songs = searchRes.data.data
            .filter((song: any) => song.preview)
            .map((song: any) => ({
              id: song.id,
              title: song.title,
              preview: song.preview,
              duration: song.duration,
              artist: song.artist.name,
              contributors: song.contributors?.map((c: any) => c.name),
            }));

            if (songs.length === 0) {
              return res.status(404).json({ error: "Preview-тэй дуу олдсонгүй" });
          }
  
          if (songs.length < 4) {
              return res.status(404).json({ error: "Хангалттай дуу олдсонгүй (4-өөс бага)" });
          }
          


          const quiz = buildQuiz(songs)

          res.status(200).json({
            source: "artist",
            artistId: id,
            artistName,
            count: songs.length,
            ...quiz
          })
        } catch (err: any) {
          res.status(500).json({
            message: "Artist song fetch error",
            error: err.message,
          });
        }
      }
    
  async guessSongForArtist(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ error: "artist id hooson bn" });
      }

      const response = await axios.get(
        `https://api.deezer.com/artist/${id}/top?limit=10`
      );


      const songs = response.data.data
  .filter((song: any) => song.preview)
  .map((song: any) => ({
    id: song.id,
    title: song.title,
    preview: song.preview,
    duration: song.duration,
    artist: song.artist.name,
  }));


      if (songs.length === 0) {
        return res.status(404).json({ error: "Preview-тэй дуу олдсонгүй" });
    }

    if (songs.length < 4) {
        return res.status(404).json({ error: "Хангалттай дуу олдсонгүй (4-өөс бага)" });
    }

    const quiz = buildQuiz(songs);

res.json({
  source: "artist-top",
  artistId: id,
  artistName: quiz.correctSong.artist,
  count: songs.length,
  ...quiz
});

    } catch (err: any) {
      res.status(500).json({
        message: "Artist-iin duunuud tataхад aldaa garlaa",
        error: err.message,
      });
    }
  }
}
