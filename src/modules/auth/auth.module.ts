import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./entities/user.entity.js";
import { RefreshToken } from "./entities/refresh-token.entity.js";
import { JwtModule } from "@nestjs/jwt";
import { AuthService } from "./auth.service.js";
import { JwtStrategy } from "./strategies/jwt.strategy.js";
import { AuthController } from "./auth.controller.js";



@Module({
    imports:[
        TypeOrmModule.forFeature([User, RefreshToken]),
        JwtModule.register({}),// secret used in service directly via process.env
    ],
    providers:[AuthService,JwtStrategy],
    controllers:[AuthController],
    exports:[AuthService]
})
export class AuthModule{}