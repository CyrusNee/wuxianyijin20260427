# 五险一金计算器

一个简洁高效的社保费用计算管理平台，帮助企业快速计算员工社保公积金公司应缴金额。

## 功能特点

- **数据上传**：支持上传城市社保标准和员工工资数据（Excel 格式）
- **智能计算**：自动计算员工年度月均工资、缴费基数及公司应缴金额
- **结果导出**：支持导出计算结果为 CSV 或 Excel 格式
- **城市搜索**：支持按城市名称或拼音首字母快速搜索

## 技术栈

- **前端框架**：Next.js (App Router)
- **UI 样式**：Tailwind CSS
- **数据库**：Supabase (PostgreSQL)
- **Excel 处理**：xlsx (SheetJS)

## 文件格式

### cities.xlsx（城市社保标准）

| 字段 | 类型 | 说明 |
|------|------|------|
| city_name | text | 城市名称 |
| year | text | 年份（如 2025） |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例 |

### salaries.xlsx（员工工资数据）

| 字段 | 类型 | 说明 |
|------|------|------|
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份（YYYYMM） |
| salary_amount | int | 月工资金额 |

## 计算规则

1. 按员工年度月平均工资计算
2. 缴费基数范围：城市标准上下限
3. 若月均工资低于下限，则缴费基数 = 下限
4. 若月均工资高于上限，则缴费基数 = 上限
5. 公司应缴金额 = 缴费基数 × 费率
6. 每次计算前会清空历史结果

## 本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
# 创建 .env.local 文件，添加以下内容：
# NEXT_PUBLIC_SUPABASE_URL=你的Supabase项目URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase ANON KEY

# 启动开发服务器
npm run dev
```

## 项目结构

```
app/
├── app/
│   ├── page.tsx          # 首页
│   ├── upload/page.tsx   # 数据上传页
│   ├── results/page.tsx # 结果展示页
│   └── api/
│       ├── upload/      # 上传接口
│       └── calculate/  # 计算接口
├── lib/
│   ├── supabase.ts      # Supabase 客户端
│   ├── calculate.ts     # 计算逻辑
│   └── parseExcel.ts    # Excel 解析工具
```

## 数据库表

- **cities**：城市社保标准表
- **salaries**：员工工资表
- **results**：计算结果表

详细字段说明请参考 CLAUDE.md。
