//PlaylistPage.tsx
import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { GetSongsFromPlaylist, DeleteSongFromPlaylist } from '../wailsjs/go/backend/App';
import { SongContext } from '../src/context/SongContext';
import { MdDelete } from 'react-icons/md';
import '@style/playlistdetail.css';

interface Song {
  title: string;
  artist: string;
  cover: string;
  file_path: string;
}

const PlaylistDetail: React.FC = () => {
  const { id } = useParams();
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlistName, setPlaylistName] = useState("My Playlist");
  const { setPlaylist, playSongAt } = useContext(SongContext);

  useEffect(() => {
    if (id) {
      GetSongsFromPlaylist(Number(id))
        .then((data) => setSongs(data))
        .catch(console.error);
    }
  }, [id]);

  const handleDeleteSong = (index: number) => {
  const song = songs[index];
  if (!id || !song) return;

  if (window.confirm(`Yakin ingin menghapus lagu "${song.title}"?`)) {
    DeleteSongFromPlaylist(Number(id), song.title, song.artist, song.file_path)
      .then(() => {
        setSongs((prevSongs) => prevSongs.filter((_, i) => i !== index));
        alert(`Lagu "${song.title}" berhasil dihapus.`);
      })
      .catch((err) => {
        console.error("Gagal menghapus lagu:", err);
        alert("Gagal menghapus lagu. Coba lagi.");
      });
  }
};
  const handlePlay = () => {
    const convertedSongs = songs.map((s, i) => ({
      id: i,
      title: s.title,
      artist: s.artist,
      cover: s.cover,
      url: s.file_path,
    }));
    setPlaylist(convertedSongs);
    playSongAt(0);
  };

  return (
    <div className="playlist-detail-container">
      <div className="playlist-header">
        <img
          src={songs[0]?.cover || "/default-cover.png"}
          alt="Playlist Cover"
          className="playlist-cover"
        />
        <div className="playlist-info">
          <h1>{playlistName}</h1>
          <p>{songs.length} lagu</p>

          <div className="playlist-actions">
            <button className="playlist-play-button" onClick={handlePlay}>▶ Play</button>
            <button className="playlist-options">⋮</button>
          </div>
        </div>
      </div>

      <div className="playlist-songs">
        {songs.map((song, i) => (
          <div
            key={i}
            className="playlist-song-row"
            onClick={() => {
              const convertedSongs = songs.map((s, index) => ({
                id: index,
                title: s.title,
                artist: s.artist,
                cover: s.cover,
                url: s.file_path,
              }));
              setPlaylist(convertedSongs);
              playSongAt(i);
            }}
          >
            <div className="song-index">{i + 1}</div>
            <img src={song.cover} alt={song.title} className="song-cover" />
            <div className="song-details">
              <div className="song-title">{song.title}</div>
              <div className="song-artist">{song.artist}</div>
            </div>

            <button
              className="delete-song-button"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSong(i);
              }}
            >
              <MdDelete size={20} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlaylistDetail;
