//auth_service.go
package backend

import (
    "database/sql"
    "errors"
	"fmt"
    "math/rand"
    "time"

    "golang.org/x/crypto/bcrypt"
)

type User struct {
    ID       int    `json:"id"`
    Email    string `json:"email"`
    Username string `json:"username"`
    UserCode  string `json:"user_code"` 
    Password string `json:"-"`
}

    func (s *PromosService) Register(username, email, password string) error {
    fmt.Println("Register called in backend:", email)

    var exists int
    err := s.db.QueryRow("SELECT COUNT(*) FROM users WHERE email = ?", email).Scan(&exists)
    if err != nil {
        fmt.Println("Query error:", err)
        return err
    }

    if exists > 0 {
        fmt.Println("Email already used")
        return errors.New("email sudah digunakan")
    }

    // Generate hashed password
    hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
    if err != nil {
        fmt.Println("Hashing error:", err)
        return err
    }

    // Generate unique user_code
    var userCode string
    for {
        userCode = generateUserCode()

        var exists int
        err := s.db.QueryRow("SELECT COUNT(*) FROM users WHERE user_code = ?", userCode).Scan(&exists)
        if err != nil {
            return err
        }
        if exists == 0 {
            break
        }
    }

    // Insert new user with user_code
    _, err = s.db.Exec("INSERT INTO users (username, email, password, user_code) VALUES (?, ?, ?, ?)",
        username, email, hashedPassword, userCode)
    if err != nil {
        fmt.Println("DB insert error:", err)
        return err
    }

    fmt.Println("Register success with code:", userCode)
    return nil
}

func generateUserCode() string {
    rand.Seed(time.Now().UnixNano())
    return fmt.Sprintf("%08d", rand.Intn(100000000))
}

func createUser(db *sql.DB, email, password string) error {
    var userCode string

    for {
        userCode = generateUserCode()

        // Cek apakah userCode sudah dipakai
        var exists int
        err := db.QueryRow("SELECT COUNT(*) FROM users WHERE user_code = ?", userCode).Scan(&exists)
        if err != nil {
            return err
        }

        if exists == 0 {
            break
        }
    }

    _, err := db.Exec("INSERT INTO users (email, password, user_code) VALUES (?, ?, ?)", email, password, userCode)
    return err
}

func (s *PromosService) Login(email, password string) (*User, error) {
    var user User
    err := s.db.QueryRow("SELECT id, email, username, password, user_code FROM users WHERE email = ?", email).
        Scan(&user.ID, &user.Email, &user.Username, &user.Password, &user.UserCode)
    if err == sql.ErrNoRows {
        return nil, errors.New("user tidak ditemukan")
    }
    if err != nil {
        return nil, err
    }

    err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
    if err != nil {
        return nil, errors.New("password salah")
    }

    user.Password = "" // Jangan kirim password ke frontend
    return &user, nil
}

// Lupa password (simulasi token)
func (s *PromosService) ForgotPassword(email string) (string, error) {
    var exists int
    err := s.db.QueryRow("SELECT COUNT(*) FROM users WHERE email = ?", email).Scan(&exists)
    if err != nil {
        return "", err
    }
    if exists == 0 {
        return "", errors.New("email tidak ditemukan")
    }

    return "Silakan lanjut ke halaman reset password", nil
}

func (s *PromosService) ResetPassword(email, _, newPassword string) error {
    hashedPassword, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
    if err != nil {
        return err
    }

    _, err = s.db.Exec("UPDATE users SET password = ? WHERE email = ?", hashedPassword, email)
    if err != nil {
        return err
    }

    return nil
}

