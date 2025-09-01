// src/context/SongContext.tsx
import React, { createContext, useState, ReactNode, useCallback } from 'react';

export interface Song {
  id: number;
  title: string;
  artist: string;
  cover: string;
  url: string; // penting untuk audio element
}

interface SongContextProps {
  playlist: Song[];
  currentIndex: number;
  currentSong: Song | null;
  isPlaying: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  setPlaylist: (songs: Song[]) => void;
  setCurrentSong: (song: Song) => void;
  togglePlay: () => void;
  playSongAt: (index: number) => void;
  playNext: () => void;
  playPrev: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

export const SongContext = createContext<SongContextProps>({
  playlist: [],
  currentIndex: -1,
  currentSong: null,
  isPlaying: false,
  isShuffle: false,
  isRepeat: false,
  setPlaylist: () => {},
  setCurrentSong: () => {},
  togglePlay: () => {},
  playSongAt: () => {},
  playNext: () => {},
  playPrev: () => {},
  toggleShuffle: () => {},
  toggleRepeat: () => {},
});

export const SongProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [playlist, setPlaylistState] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<boolean>(false);

  const currentSong = currentIndex >= 0 ? playlist[currentIndex] : null;

  // Set playlist baru sekaligus reset ke lagu pertama
  const setPlaylist = useCallback((songs: Song[]) => {
    setPlaylistState(songs);
    if (songs.length > 0) {
      setCurrentIndex(0);
      setIsPlaying(false); // belum main otomatis
    } else {
      setCurrentIndex(-1);
      setIsPlaying(false);
    }
  }, []);

  // Atur lagu tertentu berdasarkan objek Song
  const setCurrentSong = useCallback(
    (song: Song) => {
      const idx = playlist.findIndex((s) => s.id === song.id);
      if (idx !== -1) {
        setCurrentIndex(idx);
        setIsPlaying(true);
      }
    },
    [playlist]
  );

  // Mainkan lagu di index tertentu
  const playSongAt = useCallback(
    (index: number) => {
      if (index >= 0 && index < playlist.length) {
        setCurrentIndex(index);
        setIsPlaying(true);
      }
    },
    [playlist]
  );

  // Toggle play/pause
  const togglePlay = () => setIsPlaying((prev) => !prev);

  // Mainkan lagu selanjutnya
  const playNext = useCallback(() => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => {
      if (isShuffle) {
        // Ambil index random
        return Math.floor(Math.random() * playlist.length);
      } else {
        return (prev + 1) % playlist.length;
      }
    });
    setIsPlaying(true);
  }, [playlist, isShuffle]);

  // Mainkan lagu sebelumnya
  const playPrev = useCallback(() => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => {
      const newIndex = (prev - 1 + playlist.length) % playlist.length;
      return newIndex;
    });
    setIsPlaying(true);
  }, [playlist]);

  // Toggle Shuffle
  const toggleShuffle = () => setIsShuffle((prev) => !prev);

  // Toggle Repeat
  const toggleRepeat = () => setIsRepeat((prev) => !prev);

  return (
    <SongContext.Provider
      value={{
        playlist,
        currentIndex,
        currentSong,
        isPlaying,
        isShuffle,
        isRepeat,
        setPlaylist,
        setCurrentSong,
        togglePlay,
        playSongAt,
        playNext,
        playPrev,
        toggleShuffle,
        toggleRepeat,
      }}
    >
      {children}
    </SongContext.Provider>
  );
};
