//almbum.go
package backend

type Album struct {
    ID          int    `json:"id"`
    Title       string `json:"title"`
    Cover       string `json:"cover"`
    Description string `json:"description"`
}

func (a *App) GetPromos() ([]Album, error) {
    rows, err := a.promosService.db.Query("SELECT id, title, cover, description FROM promos")
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var albums []Album
    for rows.Next() {
        var alb Album
        if err := rows.Scan(&alb.ID, &alb.Title, &alb.Cover, &alb.Description); err != nil {
            return nil, err
        }
        albums = append(albums, alb)
    }

    return albums, nil
}
