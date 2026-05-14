import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AppLoggerService } from '../logger/logger.service.js';
export interface AuthResult {
    accessToken: string;
    userId: string;
    email: string;
}
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly configService;
    private readonly logger;
    private readonly BCRYPT_ROUNDS;
    constructor(usersService: UsersService, jwtService: JwtService, configService: ConfigService, logger: AppLoggerService);
    register(dto: RegisterDto): Promise<AuthResult>;
    login(dto: LoginDto): Promise<AuthResult>;
    private signToken;
}
