# Financial 数据库 Schema 说明

## 数据库概述

- **数据库类型**：SQLite
- **数据来源**：捷克银行数据（Banking System）
- **时间范围**：1993-1998 年
- **总记录数**：约 1,068,000 条
- **数据语言**：英文

---

## 表结构总览

| 表名 | 中文名 | 记录数 | 说明 |
|------|--------|--------|------|
| `account` | 账户信息 | 4,500 | 银行账户基本信息 |
| `client` | 客户信息 | 5,369 | 客户个人资料 |
| `disp` | 账户权限 | 5,369 | 客户与账户的关联关系 |
| `card` | 信用卡 | 892 | 信用卡信息 |
| `district` | 地区信息 | 77 | 地区统计信息 |
| `loan` | 贷款信息 | 682 | 贷款申请与状态 |
| `order` | 订单信息 | 6,471 | 银行订单/支付指令 |
| `trans` | 交易记录 | 1,056,320 | 所有交易流水 |

---

## 表关系图

```
┌─────────────┐     ┌─────────────┐
│  district   │────<│   account   │
│  (地区)      │     │  (账户)      │
└─────────────┘     └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
              ▼            ▼            ▼
        ┌─────────┐  ┌─────────┐  ┌─────────┐
        │   loan  │  │  order  │  │  trans  │
        │  (贷款) │  │  (订单) │  │ (交易)  │
        └─────────┘  └─────────┘  └─────────┘

┌─────────────┐     ┌─────────────┐
│   client    │────<│    disp     │
│  (客户)      │     │ (权限分配)  │
└─────────────┘     └──────┬──────┘
                           │
                     ┌─────┴─────┐
                     │           │
                     ▼           ▼
               ┌─────────┐  ┌─────────┐
               │  card   │  │ account │
               │ (信用卡) │  │ (账户)  │
               └─────────┘  └─────────┘
```

---

## 详细表结构

### 1. district（地区信息表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `district_id` | INTEGER | 地区唯一标识 | 1 |
| `A1` | TEXT | 地区代码 | "CZ-PRG" |
| `A2` | TEXT | 地区名称 | "Prague" |
| `A3` | TEXT | 所属区域 | "central Bohemia" |
| `A4` | INTEGER | 人口数 | 1205 |
| `A5` | INTEGER | 城市数量 | 9 |
| `A6` | INTEGER | 城市人口（千） | 1003 |
| `A7` | INTEGER | GDP（百万） | 30465 |
| `A8` | INTEGER | 平均薪资 | 12541 |
| `A9` | INTEGER | 失业率（%） | 3.37 |
| `A10` | INTEGER | 犯罪率（每千人） | 45 |
| `A11-A16` | INTEGER | 其他统计指标 | - |

**常用查询**：
- 查找地区平均薪资排名
- 查找失业率最高的地区
- 按地区统计客户数量

---

### 2. account（账户信息表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `account_id` | INTEGER | 账户唯一标识 | 1 |
| `district_id` | INTEGER | 开户地区（外键） | 1 |
| `frequency` | TEXT | 结算频率 | "monthly" |
| `date` | INTEGER | 开户日期（YYYYMMDD） | 19930101 |

**常用查询**：
- 统计各地区账户数量
- 按时间统计新增账户
- 查找某地区的账户列表

---

### 3. client（客户信息表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `client_id` | INTEGER | 客户唯一标识 | 1 |
| `gender` | TEXT | 性别 | "M" 或 "F" |
| `birth_date` | TEXT | 出生日期 | "19700101" |
| `district_id` | INTEGER | 居住地区（外键） | 1 |

**常用查询**：
- 统计男女客户比例
- 按年龄段统计客户
- 查找某地区的客户

---

### 4. disp（账户权限分配表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `disp_id` | INTEGER | 分配记录ID | 1 |
| `client_id` | INTEGER | 客户ID（外键） | 1 |
| `account_id` | INTEGER | 账户ID（外键） | 1 |
| `type` | TEXT | 权限类型 | "OWNER" 或 "DISPONENT" |

**权限类型说明**：
- `OWNER`：账户所有者（主账户持有人）
- `DISPONENT`：授权操作人（副账户持有人）

**常用查询**：
- 查找某账户的所有持有人
- 统计客户拥有的账户数量

---

### 5. card（信用卡信息表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `card_id` | INTEGER | 卡片ID | 1 |
| `disp_id` | INTEGER | 账户权限ID（外键） | 1 |
| `type` | TEXT | 卡片类型 | "classic" |
| `issued` | TEXT | 发卡日期 | "19930728" |

**卡片类型**：
- `classic`：经典卡
- `gold`：金卡
- `junior`：青年卡

**常用查询**：
- 统计各类型卡片数量
- 按时间统计发卡量

---

### 6. loan（贷款信息表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `loan_id` | INTEGER | 贷款ID | 1 |
| `account_id` | INTEGER | 账户ID（外键） | 1 |
| `date` | INTEGER | 贷款发放日期 | 19930707 |
| `amount` | INTEGER | 贷款金额 | 96396 |
| `duration` | INTEGER | 贷款期限（月） | 24 |
| `payments` | DECIMAL | 月还款额 | 4016.5 |
| `status` | TEXT | 贷款状态 | "A" |

**贷款状态说明**：
- `A`：合同执行中，还款正常
- `B`：合同已结束，账户已关闭
- `C`：合同执行中，但账户有欠款
- `D`：合同已执行完毕，无欠款

**常用查询**：
- 统计各状态贷款数量
- 计算平均贷款利率
- 按期限分组统计

---

### 7. order（银行订单表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `order_id` | INTEGER | 订单ID | 1 |
| `account_id` | INTEGER | 账户ID（外键） | 1 |
| `bank_to` | TEXT | 目标银行代码 | "AB" |
| `account_to` | TEXT | 目标账户 | "123-456-789" |
| `date` | INTEGER | 订单日期 | 19930707 |
| `amount` | DECIMAL | 订单金额 | 1212.18 |
| `type` | TEXT | 订单类型 | "debit" |

**订单类型**：
- `debit`：扣款
- `credit`：存款

**常用查询**：
- 统计各银行的转账金额
- 按月统计订单数量

---

### 8. trans（交易记录表）

| 字段名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `trans_id` | INTEGER | 交易ID | 1 |
| `account_id` | INTEGER | 账户ID（外键） | 1 |
| `date` | INTEGER | 交易日期 | 19930707 |
| `type` | TEXT | 交易类型 | "credit" |
| `operation` | TEXT | 操作类型 | "credit in cash" |
| `amount` | DECIMAL | 交易金额 | 3000.0 |
| `balance` | DECIMAL | 交易后余额 | 12000.0 |
| `k_symbol` | TEXT | 备注符号 | "household" |
| `bank` | TEXT | 对方银行 | "CD" |
| `account` | TEXT | 对方账户 | "123456" |

**交易类型**：
- `credit`：存款/入账
- `debit`：取款/扣款

**操作类型**：
- `credit in cash`：现金存款
- `withdrawal in cash`：现金取款
- `credit card withdrawal`：信用卡取现
- `collection from another bank`：他行转入

**常用查询**：
- 统计账户总交易额
- 按月统计交易趋势
- 查找异常交易

---

## 常用查询示例

### 1. 各地区客户数量
```sql
SELECT d.A2 as region, COUNT(c.client_id) as client_count
FROM district d
LEFT JOIN client c ON d.district_id = c.district_id
GROUP BY d.district_id
ORDER BY client_count DESC;
```

### 2. 按性别统计客户
```sql
SELECT gender, COUNT(*) as count
FROM client
GROUP BY gender;
```

### 3. 各状态贷款统计
```sql
SELECT status, COUNT(*) as loan_count, AVG(amount) as avg_amount
FROM loan
GROUP BY status;
```

### 4. 账户交易总额
```sql
SELECT SUM(amount) as total_amount
FROM trans
WHERE type = 'credit';
```

### 5. 各地区平均薪资排名
```sql
SELECT A2 as region, A8 as avg_salary
FROM district
ORDER BY A8 DESC;
```

---

## 数据字典

### 地区代码（A1）
| 代码 | 地区 |
|------|------|
| CZ-PRG | Prague |
| CZ-STC | Central Bohemia |
| CZ-SDC | South Bohemia |

### 性别代码
| 代码 | 说明 |
|------|------|
| M | 男性 (Male) |
| F | 女性 (Female) |

### 贷款状态
| 代码 | 说明 |
|------|------|
| A | 执行中，正常还款 |
| B | 已结束，已关闭 |
| C | 执行中，有欠款 |
| D | 已完成，无欠款 |

---

## 注意事项

1. **日期格式**：所有日期字段使用 `YYYYMMDD` 整数格式
2. **金额单位**：通常为该国货币最小单位（如 Czech Koruna 分）
3. **外键关系**：
   - `account.district_id` → `district.district_id`
   - `client.district_id` → `district.district_id`
   - `loan.account_id` → `account.account_id`
   - `trans.account_id` → `account.account_id`
   - `disp.client_id` → `client.client_id`
   - `disp.account_id` → `account.account_id`
   - `card.disp_id` → `disp.disp_id`
