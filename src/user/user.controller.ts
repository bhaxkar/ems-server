import {
    Controller,
    Post,
    UseGuards,
    UploadedFile,
    UseInterceptors,
    Req,
    BadRequestException,
    Get,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard';
import { AvatarUploadInterceptor } from './interceptor/avatar-upload.interceptot';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) { }

    @UseGuards(JwtAuthGuard)
    @Post('upload-avatar')
    @UseInterceptors(AvatarUploadInterceptor)
    async uploadAvatar(
        @UploadedFile() avatar: Express.Multer.File,
        @Req() req,
    ) {
        if (!avatar) {
            throw new BadRequestException('Avatar file is required');
        }

        const userId = req.user.userId;

        return this.userService.updateProfileImage(userId, avatar);
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    getProfile(@Req() req) {
        return this.userService.getProfile(req.user.userId);
    }
}