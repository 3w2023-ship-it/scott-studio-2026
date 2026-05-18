# SCOTT STUDIO 2026 系统文档

## 概述

SCOTT STUDIO 2026 是一个纯前端书签/网址索引管理工具。以树状分类结构组织网址，支持浏览与编辑双模式、五套季节主题配色、数据导入导出备份。

**技术栈**：单页 HTML + CSS + Vanilla JS，零依赖，数据持久化于 localStorage。

---

## 文件结构

| 文件 | 用途 |
|------|------|
| `scott_studio_2026.html` | 页面骨架 |
| `scott_studio_2026-style.css` | 全部样式与五套主题变量 |
| `scott_studio_2026-script.js` | 数据模型、渲染、交互逻辑 |

---

## 页面布局

```
┌──────────────────────────────────────────────┐
│  header-bar                                  │
│  ┌──────────┐   ┌──────────────────────────┐ │
│  │  标题     │   │ action-group             │ │
│  │  SCOTT    │   │ [主题按钮] [模式按钮]      │ │
│  │  STUDIO   │   └──────────────────────────┘ │
│  └──────────┘                                │
├──────────────┬───────────────────────────────┤
│  split-layout                               │
│  ┌──────────┐ ┌───────────────────────────┐  │
│  │ 左侧面板  │ │ 右侧网格 (index-grid)      │  │
│  │ 类别树    │ │                           │  │
│  │ (280px)  │ │ ┌──────┐ ┌──────┐ ┌──────┐│  │
│  │          │ │ │⋮⋮卡片1│ │⋮⋮卡片2│ │⋮⋮卡片3││  │
│  │⋮⋮ 🌸 开发│ │ └──────┘ └──────┘ └──────┘│  │
│  │⋮⋮  ▶ 📊 数据│ │ ┌──────┐                │  │
│  │⋮⋮  ▶ 📝 写作│ │ │⋮⋮卡片4│                │  │
│  │          │ │ └──────┘                  │  │
│  └──────────┘ └───────────────────────────┘  │
├──────────────────────────────────────────────┤
│  backup-bar (仅编辑模式可见，页面底部居中)       │
│  [📦 导出备份]  [📂 导入备份]                  │
└──────────────────────────────────────────────┘
```

### 响应式

屏幕宽度 ≤ 760px 时，`split-layout` 切换为纵向排列，左侧类别树占满宽度、限高 320px。

---

## 双模式系统

### 浏览模式（默认）
- 点击卡片在新标签页打开对应网址
- 左侧单击类别筛选右侧卡片（包含该类别及所有子类别的索引项）
- 备份栏隐藏，树操作栏隐藏

### 编辑模式
- 卡片不跳转，显示「✏️ 编辑」「🗑 删除」按钮
- 左侧每个类别节点显示「⋮⋮」拖移手柄及「✏️ 编辑类别」「➕ 添加子类别」「🗑 删除类别」按钮
- 树顶部显示「➕ 根类别」按钮
- 类别节点支持拖移排序（同层级内拖移重排，拖移时显示插入位置指示线）
- 右侧索引卡片支持拖移排序（拖移时目标卡片高亮虚线边框）
- 底部备份栏显示
- 右侧末尾出现「➕ 新建索引」虚线卡片
- 点击新建/编辑弹出模态对话框

模式按钮显示当前模式名，点击在两者间切换。

---

## 五季主题系统

通过 `body[data-theme]` 切换 CSS 变量全集，共 24 个变量覆盖全部配色。点击主题按钮按顺序循环。

| 主题 | 基调 | 强调色 | 背景渐变 |
|------|------|--------|----------|
| 🌸 春天 (默认) | 嫩绿 | `#43a047` | #f2f7f2 → #c8dcc8 |
| ☀️ 夏天 | 暖金 | `#ff8f00` | #fffef5 → #e8dcc0 |
| 🍂 秋天 | 赤褐 | `#e65100` | #fef9f3 → #e8d0b5 |
| ❄️ 冬天 | 冰蓝 | `#2563eb` | #f0f4f8 → #c8d4e4 |
| 🌙 晚上 | 深紫 | `#a78bfa` | #1a2540 → #0a0f1a (反向) |

- 前四个浅色主题：上浅下深渐变
- 晚上模式：上浅下深反向渐变
- 按钮显示当前主题名
- 主题偏好随数据存入 localStorage

### 颜色变量清单

| 变量 | 说明 |
|------|------|
| `--bg-primary` | 页面主背景 |
| `--bg-primary-deep` | 背景渐变深色端 |
| `--bg-surface` | 卡片/面板半透明背景 |
| `--bg-surface-solid` | 不透明面板背景 |
| `--text-primary` | 主文字色 |
| `--text-secondary` | 次要文字色 |
| `--text-muted` | 弱化文字/提示色 |
| `--border-light` | 边框线色 |
| `--border-card` | 卡片半透明边框 |
| `--chip-bg` | 标签背景 |
| `--chip-active-bg` | 选中态背景 |
| `--chip-active-text` | 选中态文字 |
| `--hover-bg` | 悬停背景 |
| `--accent` | 强调色（链接、按钮边框） |
| `--shadow-sm` | 微阴影 |
| `--shadow-hover` | 卡片悬停阴影 |
| `--modal-bg` | 模态框背景 |
| `--tree-border` | 树缩进线色 |
| `--empty-bg` | 空状态提示背景 |
| `--btn-secondary-bg` | 次要按钮背景 |
| `--btn-secondary-hover` | 次要按钮悬停 |
| `--gradient-start` | 标题渐变起始色 |
| `--gradient-end` | 标题渐变结束色 |
| `--icon-btn-bg` | 图标按钮背景 |
| `--icon-btn-hover` | 图标按钮悬停 |
| `--danger-color` | 危险按钮文字 |
| `--danger-hover` | 危险按钮悬停 |
| `--edit-icon-color` | 编辑图标色 |
| `--glow-effect` | 发光效果（晚上模式） |

---

## 数据模型

### 树节点 (treeData.nodes)
```js
{
  id: "时间戳-随机串",
  name: "类别名称",
  icon: "💻",           // emoji 图标
  childrenIds: [],      // 子节点 ID 列表
  parentId: null        // 父节点 ID，根的为 null
}
```

### 索引项 (appItems)
```js
{
  id: "时间戳-随机串",
  title: "GitHub",
  url: "https://github.com",
  desc: "代码仓库与协作",
  categoryId: "父类别ID"
}
```

### 顶层结构
```js
treeData = {
  nodes: { id → node },   // 所有节点的 Map
  rootIds: [id, id, ...]  // 根节点顺序列表
}
```

---

## 核心函数

### 初始化流程
```
loadFromLocal()
  ├─ 有存档 → 恢复 treeData / appItems / currentTheme
  └─ 无存档 → initDefaultTree() → 创建 3 根类别 + 5 条示例索引
→ 如果 selectedCategoryId 为空，设为第一个根类别
→ bindGlobalActions()   // 绑定所有按钮事件
→ setMode("browse")      // 渲染页面
```

### 树渲染 renderTree()
递归 `renderNode(id, level)` 构建嵌套 DOM：
- 每个节点（编辑模式）：⋮⋮ 拖移手柄 + toggle 箭头 + 图标 + 名称 + 操作按钮
- 每个节点（浏览模式）：toggle 箭头 + 图标 + 名称
- 编辑模式下节点 contentDiv 设置 `draggable="true"`，绑定 dragstart / dragover / dragleave / drop 事件
- 有子节点时渲染 `children-wrapper`，默认 `display:none`（闭合）
- 点击节点设置 `selectedCategoryId` 并刷新右侧卡片
- 点击 toggle 箭头展开/折叠子节点

### 卡片渲染 renderItems()
1. 根据 `selectedCategoryId` 筛选索引项（含所有子类别递归）
2. 浏览模式：仅卡片列表
3. 编辑模式：卡片列表 + 末尾「新建索引」虚线卡片
4. 无项目时：空状态提示

### 树操作（仅编辑模式）
| 函数 | 行为 |
|------|------|
| `addRootCategory()` | prompt 输入名称，自动匹配图标，加入 rootIds |
| `addChildCategory(parentId)` | 为指定父节点新增子类别 |
| `editCategoryNode(nodeId)` | prompt 修改名称 |
| `deleteCategoryNode(nodeId)` | 确认后删除节点及其所有子节点、移除关联索引 |

### 索引项操作（仅编辑模式）
- **新建**：点击「➕ 新建索引」卡片 → 弹出模态框 → 填写名称/网址/说明/类别 → 保存
- **编辑**：点击卡片「✏️ 编辑」→ 模态框预填数据 → 修改保存
- **删除**：点击卡片「🗑 删除」→ confirm 确认 → 移除
- **拖移排序**：拖移卡片到目标位置（上方插入/下方插入），更新 appItems 顺序后重渲染

### 拖移排序函数
| 函数 | 行为 |
|------|------|
| `handleTreeDragStart()` | 树节点/索引卡片拖移开始，记录被拖元素 ID |
| `handleTreeDragOver()` | 经过目标时计算 Y 轴位置（上半=前插，下半=后插），树节点显示 border 指示线，卡片显示虚线高亮边框 |
| `handleTreeDragLeave()` | 离开目标时清除指示样式 |
| `handleTreeDrop()` | 释放时从原位置移除，按指示位置插入新位置，保存并重渲染 |
| `handleItemDragStart()` | 索引卡片拖移开始 |
| `handleItemDragOver()` | 目标卡片高亮虚线边框 |
| `handleItemDragLeave()` | 清除卡片高亮 |
| `handleItemDrop()` | 在 appItems 数组中移动位置，保存并重渲染 |
| 全局 `dragend` | 清理所有拖移态 class（.dragging / .drag-over / .drag-over-before / .drag-over-after） |

**树拖移约束**：只允许同层级内排序（`parentId` 相同的节点间互拖），不同父级的节点不可跨拖。

### 主题切换 toggleTheme()
取 `themeCycle` 中当前位置 +1（模循环长度），更新 `currentTheme` 和 body 的 `data-theme` 属性，刷新 UI 并保存。

### 备份功能
- **导出**：将 `nodes / rootIds / items / theme` 序列化为 JSON 文件下载。文件名格式 `scott_studio_backup_日期.json`
- **导入**：选择 JSON 文件 → 确认覆盖 → 解析校验 → 恢复全部数据 + 主题 → 刷新渲染
- 兼容旧版备份（theme 为 "dark"→"evening"，"light"→"spring"）

---

## 数据持久化

- **存储键**：`scott_tree_workbench`
- **存储内容**：`{ nodes, rootIds, items, theme }`
- **触发时机**：每次增删改类别/索引、切换主题、导入备份时调用 `saveToLocal()`
- **加载**：页面初始化时 `loadFromLocal()`，无数据则初始化默认示例

---

## ID 生成

```js
function genId() {
  return Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}
```
时间戳 + 8位随机字符，碰撞概率极低。

---

## 安全措施

- `escapeHtml()` 对用户输入做 `< > &` 转义
- 网址校验：必须以 `http` 开头
- 类别校验：必须选择存在的类别
- 备份导入：校验必填字段 `nodes / rootIds / items`

---

## 浏览器兼容

- 依赖 `localStorage`、`FileReader`、`Blob`、CSS `backdrop-filter`、CSS 自定义属性
- 移动端通过 viewport `user-scalable=yes` 支持缩放
- `-webkit-tap-highlight-color: transparent` 消除移动端点击高亮
