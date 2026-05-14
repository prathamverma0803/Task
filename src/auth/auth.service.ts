import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AppLoggerService } from '../logger/logger.service.js';

export interface AuthResult {
  accessToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class AuthService {
  private readonly BCRYPT_ROUNDS = 12;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.BCRYPT_ROUNDS);
    const user = await this.usersService.create(dto.email, passwordHash);

    this.logger.logEvent({
      level: 'info',
      message: 'User registered',
      eventType: 'USER_REGISTERED',
      context: 'AuthService',
      userId: user.id,
    });

    const accessToken = this.signToken(user.id, user.email);
    return { accessToken, userId: user.id, email: user.email };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.logEvent({
      level: 'info',
      message: 'User logged in',
      eventType: 'USER_LOGIN',
      context: 'AuthService',
      userId: user.id,
    });

    const accessToken = this.signToken(user.id, user.email);
    return { accessToken, userId: user.id, email: user.email };
  }

  private signToken(userId: string, email: string): string {
    return this.jwtService.sign(
      { sub: userId, email },
      { secret: this.configService.get<string>('JWT_SECRET') },
    );
  }
}
