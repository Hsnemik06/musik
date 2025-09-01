import React, { useEffect, useState, useContext } from 'react';
import { GetFavoriteSongs, DeleteFromFavorites } from '../wailsjs/go/backend/App';
import { FaPlay, FaEllipsisV } from 'react-icons/fa';
import { MdDelete } from 'react-icons/md';
import { SongContext } from '../src/context/SongContext';
import '@style/favoritepage.css';

interface Song {
  title: string;
  artist: string;
  cover: string;
  file_path: string;
}

const FavoritePage: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [dropdownOpenIndex, setDropdownOpenIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const { setPlaylist, playSongAt } = useContext(SongContext);

  useEffect(() => {
    GetFavoriteSongs()
      .then((data) => setSongs(data))
      .catch((err) => console.error(err));
  }, []);

  const handlePlay = (index: number) => {
    setPlaylist(
      songs.map((song, i) => ({
        id: i,
        title: song.title,
        artist: song.artist,
        cover: song.cover,
        url: song.file_path,
      }))
    );
    playSongAt(index);
  };

  const toggleDropdown = (index: number) => {
    setDropdownOpenIndex(prev => (prev === index ? null : index));
  };

  const handleDelete = async (index: number) => {
  const song = songs[index];

  const confirmed = window.confirm(`Apakah kamu yakin ingin menghapus "${song.title}" dari favorit?`);
  if (!confirmed) return;

  try {
    await DeleteFromFavorites(song.title, song.artist, song.file_path);
    const newSongs = [...songs];
    newSongs.splice(index, 1);
    setSongs(newSongs);
    setDropdownOpenIndex(null);
    showTemporaryToast('Lagu dihapus dari favorit!');
  } catch (err) {
    console.error("Gagal menghapus lagu dari database:", err);
  }
};
  const showTemporaryToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <div className="favorite-page">
      <h2>❤️ Lagu Favorit</h2>

      {showToast && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}

      <div className="song-card-container">
        {songs.map((song, index) => (
          <div className="song-card" key={index}>
            <div className="playlist-cover">
              <img src={song.cover} alt={song.title} />
            </div>
            <div className="song-info">
              <strong>{song.title}</strong>
              <p>{song.artist}</p>
              <div className="card-actions">
                <button className="play-btn" onClick={() => handlePlay(index)}>
                  <FaPlay size={16} />
                </button>
                <div className="menu-wrapper">
                  <button className="menu-btn" onClick={() => toggleDropdown(index)}>
                    <FaEllipsisV size={16} />
                  </button>
                  {dropdownOpenIndex === index && (
                    <div className="dropdown-menu">
                      <button onClick={() => handleDelete(index)}>
                        <MdDelete size={16} /> Hapus
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FavoritePage;
