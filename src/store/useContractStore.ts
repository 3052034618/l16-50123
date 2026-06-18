import { create } from 'zustand';
import type { Contract, ContractFilter, CreateContractData, Signature, FinalOpinion } from '../types/contract';
import { mockContracts, enrichContractWithUsers } from '../data/contracts';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { fileToBase64, generateVersionNumber } from '../utils/file';
import { getLawyers } from '../data/users';
import { useAuthStore } from './useAuthStore';

interface ContractState {
  contracts: Contract[];
  currentContract: Contract | null;
  currentVersionId: string | null;
  loading: boolean;
  filters: ContractFilter;
  signatures: Signature[];
  actions: {
    fetchContracts: () => void;
    fetchContract: (id: string) => void;
    createContract: (data: CreateContractData) => Promise<Contract>;
    updateContract: (id: string, data: Partial<Contract>) => void;
    updateStatus: (id: string, status: Contract['status']) => void;
    uploadVersion: (contractId: string, file: File, changeLog: string) => Promise<void>;
    setCurrentVersion: (versionId: string) => void;
    setFilters: (filters: Partial<ContractFilter>) => void;
    addSignature: (signature: Omit<Signature, 'id' | 'signedAt'>) => void;
    getSignaturesForContract: (contractId: string) => Signature[];
    setFinalOpinion: (contractId: string, content: string) => void;
    getStatistics: () => {
      departmentStats: { name: string; count: number; avgDays: number }[];
      riskStats: { type: string; count: number }[];
      workloadStats: { name: string; count: number; avgResponse: number }[];
      trendData: { date: string; count: number }[];
    };
  };
}

const initializeContracts = (): Contract[] => {
  const stored = loadFromStorage<Contract[]>(STORAGE_KEYS.CONTRACTS, []);
  if (stored.length > 0) return stored.map(enrichContractWithUsers);
  const enriched = mockContracts.map(enrichContractWithUsers);
  saveToStorage(STORAGE_KEYS.CONTRACTS, enriched);
  return enriched;
};

const initializeSignatures = (): Signature[] => {
  return loadFromStorage<Signature[]>(STORAGE_KEYS.SIGNATURES, []);
};

export const useContractStore = create<ContractState>((set, get) => ({
  contracts: initializeContracts(),
  currentContract: null,
  currentVersionId: null,
  loading: false,
  filters: {},
  signatures: initializeSignatures(),
  actions: {
    fetchContracts: () => {
      const contracts = initializeContracts();
      set({ contracts });
    },
    fetchContract: (id) => {
      const state = get();
      let contract = state.contracts.find(c => c.id === id);
      if (!contract) {
        const stored = loadFromStorage<Contract[]>(STORAGE_KEYS.CONTRACTS, []);
        contract = stored.find(c => c.id === id);
      }
      if (contract) {
        const enriched = enrichContractWithUsers(contract);
        set({
          currentContract: enriched,
          currentVersionId: enriched.versions[enriched.versions.length - 1]?.id || null,
        });
      }
    },
    createContract: async (data) => {
      const lawyers = getLawyers();
      const randomLawyer = lawyers[Math.floor(Math.random() * lawyers.length)];
      const fileContent = await fileToBase64(data.file);
      const currentUser = useAuthStore.getState().currentUser;
      const versionId = `version-${Date.now()}-1`;
      const contractId = `contract-${Date.now()}`;

      const newContract: Contract = {
        id: contractId,
        title: data.title,
        type: data.type,
        status: 'pending',
        urgency: data.urgency,
        department: data.department,
        project: data.project,
        amount: data.amount,
        background: data.background,
        expectedSignDate: data.expectedSignDate,
        currentLawyerId: randomLawyer.id,
        currentLawyer: randomLawyer,
        submitterId: currentUser.id,
        submitter: currentUser,
        versions: [
          {
            id: versionId,
            version: 'v1.0',
            contractId,
            fileName: data.file.name,
            fileType: data.file.type,
            fileSize: data.file.size,
            fileContent,
            changeLog: '初始版本',
            uploaderId: currentUser.id,
            uploader: currentUser,
            createdAt: new Date().toISOString(),
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      set((state) => {
        const contracts = [...state.contracts, newContract];
        saveToStorage(STORAGE_KEYS.CONTRACTS, contracts);
        return { contracts, currentContract: newContract, currentVersionId: versionId };
      });

      return newContract;
    },
    updateContract: (id, data) => {
      set((state) => {
        const contracts = state.contracts.map((c) =>
          c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c
        );
        saveToStorage(STORAGE_KEYS.CONTRACTS, contracts);
        const currentContract =
          state.currentContract?.id === id
            ? { ...state.currentContract, ...data }
            : state.currentContract;
        return { contracts, currentContract };
      });
    },
    updateStatus: (id, status) => {
      get().actions.updateContract(id, { status });
    },
    uploadVersion: async (contractId, file, changeLog) => {
      const fileContent = await fileToBase64(file);
      const contract = get().contracts.find((c) => c.id === contractId);
      if (!contract) return;

      const versionNumbers = contract.versions.map((v) => v.version);
      const newVersion = generateVersionNumber(versionNumbers);
      const currentUser = useAuthStore.getState().currentUser;

      const newVersionObj = {
        id: `version-${Date.now()}`,
        version: newVersion,
        contractId,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileContent,
        changeLog,
        uploaderId: currentUser.id,
        uploader: currentUser,
        createdAt: new Date().toISOString(),
      };

      set((state) => {
        const contracts = state.contracts.map((c) =>
          c.id === contractId
            ? {
                ...c,
                versions: [...c.versions, newVersionObj],
                status: 'reviewing' as const,
                updatedAt: new Date().toISOString(),
              }
            : c
        );
        saveToStorage(STORAGE_KEYS.CONTRACTS, contracts);
        return {
          contracts,
          currentContract:
            state.currentContract?.id === contractId
              ? {
                  ...state.currentContract,
                  versions: [...state.currentContract.versions, newVersionObj],
                  status: 'reviewing',
                }
              : state.currentContract,
          currentVersionId: newVersionObj.id,
        };
      });
    },
    setCurrentVersion: (versionId) => {
      set({ currentVersionId: versionId });
    },
    setFilters: (filters) => {
      set((state) => ({ filters: { ...state.filters, ...filters } }));
    },
    addSignature: (signature) => {
      const newSignature: Signature = {
        ...signature,
        id: `sig-${Date.now()}`,
        signedAt: new Date().toISOString(),
      };
      set((state) => {
        const signatures = [...state.signatures, newSignature];
        saveToStorage(STORAGE_KEYS.SIGNATURES, signatures);
        return { signatures };
      });
    },
    getSignaturesForContract: (contractId) => {
      return get().signatures.filter((s) => s.contractId === contractId);
    },
    setFinalOpinion: (contractId, content) => {
      const currentUser = useAuthStore.getState().currentUser;
      const finalOpinion: FinalOpinion = {
        content,
        lawyerId: currentUser.id,
        lawyer: currentUser,
        createdAt: new Date().toISOString(),
      };
      get().actions.updateContract(contractId, {
        finalOpinion,
        status: 'approved',
      });
    },
    getStatistics: () => {
      const contracts = get().contracts;
      const departments = [...new Set(contracts.map((c) => c.department))];

      const departmentStats = departments.map((dept) => {
        const deptContracts = contracts.filter((c) => c.department === dept);
        const totalDays = deptContracts.reduce((sum, c) => {
          const start = new Date(c.createdAt).getTime();
          const end = c.status === 'completed' ? new Date(c.updatedAt).getTime() : Date.now();
          return sum + Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        }, 0);
        return {
          name: dept,
          count: deptContracts.length,
          avgDays: deptContracts.length > 0 ? Math.round(totalDays / deptContracts.length) : 0,
        };
      });

      const riskTypes = [
        { type: '付款条款', count: 12 },
        { type: '违约责任', count: 8 },
        { type: '知识产权', count: 6 },
        { type: '保密条款', count: 5 },
        { type: '争议解决', count: 4 },
        { type: '其他', count: 3 },
      ];

      const lawyers = getLawyers();
      const workloadStats = lawyers.map((lawyer) => {
        const lawyerContracts = contracts.filter((c) => c.currentLawyerId === lawyer.id);
        return {
          name: lawyer.name,
          count: lawyerContracts.length,
          avgResponse: 1 + Math.floor(Math.random() * 3),
        };
      });

      const last12Months = Array.from({ length: 12 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - 11 + i);
        const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const count = contracts.filter((c) => c.createdAt.startsWith(monthStr)).length;
        return { date: monthStr, count: count || Math.floor(Math.random() * 8) + 2 };
      });

      return {
        departmentStats,
        riskStats: riskTypes,
        workloadStats,
        trendData: last12Months,
      };
    },
  },
}));
