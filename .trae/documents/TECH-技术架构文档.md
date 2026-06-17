## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["React 18 单页应用"]
        B["React Router 路由管理"]
        C["TailwindCSS 样式系统"]
        D["Zustand 状态管理"]
        E["PDF.js 文档渲染"]
        F["Chart.js 数据可视化"]
        G["React Signature Canvas 电子签章"]
    end

    subgraph "服务层"
        H["Mock API 服务"]
        I["文件处理服务"]
        J["实时通知服务"]
    end

    subgraph "数据层"
        K["LocalStorage 本地存储"]
        L["Mock JSON 数据"]
        M["IndexedDB 文档缓存"]
    end

    subgraph "外部服务"
        N["PDF.js CDN"]
        O["Google Fonts"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    H --> I
    H --> J
    H --> K
    H --> L
    H --> M
    E --> N
    C --> O
```

## 2. 技术描述

### 2.1 前端技术栈

- **核心框架**：React 18.2.0 + TypeScript 5.3
- **构建工具**：Vite 5.0
- **样式方案**：TailwindCSS 3.4 + CSS Variables
- **路由管理**：React Router DOM 6.21
- **状态管理**：Zustand 4.4（轻量级状态管理）
- **UI组件库**：Headless UI（无样式组件）+ Heroicons
- **文档渲染**：PDF.js 4.0 + react-pdf 7.7
- **图表库**：Chart.js 4.4 + react-chartjs-2 5.2
- **电子签章**：react-signature-canvas 1.0
- **工具库**：date-fns 3.0（日期处理）、clsx（类名处理）

### 2.2 初始化方式

使用 Vite 官方模板初始化 React + TypeScript 项目：
```bash
npm create vite@latest legal-contract-review -- --template react-ts
```

### 2.3 后端方案

本期采用纯前端Mock方案，使用 JSON + LocalStorage 模拟数据持久化：
- Mock API：自定义 hooks 封装数据操作
- 文件存储：Base64 编码存储在 LocalStorage/IndexedDB
- 后续可无缝迁移至 Node.js + Express + PostgreSQL 架构

## 3. 目录结构

```
src/
├── assets/              # 静态资源
│   ├── fonts/          # 字体文件
│   └── images/         # 图片资源
├── components/         # 公共组件
│   ├── layout/        # 布局组件（侧边栏、顶部栏）
│   ├── ui/            # 基础UI组件（按钮、卡片、表单）
│   └── features/      # 业务组件（文档阅读器、批注面板）
├── pages/             # 页面组件
│   ├── Dashboard/     # 仪表盘
│   ├── Contracts/     # 合同列表/详情
│   ├── Review/        # 审查标注
│   ├── Signing/       # 签署流程
│   ├── Statistics/    # 统计分析
│   └── Profile/       # 个人中心
├── store/             # 状态管理
│   ├── useAuthStore.ts
│   ├── useContractStore.ts
│   └── useAnnotationStore.ts
├── types/             # TypeScript 类型定义
│   ├── contract.ts
│   ├── annotation.ts
│   └── user.ts
├── data/              # Mock 数据
│   ├── contracts.ts
│   ├── users.ts
│   └── annotations.ts
├── hooks/             # 自定义 Hooks
│   ├── useDocumentViewer.ts
│   ├── useAnnotation.ts
│   └── useContracts.ts
├── utils/             # 工具函数
│   ├── date.ts
│   ├── color.ts
│   └── file.ts
├── styles/            # 全局样式
│   ├── index.css
│   └── variables.css
├── App.tsx
└── main.tsx
```

## 4. 路由定义

| 路由路径 | 页面名称 | 权限控制 |
|----------|----------|----------|
| `/` | 首页仪表盘 | 所有登录用户 |
| `/contracts` | 合同审查列表 | 所有登录用户 |
| `/contracts/new` | 新建审查申请 | 业务人员/法务主管 |
| `/contracts/:id` | 合同详情页 | 相关人员 |
| `/contracts/:id/review` | 在线审查标注 | 法务人员 |
| `/contracts/:id/versions` | 版本历史 | 相关人员 |
| `/contracts/:id/sign` | 电子签署 | 签署人 |
| `/statistics` | 统计分析 | 法务人员/主管 |
| `/profile` | 个人中心 | 所有登录用户 |

## 5. API 定义（Mock）

### 5.1 类型定义

```typescript
// 用户类型
interface User {
  id: string;
  name: string;
  role: 'business' | 'lawyer' | 'lead' | 'admin';
  department: string;
  avatar: string;
  email: string;
  color: string; // 标注颜色
}

// 合同类型
interface Contract {
  id: string;
  title: string;
  type: string;
  status: 'draft' | 'pending' | 'reviewing' | 'revising' | 'approved' | 'signing' | 'completed' | 'archived';
  urgency: 'normal' | 'urgent' | 'critical';
  department: string;
  project: string;
  amount: number;
  background: string;
  expectedSignDate: string;
  currentLawyerId: string;
  submitterId: string;
  versions: ContractVersion[];
  createdAt: string;
  updatedAt: string;
}

// 合同版本
interface ContractVersion {
  id: string;
  version: string;
  contractId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileContent: string; // Base64
  changeLog: string;
  uploaderId: string;
  createdAt: string;
}

// 标注类型
interface Annotation {
  id: string;
  contractId: string;
  versionId: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  type: 'risk' | 'suggestion' | 'supplement';
  content: string;
  authorId: string;
  color: string;
  status: 'open' | 'resolved' | 'rejected';
  discussions: Discussion[];
  createdAt: string;
}

// 讨论记录
interface Discussion {
  id: string;
  annotationId: string;
  content: string;
  authorId: string;
  mentions: string[];
  createdAt: string;
}

// 签署记录
interface Signature {
  id: string;
  contractId: string;
  signerId: string;
  signerName: string;
  signatureData: string; // Base64 签名图片
  signedAt: string;
  position: { x: number; y: number; page: number };
}
```

### 5.2 Mock API 接口

```typescript
// 合同相关
GET /api/contracts          // 获取合同列表（支持筛选）
GET /api/contracts/:id      // 获取合同详情
POST /api/contracts         // 创建审查申请
PUT /api/contracts/:id      // 更新合同信息
PUT /api/contracts/:id/status // 变更合同状态

// 版本相关
GET /api/contracts/:id/versions      // 获取版本列表
POST /api/contracts/:id/versions     // 上传新版本
GET /api/contracts/:id/versions/compare // 版本对比

// 标注相关
GET /api/contracts/:id/annotations   // 获取标注列表
POST /api/annotations                // 创建标注
PUT /api/annotations/:id             // 更新标注
DELETE /api/annotations/:id          // 删除标注

// 讨论相关
POST /api/annotations/:id/discussions // 添加讨论
GET /api/annotations/:id/discussions  // 获取讨论列表

// 签署相关
GET /api/contracts/:id/signatures     // 获取签署记录
POST /api/contracts/:id/sign          // 提交签名

// 统计相关
GET /api/statistics/department        // 部门统计
GET /api/statistics/risk              // 风险统计
GET /api/statistics/workload          // 工作量统计
GET /api/statistics/trend             // 趋势分析
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ CONTRACT : "提交"
    USER ||--o{ CONTRACT : "负责审查"
    CONTRACT ||--o{ CONTRACT_VERSION : "包含"
    CONTRACT ||--o{ ANNOTATION : "包含"
    CONTRACT_VERSION ||--o{ ANNOTATION : "关联"
    ANNOTATION ||--o{ DISCUSSION : "包含"
    USER ||--o{ ANNOTATION : "创建"
    USER ||--o{ DISCUSSION : "创建"
    CONTRACT ||--o{ SIGNATURE : "包含"
    USER ||--o{ SIGNATURE : "签署"

    USER {
        string id PK
        string name
        string role
        string department
        string avatar
        string email
        string color
    }

    CONTRACT {
        string id PK
        string title
        string type
        string status
        string urgency
        string department
        string project
        number amount
        string background
        string expectedSignDate
        string currentLawyerId FK
        string submitterId FK
        string createdAt
        string updatedAt
    }

    CONTRACT_VERSION {
        string id PK
        string version
        string contractId FK
        string fileName
        string fileType
        number fileSize
        string fileContent
        string changeLog
        string uploaderId FK
        string createdAt
    }

    ANNOTATION {
        string id PK
        string contractId FK
        string versionId FK
        number pageNumber
        number startOffset
        number endOffset
        string selectedText
        string type
        string content
        string authorId FK
        string color
        string status
        string createdAt
    }

    DISCUSSION {
        string id PK
        string annotationId FK
        string content
        string authorId FK
        string[] mentions
        string createdAt
    }

    SIGNATURE {
        string id PK
        string contractId FK
        string signerId FK
        string signerName
        string signatureData
        string signedAt
        object position
    }
```

### 6.2 初始 Mock 数据

```typescript
// 预置用户数据
const mockUsers: User[] = [
  {
    id: 'user-1',
    name: '张明',
    role: 'business',
    department: '市场部',
    avatar: 'https://i.pravatar.cc/150?img=1',
    email: 'zhangming@company.com',
    color: '#3b82f6'
  },
  {
    id: 'user-2',
    name: '李婷',
    role: 'lawyer',
    department: '法务部',
    avatar: 'https://i.pravatar.cc/150?img=5',
    email: 'liting@company.com',
    color: '#ef4444'
  },
  {
    id: 'user-3',
    name: '王强',
    role: 'lawyer',
    department: '法务部',
    avatar: 'https://i.pravatar.cc/150?img=12',
    email: 'wangqiang@company.com',
    color: '#f59e0b'
  }
];

// 预置合同数据
const mockContracts: Contract[] = [
  {
    id: 'contract-1',
    title: '2024年度市场推广服务合同',
    type: '服务合同',
    status: 'reviewing',
    urgency: 'urgent',
    department: '市场部',
    project: 'Q1品牌推广',
    amount: 500000,
    background: '为配合Q1新品上市，需与广告公司签订推广服务合同，包含线上线下广告投放、KOL合作等内容。',
    expectedSignDate: '2024-02-15',
    currentLawyerId: 'user-2',
    submitterId: 'user-1',
    versions: [/* 版本数据 */],
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-22T14:30:00Z'
  }
];
```

## 7. 核心技术方案

### 7.1 在线文档阅读器方案

使用 `react-pdf` (基于 PDF.js) 实现文档渲染：
- 支持 PDF 文件渲染和缩放
- 文本选择和范围高亮
- 页码跳转和搜索功能
- 文本偏移位置计算，用于标注定位

### 7.2 标注实现方案

1. **文本选择**：监听文档区域的 `mouseup` 事件，获取 `window.getSelection()` 范围
2. **位置计算**：通过 `Range.getBoundingClientRect()` 获取选中文本的屏幕坐标
3. **高亮显示**：创建覆盖层 div，使用绝对定位和半透明背景色实现高亮
4. **持久化存储**：记录页码、起始偏移、结束偏移、标注类型和内容
5. **颜色区分**：根据法务人员 ID 分配固定颜色，存储在用户配置中

### 7.3 版本对比方案

使用 `diff` 库实现文本差异对比：
- 将 PDF 内容提取为纯文本
- 使用 `diff-sentences` 算法计算差异
- 双栏并排显示，新增内容绿色背景，删除内容红色删除线

### 7.4 电子签章方案

使用 `react-signature-canvas` 实现手写签名：
- Canvas 画布支持鼠标/触摸绘制
- 支持预存签名图片
- 签名数据转换为 Base64 图片存储
- 签章位置通过坐标记录，可在文档中预览

## 8. 状态管理设计

```typescript
// 合同状态管理
interface ContractState {
  contracts: Contract[];
  currentContract: Contract | null;
  currentVersion: ContractVersion | null;
  loading: boolean;
  filters: ContractFilter;
  actions: {
    fetchContracts: () => Promise<void>;
    fetchContract: (id: string) => Promise<void>;
    createContract: (data: CreateContractData) => Promise<Contract>;
    updateContract: (id: string, data: Partial<Contract>) => Promise<void>;
    uploadVersion: (contractId: string, file: File, changeLog: string) => Promise<void>;
    setFilters: (filters: Partial<ContractFilter>) => void;
  };
}

// 标注状态管理
interface AnnotationState {
  annotations: Annotation[];
  selectedAnnotation: Annotation | null;
  activeAnnotationTool: AnnotationType | null;
  actions: {
    fetchAnnotations: (contractId: string, versionId: string) => Promise<void>;
    createAnnotation: (data: CreateAnnotationData) => Promise<Annotation>;
    updateAnnotation: (id: string, data: Partial<Annotation>) => Promise<void>;
    deleteAnnotation: (id: string) => Promise<void>;
    addDiscussion: (annotationId: string, content: string, mentions: string[]) => Promise<void>;
    setActiveTool: (tool: AnnotationType | null) => void;
    selectAnnotation: (annotation: Annotation | null) => void;
  };
}
```
