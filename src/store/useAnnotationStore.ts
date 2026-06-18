import { create } from 'zustand';
import type { Annotation, AnnotationType, CreateAnnotationData, Discussion } from '../types/annotation';
import { mockAnnotations, enrichAnnotationWithUsers, findAnnotationsByContract } from '../data/annotations';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { useAuthStore } from './useAuthStore';

interface AnnotationState {
  annotations: Annotation[];
  selectedAnnotation: Annotation | null;
  activeAnnotationTool: AnnotationType | null;
  currentVersionId: string | null;
  loading: boolean;
  actions: {
    fetchAnnotations: (contractId: string, versionId?: string) => void;
    createAnnotation: (data: CreateAnnotationData) => Promise<Annotation>;
    updateAnnotation: (id: string, data: Partial<Annotation>) => void;
    deleteAnnotation: (id: string) => void;
    addDiscussion: (annotationId: string, content: string, mentions?: string[]) => void;
    setActiveTool: (tool: AnnotationType | null) => void;
    setActiveAnnotationTool: (tool: AnnotationType | null) => void;
    selectAnnotation: (annotation: Annotation | null) => void;
    setSelectedAnnotation: (annotation: Annotation | null) => void;
    setCurrentVersion: (versionId: string) => void;
    clearAnnotations: () => void;
    resolveAnnotation: (id: string) => void;
    rejectAnnotation: (id: string) => void;
  };
}

const initializeAnnotations = (): Annotation[] => {
  const stored = loadFromStorage<Annotation[]>(STORAGE_KEYS.ANNOTATIONS, []);
  if (stored.length > 0) return stored.map(enrichAnnotationWithUsers);
  const enriched = mockAnnotations.map(enrichAnnotationWithUsers);
  saveToStorage(STORAGE_KEYS.ANNOTATIONS, enriched);
  return enriched;
};

export const useAnnotationStore = create<AnnotationState>((set, get) => ({
  annotations: initializeAnnotations(),
  selectedAnnotation: null,
  activeAnnotationTool: null,
  currentVersionId: null,
  loading: false,
  actions: {
    fetchAnnotations: (contractId, versionId) => {
      const allAnnotations = initializeAnnotations();
      const filtered = allAnnotations.filter(
        a => a.contractId === contractId && (!versionId || a.versionId === versionId)
      );
      const enriched = filtered.map(enrichAnnotationWithUsers);
      set({ annotations: enriched, currentVersionId: versionId || null });
    },
    createAnnotation: async (data) => {
      const currentUser = useAuthStore.getState().currentUser;
      const newAnnotation: Annotation = {
        id: `anno-${Date.now()}`,
        ...data,
        authorId: currentUser.id,
        author: currentUser,
        color: currentUser.color,
        status: 'open',
        discussions: [],
        position: data.position,
        createdAt: new Date().toISOString(),
      };

      set((state) => {
        const annotations = [...state.annotations, newAnnotation];
        saveToStorage(STORAGE_KEYS.ANNOTATIONS, annotations);
        return { annotations, selectedAnnotation: newAnnotation };
      });

      return newAnnotation;
    },
    updateAnnotation: (id, data) => {
      set((state) => {
        const annotations = state.annotations.map((a) =>
          a.id === id ? { ...a, ...data } : a
        );
        saveToStorage(STORAGE_KEYS.ANNOTATIONS, annotations);
        const selectedAnnotation =
          state.selectedAnnotation?.id === id
            ? { ...state.selectedAnnotation, ...data }
            : state.selectedAnnotation;
        return { annotations, selectedAnnotation };
      });
    },
    deleteAnnotation: (id) => {
      set((state) => {
        const annotations = state.annotations.filter((a) => a.id !== id);
        saveToStorage(STORAGE_KEYS.ANNOTATIONS, annotations);
        return {
          annotations,
          selectedAnnotation: state.selectedAnnotation?.id === id ? null : state.selectedAnnotation,
        };
      });
    },
    addDiscussion: (annotationId, content, mentions = []) => {
      const currentUser = useAuthStore.getState().currentUser;
      const newDiscussion: Discussion = {
        id: `disc-${Date.now()}`,
        annotationId,
        content,
        authorId: currentUser.id,
        author: currentUser,
        mentions,
        createdAt: new Date().toISOString(),
      };

      set((state) => {
        const annotations = state.annotations.map((a) =>
          a.id === annotationId
            ? { ...a, discussions: [...a.discussions, newDiscussion] }
            : a
        );
        saveToStorage(STORAGE_KEYS.ANNOTATIONS, annotations);
        const selectedAnnotation =
          state.selectedAnnotation?.id === annotationId
            ? {
                ...state.selectedAnnotation,
                discussions: [...state.selectedAnnotation.discussions, newDiscussion],
              }
            : state.selectedAnnotation;
        return { annotations, selectedAnnotation };
      });
    },
    setActiveTool: (tool) => {
      set({ activeAnnotationTool: tool });
    },
    setActiveAnnotationTool: (tool) => {
      set({ activeAnnotationTool: tool });
    },
    selectAnnotation: (annotation) => {
      set({ selectedAnnotation: annotation });
    },
    setSelectedAnnotation: (annotation) => {
      set({ selectedAnnotation: annotation });
    },
    setCurrentVersion: (versionId) => {
      set({ currentVersionId: versionId });
    },
    clearAnnotations: () => {
      set({ annotations: [], selectedAnnotation: null, activeAnnotationTool: null });
    },
    resolveAnnotation: (id) => {
      get().actions.updateAnnotation(id, { status: 'resolved' });
    },
    rejectAnnotation: (id) => {
      get().actions.updateAnnotation(id, { status: 'rejected' });
    },
  },
}));
