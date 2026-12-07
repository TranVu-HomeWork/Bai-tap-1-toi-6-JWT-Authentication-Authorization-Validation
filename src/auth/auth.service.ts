import {
  ConflictException,
  Injectable,
  OnModuleDestroy,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { User } from './user.entity.js';

@Injectable()
export class AuthService implements OnModuleDestroy {
  private readonly db = new DatabaseSync('auth.sqlite');

  constructor(private readonly jwtService: JwtService) {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        department_id INTEGER NOT NULL,
        avatar_url TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS refresh_tokens (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      );
    `);
  }

  onModuleDestroy() {
    this.db.close();
  }

  async register(email: string, password: string) {
    const existingUser = this.db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email);

    if (existingUser) {
      throw new ConflictException('Email đã được đăng ký');
    }

    const passwordHash = await argon2.hash(password);

    this.db
      .prepare(`
        INSERT INTO users
          (email, password_hash, role, department_id, avatar_url)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(
        email,
        passwordHash,
        'user',
        10,
        'https://example.com/avatar.png',
      );

      const savedUser = this.db
        .prepare('SELECT * FROM users WHERE email = ?')
        .get(email) as unknown as User;

      return new User(savedUser);
  }

  async login(email: string, password: string) {
    const user = this.db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as unknown as User | undefined;

    if (!user || !(await argon2.verify(user.password_hash, password))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const refreshToken = this.createRefreshToken();
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

    this.db
      .prepare(`
        INSERT INTO refresh_tokens (token_hash, user_id, expires_at)
        VALUES (?, ?, ?)
      `)
      .run(this.hashToken(refreshToken), user.id, expiresAt);

    console.log('Đăng nhập thành công:', user.email);

    return {
      access_token: this.createAccessToken(user),
      refresh_token: refreshToken,
    };
  }

  refresh(refreshToken: string) {
    const oldHash = this.hashToken(refreshToken);

    const row = this.db
      .prepare(`
        SELECT users.*
        FROM refresh_tokens
        JOIN users ON users.id = refresh_tokens.user_id
        WHERE refresh_tokens.token_hash = ?
          AND refresh_tokens.expires_at > ?
      `)
      .get(oldHash, Date.now()) as unknown as User | undefined;

    if (!row) {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn');
    }

    const newRefreshToken = this.createRefreshToken();
    const newHash = this.hashToken(newRefreshToken);
    const newExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;

    // Chỉ một request có thể đổi refresh token cũ thành công.
    const result = this.db
      .prepare(`
        UPDATE refresh_tokens
        SET token_hash = ?, expires_at = ?
        WHERE token_hash = ? AND expires_at > ?
      `)
      .run(newHash, newExpiry, oldHash, Date.now());

    if (result.changes !== 1) {
      throw new UnauthorizedException('Refresh token đã được sử dụng');
    }

    return {
      access_token: this.createAccessToken(row),
      refresh_token: newRefreshToken,
    };
  }

  private createAccessToken(user: User) {
    return this.jwtService.sign({
      sub: user.id,
      role: user.role,
      departmentId: user.department_id,
      avatarUrl: user.avatar_url,
    });
  }

  private createRefreshToken() {
    return randomBytes(32).toString('hex');
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}