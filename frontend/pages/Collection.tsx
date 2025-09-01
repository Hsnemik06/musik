// pages/Collection.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GetAllPlaylists, CreatePlaylist, GetFavoriteSongs } from '../wailsjs/go/backend/App';
import { backend } from '../wailsjs/go/models'; // ✅ ini yang benar

import '@style/collection.css';

const CollectionPage: React.FC = () => {
  const [playlists, setPlaylists] = useState<backend.Playlist[]>([]); // ✅ pakai tipe backend
  const [favoriteCover, setFavoriteCover] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlaylists();
    fetchFavoriteCover();
  }, []);

  const fetchPlaylists = () => {
    GetAllPlaylists()
      .then(setPlaylists)
      .catch((err) => console.error('Error loading playlists:', err));
  };

  const fetchFavoriteCover = () => {
    GetFavoriteSongs()
      .then((songs) => {
        if (songs.length > 0) {
          setFavoriteCover(songs[0].cover);
        }
      })
      .catch((err) => console.error('Error loading favorite songs:', err));
  };

  const createNewPlaylist = () => {
    const name = prompt('Nama playlist baru?');
    if (name && name.trim()) {
      CreatePlaylist(name.trim())
        .then(fetchPlaylists)
        .catch((err) => console.error('Gagal membuat playlist:', err));
    }
  };

  const openFavorites = () => {
    navigate('/favorite');
  };

  return (
    <div className="collection-page">
      <div className="header-section">
        <h2>Playlist</h2>
        <button className="transparent-add-button" onClick={createNewPlaylist}>➕</button>
      </div>

      <div className="playlist-grid">
        {playlists.map((p) => (
          <div key={p.id} className="playlist-card" onClick={() => navigate(`/playlist/${p.id}`)}>
            <div className="playlist-cover">
              <img src={p.cover ? p.cover : "/image/default_cover.jpg"} alt="cover" />
            </div>
            <div className="playlist-name">{p.name}</div>
            {p.name === "Default playlist" && (
              <div className="default-playlist-label">Default playlist</div>
            )}
          </div>
        ))}
      </div>

      <div className="header-section">
        <h2>Favorit</h2>
      </div>

      <div className="favorites-section">
        <div className="playlist-card favorite-card" onClick={openFavorites}>
          <div className="playlist-cover">
            <img src={favoriteCover || "/image/default_cover.jpg"} alt="Favorite cover" />
          </div>
          <div className="favorite-text">❤️ Favorit</div>
        </div>
      </div>
    </div>
  );
};

export default CollectionPage;
