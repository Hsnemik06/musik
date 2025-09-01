//albums_service.go
package backend

type Song struct {
    Title    string `json:"title"`
    Artist   string `json:"artist"`
    CoverURL string `json:"cover"`
    FilePath string `json:"file_path"`
}

type AlbumWithSongs struct {
    Name  string `json:"name"`
    Songs []Song `json:"songs"`
}


func (a *App) GetAlbums() ([]AlbumWithSongs, error) {
    rows, err := a.promosService.db.Query("SELECT id, name FROM albums")
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var albums []AlbumWithSongs
    for rows.Next() {
        var albumID int
        var name string
        if err := rows.Scan(&albumID, &name); err != nil {
            return nil, err
        }

        songsRows, err := a.promosService.db.Query(
            "SELECT title, artist, cover_url, file_path FROM songs WHERE album_id = ?", albumID)
        if err != nil {
            return nil, err
        }

        var songs []Song
        for songsRows.Next() {
            var s Song
            if err := songsRows.Scan(&s.Title, &s.Artist, &s.CoverURL, &s.FilePath); err != nil {
                songsRows.Close()
                return nil, err
            }
            songs = append(songs, s)
        }
        songsRows.Close()

        albums = append(albums, AlbumWithSongs{
            Name:  name,
            Songs: songs,
        })
    }

    return albums, nil
}
