export interface IEnquiryResponse {
  id: number;
  title: string;
  message: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  isConverted: boolean;
  feedback?: string;
  enquiryDate: Date;
  followUpDate?: Date;

  userId: number;
  categoryId: number;
  statusId: number;

  createdAt: Date;
  updatedAt: Date;
}
