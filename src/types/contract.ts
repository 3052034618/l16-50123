import type { User } from './user';

export type ContractStatus =
  | 'draft'
  | 'pending'
  | 'reviewing'
  | 'revising'
  | 'approved'
  | 'signing'
  | 'completed'
  | 'archived';

export type ContractUrgency = 'normal' | 'urgent' | 'critical';

export type ContractType =
  | '服务合同'
  | '买卖合同'
  | '租赁合同'
  | '劳动合同'
  | '采购合同'
  | '合作协议'
  | '其他';

export interface ContractVersion {
  id: string;
  version: string;
  contractId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileContent: string;
  changeLog: string;
  uploaderId: string;
  uploader?: User;
  createdAt: string;
}

export interface FinalOpinion {
  content: string;
  lawyerId: string;
  lawyer?: User;
  createdAt: string;
}

export interface Contract {
  id: string;
  title: string;
  type: ContractType;
  status: ContractStatus;
  urgency: ContractUrgency;
  department: string;
  project: string;
  amount: number;
  background: string;
  expectedSignDate: string;
  currentLawyerId: string;
  currentLawyer?: User;
  submitterId: string;
  submitter?: User;
  finalOpinion?: FinalOpinion;
  versions: ContractVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateContractData {
  title: string;
  type: ContractType;
  urgency: ContractUrgency;
  department: string;
  project: string;
  amount: number;
  background: string;
  expectedSignDate: string;
  file: File;
}

export interface ContractFilter {
  status?: ContractStatus;
  department?: string;
  startDate?: string;
  endDate?: string;
  type?: ContractType;
  search?: string;
}

export interface Signature {
  id: string;
  contractId: string;
  signerId: string;
  signerName: string;
  signatureData: string;
  signedAt: string;
  position: { x: number; y: number; page: number };
}
