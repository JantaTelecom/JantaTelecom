export type PanServiceType =
  | "NEW_PAN"
  | "PAN_CORRECTION"
  | "PAN_REPRINT"
  | "MINOR_PAN"
  | "COMPANY_PAN";

export type ApplicantCategory = "INDIVIDUAL" | "MINOR" | "COMPANY_TRUST";

export type OrderStatus =
  | "PAID_PENDING_VERIFICATION"
  | "UNDER_VERIFICATION"
  | "SUBMITTED_TO_PROVIDER"
  | "SLIP_READY"
  | "REJECTED_ACTION_REQUIRED";

export type ProviderName = "PROTEAN_NSDL" | "UTIITSL";

export type CorrectionField =
  | "NAME"
  | "FATHER_NAME"
  | "DOB"
  | "GENDER"
  | "PHOTO_SIGNATURE"
  | "ADDRESS"
  | "CONTACT";

export type DocumentKind = "aadhaar" | "photo" | "signature" | "existingPan";

export interface CorrectionDetails {
  requestedFields: CorrectionField[];
  correctedName?: string;
  correctedFatherName?: string;
  correctedDob?: string;
  correctedGender?: string;
  correctionReason?: string;
}

export interface PanOrder {
  id: number;
  orderId: string;
  customerId: number;
  serviceType: PanServiceType;
  applicantCategory: ApplicantCategory;
  fullName: string;
  nameOnPan: string;
  fatherName: string;
  motherName: string | null;
  dob: string;
  gender: "MALE" | "FEMALE" | "TRANSGENDER";
  aadhaarNumber: string;
  mobile: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  existingPanNumber: string | null;
  correctionDetails: CorrectionDetails | null;
  feeAmount: number;
  paymentStatus: "PAID" | "PENDING" | "FAILED";
  paymentMethod: string;
  paymentTxnId: string;
  status: OrderStatus;
  providerName: ProviderName | null;
  providerRefNumber: string | null;
  acknowledgementNumber: string | null;
  adminNotes: string | null;
  aadhaarDocPath: string;
  aadhaarDocName: string;
  photoDocPath: string;
  photoDocName: string;
  signatureDocPath: string;
  signatureDocName: string;
  existingPanDocPath: string | null;
  existingPanDocName: string | null;
  slipPdfPath: string | null;
  slipPdfName: string | null;
  slipUploadedAt: string | null;
  branchId: string | null;
  assignedStaffId: number | null;
  refundStatus: "NONE" | "REQUESTED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
}

export interface CustomerUser {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  createdAt: string;
}

export interface OrderEvent {
  id: number;
  orderId: string;
  status: string;
  title: string;
  description: string;
  actor: string;
  createdAt: string;
}

export interface WhatsAppLog {
  id: number;
  orderId: string;
  recipientMobile: string;
  messageText: string;
  status: "SENT_VIA_API" | "LOGGED_LOCAL_MODE" | "FAILED";
  providerResponse: string | null;
  waLink: string;
  createdAt: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
}

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: "OWNER" | "STAFF";
  branchId: string;
  isActive: boolean;
  createdAt: string;
}

export interface ServiceCatalogEntry {
  id: number;
  moduleSlug: string;
  moduleTitle: string;
  category: string;
  subServiceKey: string;
  subServiceName: string;
  price: number;
  timeline: string;
  description: string;
  isActive: boolean;
}

export type ServiceOrderStatus =
  | "PAID_PENDING_VERIFICATION"
  | "UNDER_VERIFICATION"
  | "PROCESSING"
  | "SUBMITTED"
  | "COMPLETED"
  | "REJECTED";

export interface ServiceOrderAttachment {
  key: string;
  label: string;
  path: string;
  originalName: string;
  fileId?: string;
  remoteUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
}

export interface ServiceOrder {
  id: number;
  orderId: string;
  customerId: number;
  moduleSlug: string;
  moduleTitle: string;
  subServiceKey: string;
  subServiceName: string;
  branchId: string;
  assignedStaffId: number | null;
  applicantName: string;
  mobile: string;
  email: string;
  formData: Record<string, string>;
  attachments: ServiceOrderAttachment[];
  feeAmount: number;
  paymentStatus: "PAID" | "PENDING" | "FAILED";
  paymentMethod: string;
  paymentTxnId: string;
  status: ServiceOrderStatus;
  referenceNumber: string | null;
  certificateNumber: string | null;
  qrVerificationCode: string | null;
  adminNotes: string | null;
  finalPdfPath: string | null;
  finalPdfName: string | null;
  finalUploadedAt: string | null;
  refundStatus: "NONE" | "REQUESTED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicket {
  id: number;
  orderId: string | null;
  customerId: number;
  customerName: string;
  customerMobile: string;
  category: "COMPLAINT" | "REFUND" | "QUERY";
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  adminReply: string | null;
  createdAt: string;
  updatedAt: string;
}
