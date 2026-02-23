import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import * as fs from 'fs';

@Injectable()
export class UserService {
    constructor(
        private prisma: PrismaService,
        private cloudinary: CloudinaryService,
    ) { }

    async getProfile(userId: number) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                profileImage: true,
                profileImageId: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    async updateProfileImage(userId: number, file: Express.Multer.File) {
        console.log(userId);

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) throw new NotFoundException('User not found');

        if (user.profileImageId) {
            await this.cloudinary.deleteImage(user.profileImageId);
        }

        const uploadResult: any = await this.cloudinary.uploadImage(file);
        await fs.promises.unlink(file.path);

        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                profileImage: uploadResult.secure_url,
                profileImageId: uploadResult.public_id,
            },
        });

        return {
            message: 'Profile image updated successfully',
            imageUrl: updatedUser.profileImage,
        };
    }
}