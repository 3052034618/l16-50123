import type { Annotation, Discussion } from '../types/annotation';
import { findUserById } from './users';

const now = new Date();
const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

const createDiscussion = (
  id: string,
  annotationId: string,
  content: string,
  authorId: string,
  createdAt: Date,
  mentions: string[] = []
): Discussion => ({
  id,
  annotationId,
  content,
  authorId,
  author: findUserById(authorId),
  mentions,
  createdAt: createdAt.toISOString()
});

const createAnnotation = (
  id: string,
  contractId: string,
  versionId: string,
  pageNumber: number,
  startOffset: number,
  endOffset: number,
  selectedText: string,
  type: 'risk' | 'suggestion' | 'supplement',
  content: string,
  authorId: string,
  createdAt: Date,
  status: 'open' | 'resolved' | 'rejected' = 'open',
  discussions: Discussion[] = []
): Annotation => {
  const author = findUserById(authorId);
  return {
    id,
    contractId,
    versionId,
    pageNumber,
    startOffset,
    endOffset,
    selectedText,
    type,
    content,
    authorId,
    author,
    color: author?.color || '#ef4444',
    status,
    discussions: discussions.map(d => ({
      ...d,
      author: d.author || findUserById(d.authorId)
    })),
    createdAt: createdAt.toISOString()
  };
};

export const mockAnnotations: Annotation[] = [
  createAnnotation(
    'anno-1',
    'contract-1',
    'version-1-2',
    2,
    120,
    180,
    '甲方应于合同签订后30日内支付全部款项',
    'risk',
    '付款周期过长，建议调整为签订后15日内支付30%预付款，验收合格后支付65%，质保期满后支付5%。',
    'user-2',
    twoDaysAgo,
    'open',
    [
      createDiscussion(
        'disc-1-1',
        'anno-1',
        '收到，我们与财务确认后调整付款条款。',
        'user-1',
        oneDayAgo
      ),
      createDiscussion(
        'disc-1-2',
        'anno-1',
        '@张明 请务必在本周五前完成修改，时间比较紧急。',
        'user-2',
        oneHourAgo,
        ['user-1']
      )
    ]
  ),
  createAnnotation(
    'anno-2',
    'contract-1',
    'version-1-2',
    3,
    450,
    520,
    '违约方应赔偿守约方的全部损失',
    'suggestion',
    '建议明确违约金计算方式，可约定按合同总金额的每日0.1%计算违约金，上限不超过合同总金额的20%。',
    'user-2',
    twoDaysAgo,
    'open'
  ),
  createAnnotation(
    'anno-3',
    'contract-1',
    'version-1-2',
    5,
    890,
    950,
    '保密期限为合同终止后1年',
    'supplement',
    '建议延长保密期限至合同终止后3年，并明确保密信息范围包括但不限于商业秘密、技术资料、客户信息等。',
    'user-3',
    oneDayAgo,
    'open',
    [
      createDiscussion(
        'disc-3-1',
        'anno-3',
        '王律师，延长至3年对方可能有异议，是否可以折中为2年？',
        'user-1',
        threeHoursAgo
      )
    ]
  ),
  createAnnotation(
    'anno-4',
    'contract-3',
    'version-3-2',
    4,
    200,
    280,
    '所有知识产权归甲方所有',
    'risk',
    '建议明确：开发过程中产生的所有知识产权（包括但不限于代码、文档、设计方案）均归甲方所有，乙方不得擅自使用或披露给第三方。',
    'user-2',
    twoDaysAgo,
    'resolved',
    [
      createDiscussion(
        'disc-4-1',
        'anno-4',
        '已修改，请查看新版本。',
        'user-1',
        oneDayAgo
      )
    ]
  ),
  createAnnotation(
    'anno-5',
    'contract-3',
    'version-3-2',
    6,
    150,
    200,
    '验收标准见附件A',
    'supplement',
    '附件A尚未提供，请补充详细的验收标准和测试用例。',
    'user-3',
    threeHoursAgo,
    'open'
  ),
  createAnnotation(
    'anno-6',
    'contract-5',
    'version-5-3',
    2,
    80,
    120,
    '试用期为3个月',
    'suggestion',
    '根据最新劳动法，劳动合同期限3年以上的，试用期最长可为6个月。建议根据实际情况调整。',
    'user-3',
    oneWeekAgo,
    'resolved'
  )
];

export const enrichAnnotationWithUsers = (annotation: Annotation): Annotation => {
  return {
    ...annotation,
    author: annotation.author || findUserById(annotation.authorId),
    discussions: annotation.discussions.map(d => ({
      ...d,
      author: d.author || findUserById(d.authorId)
    }))
  };
};

export const findAnnotationsByContract = (
  contractId: string,
  versionId?: string
): Annotation[] => {
  return mockAnnotations.filter(
    a => a.contractId === contractId && (!versionId || a.versionId === versionId)
  );
};
