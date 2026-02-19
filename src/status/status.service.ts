import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class StatusService {
    constructor(private readonly prisma: PrismaService) { }

    async create(createStatusDto: CreateStatusDto) {
        const existing = await this.prisma.status.findUnique({
            where: { name: createStatusDto.name },
        });

        if (existing) {
            throw new BadRequestException('Status name already exists');
        }

        return this.prisma.status.create({
            data: createStatusDto,
        });
    }

    async findAll() {

        const statuses = await this.prisma.status.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' },
        });

        if (!statuses.length) {
            throw new NotFoundException('No active statuses found');
        }

        return statuses;

        // return this.prisma.status.findMany({
        //     where: { isActive: true },
        //     orderBy: { createdAt: 'desc' },
        // });
    }

    async update(id: number, updateStatusDto: UpdateStatusDto) {
        const status = await this.prisma.status.findUnique({
            where: { id },
        });

        if (!status) {
            throw new NotFoundException('Status not found');
        }

        return this.prisma.status.update({
            where: { id },
            data: updateStatusDto,
        });
    }

    async remove(id: number) {

        const status = await this.prisma.status.findUnique({
            where: { id },
        });

        if (!status) {
            throw new NotFoundException(`Status with ID ${id} not found`);
        }

        return await this.prisma.status.delete({
            where: { id },
        });

        // return this.prisma.status.delete({
        //     where: { id },
        // });
    }
}
