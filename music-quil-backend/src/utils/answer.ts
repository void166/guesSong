export function buildQuiz(songs: any[]) {
    const correctIndex = Math.floor(Math.random() * songs.length);
    const correctSong = songs[correctIndex];
  
    const used = new Set([correctIndex]);
    const wrong: any[] = [];
  
    while (wrong.length < 3 && used.size < songs.length) {
      const i = Math.floor(Math.random() * songs.length);
      if (!used.has(i)) {
        used.add(i);
        wrong.push(songs[i]);
      }
    }
  
    return {
      preview: correctSong.preview,
      correctSong,
      options: [
        correctSong.title,
        ...wrong.map(s => s.title)
      ].sort(() => Math.random() - 0.5)
    };
  }
  