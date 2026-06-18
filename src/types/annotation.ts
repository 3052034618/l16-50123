import type { User } from './user';

export type AnnotationType = 'risk' | 'suggestion' | 'supplement';

export type AnnotationStatus = 'open' | 'resolved' | 'rejected';

export interface Discussion {
  id: string;
  annotationId: string;
  content: string;
  authorId: string;
  author?: User;
  mentions: string[];
  createdAt: string;
}

export interface AnnotationPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Annotation {
  id: string;
  contractId: string;
  versionId: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  type: AnnotationType;
  content: string;
  authorId: string;
  author?: User;
  color: string;
  status: AnnotationStatus;
  discussions: Discussion[];
  position?: AnnotationPosition;
  createdAt: string;
}

export interface CreateAnnotationData {
  contractId: string;
  versionId: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  type: AnnotationType;
  content: string;
  position?: AnnotationPosition;
}
