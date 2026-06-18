import type { Contract, ContractVersion } from '../types/contract';
import { findUserById } from './users';
import { generateMockPdfContent } from './samplePdf';

const now = new Date();
const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
const inFiveDays = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

const createVersion = (
  id: string,
  contractId: string,
  version: string,
  fileName: string,
  uploaderId: string,
  createdAt: Date,
  changeLog: string = ''
): ContractVersion => ({
  id,
  version,
  contractId,
  fileName,
  fileType: 'application/pdf',
  fileSize: 102400 + Math.floor(Math.random() * 500000),
  fileContent: generateMockPdfContent(contractId),
  changeLog,
  uploaderId,
  uploader: findUserById(uploaderId),
  createdAt: createdAt.toISOString()
});

export const mockContracts: Contract[] = [
  {
    id: 'contract-1',
    title: '2024年度市场推广服务合同',
    type: '服务合同',
    status: 'reviewing',
    urgency: 'urgent',
    department: '市场部',
    project: 'Q1品牌推广',
    amount: 500000,
    background:
      '为配合Q1新品上市，需与广告公司签订推广服务合同，包含线上线下广告投放、KOL合作等内容。',
    expectedSignDate: inThreeDays.toISOString().split('T')[0],
    currentLawyerId: 'user-2',
    currentLawyer: findUserById('user-2'),
    submitterId: 'user-1',
    submitter: findUserById('user-1'),
    versions: [
      createVersion(
        'version-1-1',
        'contract-1',
        'v1.0',
        '市场推广服务合同_v1.pdf',
        'user-1',
        twoWeeksAgo,
        '初始版本'
      ),
      createVersion(
        'version-1-2',
        'contract-1',
        'v1.1',
        '市场推广服务合同_v1.1.pdf',
        'user-1',
        threeDaysAgo,
        '根据法务意见修改了付款条款和违约条款'
      )
    ],
    createdAt: twoWeeksAgo.toISOString(),
    updatedAt: oneDayAgo.toISOString()
  },
  {
    id: 'contract-2',
    title: '办公设备采购框架协议',
    type: '采购合同',
    status: 'pending',
    urgency: 'normal',
    department: '采购部',
    project: '年度办公采购',
    amount: 1200000,
    background: '2024年度办公设备采购框架协议，包含电脑、打印机、办公家具等。',
    expectedSignDate: nextWeek.toISOString().split('T')[0],
    currentLawyerId: 'user-3',
    currentLawyer: findUserById('user-3'),
    submitterId: 'user-5',
    submitter: findUserById('user-5'),
    versions: [
      createVersion(
        'version-2-1',
        'contract-2',
        'v1.0',
        '办公设备采购框架协议.pdf',
        'user-5',
        oneWeekAgo,
        '初始版本'
      )
    ],
    createdAt: oneWeekAgo.toISOString(),
    updatedAt: oneWeekAgo.toISOString()
  },
  {
    id: 'contract-3',
    title: '软件开发服务合同',
    type: '服务合同',
    status: 'revising',
    urgency: 'critical',
    department: '技术部',
    project: 'ERP系统升级',
    amount: 2800000,
    background: 'ERP系统升级项目软件开发服务，工期6个月，分里程碑付款。',
    expectedSignDate: inFiveDays.toISOString().split('T')[0],
    currentLawyerId: 'user-2',
    currentLawyer: findUserById('user-2'),
    submitterId: 'user-1',
    submitter: findUserById('user-1'),
    versions: [
      createVersion(
        'version-3-1',
        'contract-3',
        'v1.0',
        '软件开发服务合同_v1.pdf',
        'user-1',
        twoWeeksAgo,
        '初始版本'
      ),
      createVersion(
        'version-3-2',
        'contract-3',
        'v1.1',
        '软件开发服务合同_v1.1.pdf',
        'user-1',
        oneWeekAgo,
        '修改知识产权条款'
      )
    ],
    createdAt: twoWeeksAgo.toISOString(),
    updatedAt: twoDaysAgo.toISOString()
  },
  {
    id: 'contract-4',
    title: '办公室租赁合同续签',
    type: '租赁合同',
    status: 'signing',
    urgency: 'normal',
    department: '行政部',
    project: '办公场地',
    amount: 3600000,
    background: '总部办公室3年租赁合同续签，租金每年递增3%。',
    expectedSignDate: inThreeDays.toISOString().split('T')[0],
    currentLawyerId: 'user-4',
    currentLawyer: findUserById('user-4'),
    submitterId: 'user-5',
    submitter: findUserById('user-5'),
    versions: [
      createVersion(
        'version-4-1',
        'contract-4',
        'v1.0',
        '办公室租赁合同.pdf',
        'user-5',
        threeDaysAgo,
        '最终版本'
      )
    ],
    createdAt: threeDaysAgo.toISOString(),
    updatedAt: oneDayAgo.toISOString()
  },
  {
    id: 'contract-5',
    title: '员工劳动合同模板更新',
    type: '劳动合同',
    status: 'approved',
    urgency: 'normal',
    department: '人事部',
    project: 'HR合规',
    amount: 0,
    background: '根据最新劳动法更新员工劳动合同模板，适用于所有新入职员工。',
    expectedSignDate: nextMonth.toISOString().split('T')[0],
    currentLawyerId: 'user-3',
    currentLawyer: findUserById('user-3'),
    submitterId: 'user-6',
    submitter: findUserById('user-6'),
    versions: [
      createVersion(
        'version-5-1',
        'contract-5',
        'v1.0',
        '劳动合同模板_v1.pdf',
        'user-6',
        twoWeeksAgo,
        '初始版本'
      ),
      createVersion(
        'version-5-2',
        'contract-5',
        'v1.1',
        '劳动合同模板_v1.1.pdf',
        'user-6',
        oneWeekAgo,
        '根据法务意见修改试用期条款'
      ),
      createVersion(
        'version-5-3',
        'contract-5',
        'v2.0',
        '劳动合同模板_v2.0.pdf',
        'user-6',
        threeDaysAgo,
        '最终版本，通过审查'
      )
    ],
    createdAt: twoWeeksAgo.toISOString(),
    updatedAt: oneDayAgo.toISOString()
  },
  {
    id: 'contract-6',
    title: '供应商合作框架协议',
    type: '合作协议',
    status: 'completed',
    urgency: 'normal',
    department: '采购部',
    project: '供应链优化',
    amount: 5000000,
    background: '与核心供应商签订年度框架协议，锁定价格和供货周期。',
    expectedSignDate: oneWeekAgo.toISOString().split('T')[0],
    currentLawyerId: 'user-4',
    currentLawyer: findUserById('user-4'),
    submitterId: 'user-5',
    submitter: findUserById('user-5'),
    versions: [
      createVersion(
        'version-6-1',
        'contract-6',
        'v1.0',
        '供应商合作框架协议.pdf',
        'user-5',
        twoWeeksAgo,
        '已签署归档'
      )
    ],
    createdAt: twoWeeksAgo.toISOString(),
    updatedAt: twoDaysAgo.toISOString()
  }
];

export const enrichContractWithUsers = (contract: Contract): Contract => {
  return {
    ...contract,
    currentLawyer: contract.currentLawyer || findUserById(contract.currentLawyerId),
    submitter: contract.submitter || findUserById(contract.submitterId),
    finalOpinion: contract.finalOpinion
      ? {
          ...contract.finalOpinion,
          lawyer: contract.finalOpinion.lawyer || findUserById(contract.finalOpinion.lawyerId),
        }
      : undefined,
    versions: contract.versions.map(v => ({
      ...v,
      uploader: v.uploader || findUserById(v.uploaderId)
    }))
  };
};
