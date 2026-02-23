import { BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import { join } from 'path';

// export const AvatarUploadInterceptor = FileInterceptor('avatar', {
//   storage: diskStorage({
//     destination: './uploads/avatars',
//     filename: (req, file, cb) => {
//       const uniqueName =
//         `${Date.now()}-${Math.round(Math.random() * 1e9)}` +
//         extname(file.originalname);
//       cb(null, uniqueName);
//     },
//   }),
//   limits: {
//     fileSize: 5 * 1024 * 1024, // 5MB
//   },
//   fileFilter: (req, file, cb) => {
//     if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
//       return cb(
//         new BadRequestException('Only JPG, JPEG, PNG, WEBP allowed'),
//         false,
//       );
//     }
//     cb(null, true);
//   },
// });

const uploadPath = join(process.cwd(), 'uploads/avatars');

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

export const AvatarUploadInterceptor = FileInterceptor('avatar', {
  storage: diskStorage({
    destination: uploadPath,
    filename: (req, file, cb) => {
      const uniqueName =
        `${Date.now()}-${Math.round(Math.random() * 1e9)}` +
        extname(file.originalname);

      cb(null, uniqueName);
    },
  }),

  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
      return cb(
        new BadRequestException('Only JPG, JPEG, PNG, WEBP allowed'),
        false,
      );
    }
    cb(null, true);
  },
});