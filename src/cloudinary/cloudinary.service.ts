import { Injectable } from '@nestjs/common';
import cloudinary from './cloudinary.config';

@Injectable()
export class CloudinaryService {
    async uploadImage(file: Express.Multer.File) {
        return cloudinary.uploader.upload(file.path, {
            folder: 'profile_pictures',
        });
    }

    async deleteImage(publicId: string) {
        return cloudinary.uploader.destroy(publicId);
    }
}
