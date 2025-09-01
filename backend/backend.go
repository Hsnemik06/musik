//backend.go
package backend

import (
    "context"
    "database/sql"
    "fmt"

    _ "github.com/go-sql-driver/mysql"
)

func NewPromosService() *PromosService {
    dsn := "root:@tcp(127.0.0.1:3306)/music_app"
    db, err := sql.Open("mysql", dsn)
    if err != nil {
        panic(err)
    }
    return &PromosService{db: db}
}

type App struct {
    ctx           context.Context
    promosService *PromosService
}

type Playlist struct {
    ID   int    `json:"id"`
    Name string `json:"name"`
    Cover  string `json:"cover"`

}

func NewApp() *App {
    return &App{
        promosService: NewPromosService(),
    }
}

func (a *App) Startup(ctx context.Context) {
    a.ctx = ctx
    err := a.EnsureDefaultPlaylist(ctx)
    if err != nil {
        fmt.Println("Error ensuring default playlist:", err)
    }
}
func (a *App) ResetPassword(email, token, newPassword string) error {
	return a.promosService.ResetPassword(email, token, newPassword)
}
// Service Promos
type PromosService struct {
    db *sql.DB
}

func (a *App) AddToFavorites(song Song) error {
    return a.promosService.AddToFavorites(song)
}

func (a *App) AddToPlaylist(song Song, playlistID int) error {
    return a.promosService.AddToPlaylist(song, playlistID)
}

func (a *App) EnsureDefaultPlaylist(ctx context.Context) error {
    var count int
    err := a.promosService.db.QueryRow("SELECT COUNT(*) FROM playlists WHERE name = 'Default Playlist'").Scan(&count)
    if err != nil {
        return fmt.Errorf("error checking default playlist: %v", err)
    }

    if count == 0 {
        _, err := a.promosService.db.Exec("INSERT INTO playlists (name) VALUES ('Default Playlist')")
        if err != nil {
            return fmt.Errorf("error creating default playlist: %v", err)
        }
        fmt.Println("Default playlist created.")
    } else {
        fmt.Println("Default playlist already exists.")
    }

    return nil
}

func (a *App) GetDefaultPlaylistID() (int, error) {
    var id int
    err := a.promosService.db.QueryRow("SELECT id FROM playlists WHERE name = 'Default Playlist' LIMIT 1").Scan(&id)
    if err != nil {
        return 0, err
    }
    return id, nil
}

func (a *App) GetFavoriteSongs() ([]Song, error) {
    rows, err := a.promosService.db.Query("SELECT title, artist, cover AS cover_url, file_path FROM favorites")
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var songs []Song
    for rows.Next() {
        var song Song
        if err := rows.Scan(&song.Title, &song.Artist, &song.CoverURL, &song.FilePath); err != nil {
            return nil, err
        }
        songs = append(songs, song)
    }
    return songs, nil
}

func (a *App) GetSongsFromDefaultPlaylist() ([]Song, error) {
    var playlistID int
    err := a.promosService.db.QueryRow("SELECT id FROM playlists WHERE name = 'Default Playlist' LIMIT 1").Scan(&playlistID)
    if err != nil {
        return nil, err
    }

    rows, err := a.promosService.db.Query(`
        SELECT title, artist, cover AS cover_url, file_path 
        FROM playlist_songs 
        WHERE playlist_id = ?`, playlistID)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var songs []Song
    for rows.Next() {
        var song Song
        if err := rows.Scan(&song.Title, &song.Artist, &song.CoverURL, &song.FilePath); err != nil {
            return nil, err
        }
        songs = append(songs, song)
    }
    return songs, nil
}

func (a *App) DeleteSongFromPlaylist(playlistID int, title, artist, filePath string) error {
    _, err := a.promosService.db.Exec(`
        DELETE FROM playlist_songs 
        WHERE playlist_id = ? AND title = ? AND artist = ? AND file_path = ?
        LIMIT 1`, playlistID, title, artist, filePath)
    return err
}

// ✅ Perbaikan: Tambahkan isi fungsi agar tidak error
func (a *App) GetAllPlaylists() ([]Playlist, error) {
    query := `
        SELECT 
            p.id, 
            p.name,
            (
                SELECT ps.cover 
                FROM playlist_songs ps 
                WHERE ps.playlist_id = p.id 
                ORDER BY ps.id ASC 
                LIMIT 1
            ) AS cover
        FROM playlists p`

    rows, err := a.promosService.db.Query(query)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var playlists []Playlist
    for rows.Next() {
        var p Playlist
        if err := rows.Scan(&p.ID, &p.Name, &p.Cover); err != nil {
            return nil, err
        }
        playlists = append(playlists, p)
    }

    return playlists, nil
}

func (a *App) CreatePlaylist(name string) error {
    _, err := a.promosService.db.Exec("INSERT INTO playlists (name) VALUES (?)", name)
    return err
}

func (a *App) GetSongsFromPlaylist(playlistID int) ([]Song, error) {
	rows, err := a.promosService.db.Query("SELECT title, artist, cover, file_path FROM playlist_songs WHERE playlist_id = ?", playlistID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var songs []Song
	for rows.Next() {
		var s Song
		if err := rows.Scan(&s.Title, &s.Artist, &s.CoverURL, &s.FilePath); err != nil {
			return nil, err
		}
		songs = append(songs, s)
	}
	return songs, nil
}

func (a *App) DeleteFromFavorites(title, artist, filePath string) error {
    _, err := a.promosService.db.Exec(`
        DELETE FROM favorites 
        WHERE title = ? AND artist = ? AND file_path = ?
        LIMIT 1`, title, artist, filePath)
    return err
}
func (a *App) Register(username, email, password string) error {
    return a.promosService.Register(username, email, password)
}

func (a *App) Login(email, password string) (*User, error) {
    return a.promosService.Login(email, password)
}

func (a *App) ForgotPassword(email string) (string, error) {
    return a.promosService.ForgotPassword(email)
}


