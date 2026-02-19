import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Backend of Enquiry Managment System - [EMS]';
  }
}
