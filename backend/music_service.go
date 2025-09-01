//music_service.go
package backend

import (
"fmt"

)

func (ps *PromosService) AddToFavorites(song Song) error {
	fmt.Println("Menambahkan ke favorit:", song)  // 🧾 log data
	_, err := ps.db.Exec("INSERT INTO favorites (title, artist, cover, file_path) VALUES (?, ?, ?, ?)",
		song.Title, song.Artist, song.CoverURL, song.FilePath)
	if err != nil {
		fmt.Println("Error DB:", err)
	}
	return err
}

func (ps *PromosService) AddToPlaylist(song Song, playlistID int) error {
	_, err := ps.db.Exec("INSERT INTO playlist_songs (playlist_id, title, artist, cover, file_path) VALUES (?, ?, ?, ?, ?)",
		playlistID, song.Title, song.Artist, song.CoverURL, song.FilePath)
	return err
}


