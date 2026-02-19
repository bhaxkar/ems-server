import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { UpdateEnquiryDto } from './dto/update-enquiry.dto';

@Injectable()
export class EnquiryService {
    constructor(private prisma: PrismaService) { }

    async createEnquiry(dto: CreateEnquiryDto, userId: number) {

        if (!userId) throw new NotFoundException('User ID is required');

        const status = await this.prisma.status.findUnique({
            where: { name: 'Open' },
        });
        if (!status) throw new NotFoundException('Default status "Open" not found');

        return this.prisma.enquiry.create({
            data: {
                title: dto.title,
                message: dto.message,
                customerName: dto.customerName,
                customerEmail: dto.customerEmail,
                customerPhone: dto.customerPhone,
                followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : null,

                user: { connect: { id: userId } },
                status: { connect: { id: status.id } },
                category: { connect: { id: dto.categoryId } },
            },
            include: { user: true, category: true, status: true },
        });
    }

    async getEnquiries() {

        const enquiries = await this.prisma.enquiry.findMany({
            include: { user: true, category: true, status: true },
            orderBy: { createdAt: 'desc' },
        });

        if (!enquiries.length) {
            throw new NotFoundException('No enquiries found');
        }

        return enquiries;

        // return this.prisma.enquiry.findMany({
        //     include: { user: true, category: true, status: true },
        //     orderBy: { createdAt: 'desc' },
        // });
    }

    async getMyEnquiries(userId: number) {
        if (!userId) {
            throw new NotFoundException('User ID is required');
        }

        return this.prisma.enquiry.findMany({
            where: {
                userId: userId,
            },
            include: {
                category: true,
                status: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }


    async getEnquiryById(id: number) {
        const enquiry = await this.prisma.enquiry.findUnique({
            where: { id },
            include: { user: true, category: true, status: true },
        });
        if (!enquiry) throw new NotFoundException('Enquiry not found');
        return enquiry;
    }

    async updateEnquiry(id: number, dto: UpdateEnquiryDto) {
        const enquiry = await this.getEnquiryById(id);

        return this.prisma.enquiry.update({
            where: { id },
            data: {
                ...dto,
                followUpDate: dto.followUpDate
                    ? new Date(dto.followUpDate)
                    : enquiry.followUpDate,
            },
            include: { user: true, category: true, status: true },
        });
    }

    async deleteEnquiry(id: number) {


        const enquiry = await this.prisma.enquiry.findUnique({
            where: { id },
        });

        if (!enquiry) {
            throw new NotFoundException(`Enquiry with ID ${id} not found`);
        }

        return await this.prisma.enquiry.delete({
            where: { id },
        });
        
        // await this.getEnquiryById(id);
        // return this.prisma.enquiry.delete({ where: { id } });
    }
}
