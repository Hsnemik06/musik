// src/components/BottomPlayer.tsx
import React, { useContext, useRef, useEffect, useState } from 'react';
import '../style/bottomplayer.css';
import { SongContext } from '../context/SongContext';
import type { Song } from '../context/SongContext'; // ambil tipe langsung dari context
import {FaPlay,FaPause,FaStepBackward,FaStepForward,FaRandom,FaRedo,FaSlidersH,FaVolumeUp,FaBars,FaHeart,FaPlus} from 'react-icons/fa';
import { AddToFavorites, AddToPlaylist } from '../../wailsjs/go/backend/App';
import { GetAllPlaylists } from '../../wailsjs/go/backend/App';


const PlayIcon = FaPlay as unknown as React.FC;
const PauseIcon = FaPause as unknown as React.FC;
const BackwardIcon = FaStepBackward as unknown as React.FC;
const ForwardIcon = FaStepForward as unknown as React.FC;
const ShuffleIcon = FaRandom as unknown as React.FC;
const RepeatIcon = FaRedo as unknown as React.FC;
const VolumeIcon = FaVolumeUp as unknown as React.FC;
const MenuIcon = FaBars as unknown as React.FC;
const FavoriteIcon = FaHeart as unknown as React.FC;
const AddIcon = FaPlus as unknown as React.FC;

const BottomPlayer: React.FC = () => {
  const {
    playlist,
    currentSong,
    isPlaying,
    isShuffle,
    isRepeat,
    togglePlay,
    playNext,
    playPrev,
    playSongAt,
    toggleShuffle,
    toggleRepeat
  } = useContext(SongContext);

  const audioRef = useRef<HTMLAudioElement>(null);

  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(50);

  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const [availablePlaylists, setAvailablePlaylists] = useState<{ id: number; name: string }[]>([]);
  const [showPlaylistSelector, setShowPlaylistSelector] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  useEffect(() => {
    if (audioRef.current && currentSong?.url) {
      audioRef.current.src = currentSong.url;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentSong]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const fetchPlaylists = async () => {
  try {
    const playlists = await GetAllPlaylists();
    setAvailablePlaylists(playlists);
  } catch (err) {
    console.error("Gagal ambil playlist:", err);
  }
};

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const dur = audioRef.current.duration || 0;
    setDuration(dur);
    setProgress((current / dur) * 100 || 0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const newVal = parseFloat(e.target.value);
    const newTime = (newVal / 100) * duration;
    audioRef.current.currentTime = newTime;
    setProgress(newVal);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    if (audioRef.current) audioRef.current.volume = vol / 100;
  };

  const handleEnded = () => {
    if (isRepeat && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      playNext();
    }
  };

  // === NEW ===
const handleAddToFavorite = async (song: Song) => {
  try {
    await AddToFavorites({
      title: song.title,
      artist: song.artist,
      cover: song.cover,
      file_path: song.url, 
    });
    alert("Berhasil ditambahkan ke favorit!");
  } catch (err) {
    console.error("Gagal tambah ke favorit:", err);
  }
};

const handleAddToPlaylist = async (song: Song) => {
  setSelectedSong(song);         // Simpan lagu yang dipilih
  await fetchPlaylists();        // Ambil semua playlist
  setShowPlaylistSelector(true); // Tampilkan modal selector playlist
};
const confirmAddToPlaylist = async (playlistID: number) => {
  if (!selectedSong) return;

  try {
    await AddToPlaylist({
      title: selectedSong.title,
      artist: selectedSong.artist,
      cover: selectedSong.cover,
      file_path: selectedSong.url,
    }, playlistID);
    alert("Berhasil ditambahkan ke playlist!");
  } catch (err) {
    console.error("Gagal tambah ke playlist:", err);
  }

  setShowPlaylistSelector(false);
  setSelectedSong(null);
};

  return (
    <>
      <div className="bottom-player">
        <div className="song-info">
          <img
            src={
              currentSong?.cover ||
              'https://via.placeholder.com/52x52/eeeeee/cccccc?text=♪'
            }
            alt="cover"
            className={`cover ${!currentSong ? 'dimmed' : ''}`}
          />
          <div className="meta">
            <strong>{currentSong?.title || 'No Song Selected'}</strong>
            <span>{currentSong?.artist || ''}</span>
          </div>
        </div>

        <div className="player-controls">
          <div className="buttons">
            <button
              className={`control-btn ${isShuffle ? 'active' : ''}`}
              onClick={toggleShuffle}
              disabled={playlist.length === 0}
              title="Shuffle"
            >
              <ShuffleIcon />
            </button>
            <button
              className="control-btn"
              onClick={playPrev}
              disabled={playlist.length === 0}
              title="Previous"
            >
              <BackwardIcon />
            </button>
            <button
              className="control-btn"
              onClick={togglePlay}
              disabled={!currentSong}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              className="control-btn"
              onClick={playNext}
              disabled={playlist.length === 0}
              title="Next"
            >
              <ForwardIcon />
            </button>
            <button
              className={`control-btn ${isRepeat ? 'active' : ''}`}
              onClick={toggleRepeat}
              disabled={playlist.length === 0}
              title="Repeat"
            >
              <RepeatIcon />
            </button>
          </div>

          <div className="progress-bar">
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleSeek}
            />
          </div>
        </div>

        <div className="right-tools">
          <div className="volume-wrapper">
            <button
              className="volume-icon-btn"
              onClick={() => setShowVolume(!showVolume)}
              title="Volume"
            >
              <VolumeIcon />
            </button>
            {showVolume && (
              <div className="volume-popup">
                <input
                  className="vertical-range"
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                />
              </div>
            )}
          </div>
          <button
            className="playlist-btn"
            onClick={() => setShowPlaylist(!showPlaylist)}
            title="Playlist"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {showPlaylist && (
        <div className="playlist-bottom">
          <div className="playlist-content">
            <h3>Playlist</h3>
            <ul>
              {playlist.map((lagu, index) => (
                <li
                  key={lagu.id}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <div className="playlist-item">
                    <div className="playlist-left">
                      {hoveredIndex === index ? (
                        <button
                          className="playlist-play-btn"
                          onClick={() => playSongAt(index)}
                        >
                          <PlayIcon />
                        </button>
                      ) : (
                        <span className="playlist-number">{index + 1}</span>
                      )}
                    </div>
                    <div className="playlist-title">{lagu.title}</div>
                    <div className="playlist-right">
                      <button
                        className="playlist-fav-btn"
                        onClick={() => handleAddToFavorite(lagu)}
                        title="Add to Favorite"
                      >
                        <FavoriteIcon />
                      </button>
                      <button
                        className="playlist-add-btn"
                        onClick={() => handleAddToPlaylist(lagu)}
                        title="Add to Playlist"
                      >
                        <AddIcon />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    {showPlaylistSelector && (
  <div className="popup-overlay" onClick={() => setShowPlaylistSelector(false)}>
    <div className="popup-box" onClick={(e) => e.stopPropagation()}>
      <h3>Pilih Playlist</h3>
      <ul className="popup-playlist-list">
        {availablePlaylists.map((pl) => (
          <li key={pl.id}>
            <button className="popup-playlist-btn" onClick={() => confirmAddToPlaylist(pl.id)}>
              {pl.name}
            </button>
          </li>
        ))}
      </ul>
      <button className="popup-cancel" onClick={() => setShowPlaylistSelector(false)}>Batal</button>
    </div>
  </div>
)}

    </>
  );
};

export default BottomPlayer;
