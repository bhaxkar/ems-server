import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
    constructor(private readonly prisma: PrismaService) { }

    async getAll() {
        // return this.prisma.category.findMany({
        //     orderBy: { createdAt: 'desc' },
        // });

        const categories = await this.prisma.category.findMany({
            orderBy: { createdAt: 'desc' },
        });

        if (!categories || categories.length === 0) {
            throw new NotFoundException('No categories found');
        }

        return categories;
    }

    async create(data: CreateCategoryDto) {
        const existing = await this.prisma.category.findUnique({
            where: { name: data.name },
        });

        if (existing) {
            throw new ConflictException('Category already exists');
        }

        return this.prisma.category.create({
            data,
        });
    }

    async update(id: number, data: UpdateCategoryDto) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });

        if (!category) {
            throw new NotFoundException('Category not found');
        }

        return this.prisma.category.update({
            where: { id },
            data,
        });
    }

    async delete(id: number) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });

        if (!category) {
            throw new NotFoundException('Category not found');
        }

        return this.prisma.category.delete({
            where: { id },
        });
    }
}
