// src/components/SongChart.tsx
import React, { useEffect, useState, useContext } from 'react';
import '../style/songchart.css';
import { GetAlbums } from '../../wailsjs/go/backend/App';
import { SongContext } from '../context/SongContext';

interface SongFromBackend {
  title: string;
  artist: string;
  cover: string;
  file_path: string;
}

interface Album {
  name: string;
  songs: SongFromBackend[];
}

export default function SongChart() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [showMore, setShowMore] = useState<{ [key: number]: boolean }>({});
  const { setPlaylist, playSongAt } = useContext(SongContext);

  useEffect(() => {
    GetAlbums().then((data) => setAlbums(data));
  }, []);

  const handlePlayAlbum = (songs: SongFromBackend[], index: number) => {
    const converted = songs.map((song, i) => ({
      id: index * 100 + i,
      title: song.title,
      artist: song.artist,
      cover: song.cover,
      url: song.file_path,
    }));

    setPlaylist(converted);
    playSongAt(index);
  };

  const toggleShowMore = (albumIndex: number) => {
    setShowMore(prev => ({
      ...prev,
      [albumIndex]: !prev[albumIndex],
    }));
  };

  return (
    <div className="song-chart">
      {albums.map((album, idx) => {
        const songsToShow = showMore[idx] ? album.songs : album.songs.slice(0, 3);

        return (
          <div key={idx} className="album-card">
            <h3 className="album-title">📀 {album.name}</h3>
            <div className="album-songs">
              {songsToShow.map((song, index) => (
                <div key={index} className="song-item">
                  <div className="song-cover-wrapper">
                    <img src={song.cover} alt={song.title} className="song-cover" />
                    <button
                      className="play-button"
                      onClick={() => handlePlayAlbum(album.songs, index)}
                    >
                      ▶️
                    </button>
                  </div>
                  <div className="song-info">
                    <strong
                      onClick={() => handlePlayAlbum(album.songs, index)}
                      style={{ cursor: 'pointer' }}
                    >
                      {song.title}
                    </strong>
                    <span>{song.artist}</span>
                  </div>
                </div>
              ))}
            </div>
            {album.songs.length > 3 && (
              <div className="see-more">
                <button onClick={() => toggleShowMore(idx)}>
                  {showMore[idx] ? '▲ See Less' : '▼ See More'}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
