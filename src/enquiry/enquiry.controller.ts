import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EnquiryService } from './enquiry.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { UpdateEnquiryDto } from './dto/update-enquiry.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('enquiries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnquiryController {
  constructor(private readonly enquiryService: EnquiryService) { }

  @Post()
  create(@Body() dto: CreateEnquiryDto, @Req() req: any) {
    const userId = req.user.userId;
    return this.enquiryService.createEnquiry(dto, userId);
  }

  @Get('my')
  @Roles(Role.MEMBER)
  getMyEnquiries(@Req() req: any) {
    const userId = req.user.userId;
    return this.enquiryService.getMyEnquiries(userId);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.enquiryService.getEnquiries();
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.enquiryService.getEnquiryById(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEnquiryDto) {
    return this.enquiryService.updateEnquiry(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.enquiryService.deleteEnquiry(id);
  }
}
