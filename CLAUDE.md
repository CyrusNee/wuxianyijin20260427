# 五险一金计算器 — 项目上下文管理中枢

## 项目目标

构建一个迷你"五险一金"计算器 Web 应用。核心流程：上传员工工资数据与城市社保标准 → 触发计算 → 查看公司应缴金额结果。

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js (App Router) |
| UI / 样式 | Tailwind CSS |
| 数据库 / 后端 | Supabase (PostgreSQL + REST API) |
| Excel 解析 | xlsx (SheetJS) |

---

## 数据库设计

### 表一：cities（城市社保标准表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int, 主键, 自增 | |
| city_name | text | 城市名，如"佛山" |
| year | text | 年份，如"2025" |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例，如 0.15 |

### 表二：salaries（员工工资表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int, 主键, 自增 | |
| employee_id | text | 员工工号，唯一标识员工 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份，格式 YYYYMM |
| salary_amount | int | 该月工资金额 |

### 表三：results（计算结果表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int, 主键, 自增 | |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司应缴纳金额 |

---

## 核心业务逻辑

### 计算函数执行步骤

1. **读取工资数据**：从 `salaries` 表读取所有记录。
2. **分组计算月均工资**：按 `employee_id`（兼顾 `employee_name`）分组，计算每位员工的年度月平均工资（`avg_salary = sum(salary_amount) / count(months)`）。
3. **年份联动**：从 salaries 数据中提取涉及的年份（取 month 字段前4位），与 cities 表的 year 字段联动，获取对应年份佛山（`city_name = '佛山'`）的 `base_min`、`base_max`、`rate`。若 salaries 跨多年，按员工各自月份所属年份分别匹配城市标准后再加权，或默认取最新年份标准（本期实现：取 salaries 中出现频次最多的年份对应的城市标准）。
4. **确定缴费基数**：
   - `avg_salary < base_min` → `contribution_base = base_min`
   - `avg_salary > base_max` → `contribution_base = base_max`
   - `base_min ≤ avg_salary ≤ base_max` → `contribution_base = avg_salary`
5. **计算公司应缴金额**：`company_fee = contribution_base × rate`
6. **写入结果**：先清空 `results` 表全部数据，再批量插入所有员工的计算结果。

### 城市扩展预留

- 计算函数接收 `city_name` 参数（当前默认传入 `'佛山'`），从 cities 表动态查询对应城市标准，不硬编码城市名。
- 后续扩展时，只需在前端增加城市选择器并传参即可。

---

## Excel 上传规范

### 支持两种上传方式

**方式 A：单文件（含 2 个 Sheet）**
- Sheet 名必须严格为：`cities` 和 `salaries`
- 每个 Sheet 的列名必须与数据库字段完全一致（id 列可省略，由数据库自增）

**方式 B：双文件（分别上传）**
- 用户分别选择 cities 文件和 salaries 文件
- 每个文件只含一个 Sheet，列名规范同上

### 列名规范

**cities Sheet 列名**：`city_name` | `year` | `base_min` | `base_max` | `rate`

**salaries Sheet 列名**：`employee_id` | `employee_name` | `month` | `salary_amount`

### 基础校验规则

| 字段 | 校验规则 |
|------|----------|
| city_name | 非空，text |
| year | 非空，4位数字字符串 |
| base_min / base_max | 非空，正整数，base_min < base_max |
| rate | 非空，0 < rate < 1 的浮点数 |
| employee_id | 非空，text |
| employee_name | 非空，text |
| month | 非空，6位数字字符串，格式 YYYYMM |
| salary_amount | 非空，正整数 |

上传完成后，页面显示：成功导入条数、跳过/失败条数及原因。

---

## 前端页面功能

### / 主页

- 页面核心：两个并排功能卡片
- **卡片一「数据上传」**：点击跳转 `/upload`，说明文字："上传城市社保标准与员工工资数据"
- **卡片二「结果查询」**：点击跳转 `/results`，说明文字："查看公司应缴社保公积金计算结果"

### /upload 数据上传与操作页

- **按钮一「上传数据」**：
  - 支持单文件（双 Sheet）或双文件上传
  - 解析 Excel，校验数据，批量写入 cities 和 salaries 表
  - 展示导入结果反馈（成功/失败条数及原因）
- **按钮二「执行计算并存储结果」**：
  - 触发核心计算逻辑
  - 先清空 results 表，再写入新结果
  - 展示执行状态（计算中 / 成功 / 失败）

### /results 结果查询与展示页

- 页面加载时自动从 results 表获取所有数据
- 用 Tailwind CSS 渲染结构清晰的表格
- 表头：员工工号 | 员工姓名 | 月均工资 | 缴费基数 | 公司应缴金额
- 若 results 表为空，展示空状态提示

---

## 开发任务清单（TodoList）

### 阶段一：环境搭建

- [ ] 1.1 初始化 Next.js 项目（App Router），集成 Tailwind CSS
- [ ] 1.2 安装依赖：`@supabase/supabase-js`、`xlsx`
- [ ] 1.3 配置 Supabase 环境变量（`.env.local`）：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] 1.4 创建 Supabase 客户端工具文件 `lib/supabase.ts`

### 阶段二：数据库初始化

- [ ] 2.1 在 Supabase 控制台创建 `cities` 表（按上述字段定义）
- [ ] 2.2 在 Supabase 控制台创建 `salaries` 表
- [ ] 2.3 在 Supabase 控制台创建 `results` 表（含 `employee_id` 字段）
- [ ] 2.4 确认三张表的 RLS（行级安全）策略，开发阶段可暂时关闭或设置允许匿名读写

### 阶段三：核心计算逻辑

- [ ] 3.1 编写计算函数 `lib/calculate.ts`，接收 `city_name` 参数，实现完整计算流程
- [ ] 3.2 编写 Next.js API Route `app/api/calculate/route.ts`，调用计算函数，处理清空+写入 results 表

### 阶段四：Excel 解析与上传逻辑

- [ ] 4.1 编写 Excel 解析工具 `lib/parseExcel.ts`，支持单文件双 Sheet 和双文件两种模式
- [ ] 4.2 实现数据校验逻辑（字段非空、类型、格式校验）
- [ ] 4.3 编写 Next.js API Route `app/api/upload/route.ts`，接收解析后数据，批量写入 cities 和 salaries 表，返回成功/失败统计

### 阶段五：前端页面开发

- [ ] 5.1 开发主页 `/`：两个功能卡片，样式用 Tailwind CSS
- [ ] 5.2 开发 `/upload` 页：文件选择器（支持单/双文件）、上传按钮、结果反馈区域、执行计算按钮、计算状态展示
- [ ] 5.3 开发 `/results` 页：自动加载数据、Tailwind 表格展示、空状态处理

### 阶段六：联调与测试

- [ ] 6.1 准备测试用 Excel 文件（含 cities 和 salaries 数据）
- [ ] 6.2 测试上传流程：单文件模式、双文件模式、异常数据校验
- [ ] 6.3 测试计算流程：验证月均工资、缴费基数、公司应缴金额计算结果正确性
- [ ] 6.4 测试结果展示页：数据正确渲染、空状态展示
- [ ] 6.5 检查重复执行计算时 results 表是否正确清空重写

---

## 关键约定

- 城市名通过参数传入，当前默认 `'佛山'`，不硬编码
- results 表每次计算前全量清空，确保数据为最新
- employee_id 作为员工唯一标识，避免同名混淆
- Excel 列名必须与数据库字段名完全一致（id 列除外）
