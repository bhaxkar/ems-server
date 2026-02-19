import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { EnquiryModule } from './enquiry/enquiry.module';
import { CategoryModule } from './category/category.module';
import { StatusModule } from './status/status.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    AuthModule, EnquiryModule, CategoryModule, StatusModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
