"""
Generate synthetic ecommerce data matching PRD schema.
Output: backend/data/orders.csv, order_details.csv, sales_targets.csv
Zero external dependencies (only Python stdlib).
"""
import csv
import os
import random
from datetime import datetime, timedelta

# ===== Configuration =====
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')
NUM_ORDERS = 40000
ORDER_DETAILS_PER_ORDER_MIN = 3
ORDER_DETAILS_PER_ORDER_MAX = 5

random.seed(42)

# ===== Data Definitions =====
CUSTOMERS = [
    ("CUST_00001", "张伟"), ("CUST_00002", "王芳"), ("CUST_00003", "李娜"),
    ("CUST_00004", "刘强"), ("CUST_00005", "陈静"), ("CUST_00006", "杨洋"),
    ("CUST_00007", "赵磊"), ("CUST_00008", "黄丽"), ("CUST_00009", "周涛"),
    ("CUST_00010", "吴敏"), ("CUST_00011", "徐峰"), ("CUST_00012", "孙悦"),
    ("CUST_00013", "马超"), ("CUST_00014", "朱虹"), ("CUST_00015", "胡波"),
    ("CUST_00016", "郭明"), ("CUST_00017", "林芳"), ("CUST_00018", "何萍"),
    ("CUST_00019", "高飞"), ("CUST_00020", "罗琳"), ("CUST_00021", "梁海"),
    ("CUST_00022", "宋涛"), ("CUST_00023", "唐峰"), ("CUST_00024", "韩梅"),
    ("CUST_00025", "曹雪"), ("CUST_00026", "邓伟"), ("CUST_00027", "彭丹"),
    ("CUST_00028", "冯霞"), ("CUST_00029", "董洁"), ("CUST_00030", "程亮"),
    ("CUST_00031", "蔡琴"), ("CUST_00032", "袁媛"), ("CUST_00033", "田雷"),
    ("CUST_00034", "石磊"), ("CUST_00035", "叶青"), ("CUST_00036", "谭强"),
    ("CUST_00037", "苏婷"), ("CUST_00038", "卢浩"), ("CUST_00039", "蒋敏"),
    ("CUST_00040", "范华"), ("CUST_00041", "汪霞"), ("CUST_00042", "廖杰"),
    ("CUST_00043", "方芳"), ("CUST_00044", "潘毅"), ("CUST_00045", "夏雨"),
    ("CUST_00046", "戴军"), ("CUST_00047", "任洁"), ("CUST_00048", "龙涛"),
    ("CUST_00049", "薛梅"), ("CUST_00050", "贺斌"),
]

REGIONS = ['华东', '华南', '华北', '西南', '西北']
REGION_WEIGHTS = [0.32, 0.24, 0.22, 0.14, 0.08]

PAYMENT_METHODS = ['支付宝', '微信支付', '银行卡', '货到付款']
PAYMENT_WEIGHTS = [0.45, 0.35, 0.12, 0.08]

ORDER_STATUSES = ['已完成', '待发货', '配送中', '已退款', '已取消']
ORDER_STATUS_WEIGHTS = [0.72, 0.12, 0.10, 0.03, 0.03]

SALES_PERSONS = ['赵天宇', '钱佳美', '孙浩然', '李明玉', '周慧颖']

# 150+ products across 5 categories
PRODUCTS = []

# 1. 电子产品 (Electronics) - 35 products
ELECTRONICS = [
    ("PROD_EL_001", "华为Mate60手机", 5999, 6999),
    ("PROD_EL_002", "华为Pura70手机", 4999, 5999),
    ("PROD_EL_003", "苹果iPhone16手机", 6999, 8999),
    ("PROD_EL_004", "苹果iPhone15手机", 4999, 5999),
    ("PROD_EL_005", "小米14手机", 3999, 4999),
    ("PROD_EL_006", "OPPO Find X7手机", 3999, 4999),
    ("PROD_EL_007", "vivo X100手机", 3499, 4499),
    ("PROD_EL_008", "三星S24手机", 5999, 6999),
    ("PROD_EL_009", "苹果iPad Air平板", 3999, 4999),
    ("PROD_EL_010", "华为MatePad平板", 2999, 3999),
    ("PROD_EL_011", "小米平板6", 1999, 2499),
    ("PROD_EL_012", "苹果MacBook Air", 7999, 9999),
    ("PROD_EL_013", "华为MateBook笔记本", 4999, 6999),
    ("PROD_EL_014", "联想ThinkPad笔记本", 5999, 8999),
    ("PROD_EL_015", "苹果AirPods Pro", 1799, 1999),
    ("PROD_EL_016", "华为FreeBuds耳机", 899, 1299),
    ("PROD_EL_017", "索尼WH-1000XM5耳机", 2499, 2999),
    ("PROD_EL_018", "小米Redmi耳机", 199, 399),
    ("PROD_EL_019", "华为智能手表GT4", 1299, 1699),
    ("PROD_EL_020", "苹果Watch S9手表", 2999, 3499),
    ("PROD_EL_021", "小米手环9", 249, 299),
    ("PROD_EL_022", "戴尔27寸显示器", 1999, 2999),
    ("PROD_EL_023", "华硕ROG游戏本", 8999, 12999),
    ("PROD_EL_024", "罗技G Pro鼠标", 399, 599),
    ("PROD_EL_025", "樱桃MX机械键盘", 599, 899),
    ("PROD_EL_026", "小米移动电源20000mAh", 149, 199),
    ("PROD_EL_027", "华为路由器AX3", 299, 399),
    ("PROD_EL_028", "小米盒子4S", 299, 349),
    ("PROD_EL_029", "索尼PS5游戏机", 3999, 4499),
    ("PROD_EL_030", "任天堂Switch游戏机", 1999, 2499),
    ("PROD_EL_031", "三星990PRO固态盘1TB", 899, 1199),
    ("PROD_EL_032", "西部数据移动硬盘2TB", 499, 599),
    ("PROD_EL_033", "佳能EOS R50相机", 4999, 5999),
    ("PROD_EL_034", "大疆Mini 4 Pro无人机", 4999, 5999),
    ("PROD_EL_035", "极米Z7X投影仪", 2999, 3499),
]

# 2. 服装服饰 (Clothing) - 35 products
CLOTHING = [
    ("PROD_CL_001", "纯棉休闲T恤", 79, 129),
    ("PROD_CL_002", "商务修身衬衫", 199, 299),
    ("PROD_CL_003", "男士牛仔裤", 259, 399),
    ("PROD_CL_004", "女士连衣裙", 199, 499),
    ("PROD_CL_005", "运动休闲卫衣", 159, 299),
    ("PROD_CL_006", "轻薄羽绒服", 399, 699),
    ("PROD_CL_007", "羊毛大衣", 599, 1299),
    ("PROD_CL_008", "透气运动鞋", 299, 599),
    ("PROD_CL_009", "休闲帆布鞋", 129, 199),
    ("PROD_CL_010", "真皮商务鞋", 399, 899),
    ("PROD_CL_011", "运动跑鞋", 399, 799),
    ("PROD_CL_012", "女士高跟鞋", 199, 499),
    ("PROD_CL_013", "真皮手提包", 399, 999),
    ("PROD_CL_014", "双肩背包", 199, 399),
    ("PROD_CL_015", "真皮钱包", 199, 399),
    ("PROD_CL_016", "羊绒围巾", 199, 399),
    ("PROD_CL_017", "真丝丝巾", 99, 299),
    ("PROD_CL_018", "棒球帽", 59, 99),
    ("PROD_CL_019", "保暖手套", 49, 89),
    ("PROD_CL_020", "纯棉袜子(3双装)", 29, 49),
    ("PROD_CL_021", "真皮腰带", 129, 299),
    ("PROD_CL_022", "运动短裤", 99, 199),
    ("PROD_CL_023", "瑜伽裤", 129, 249),
    ("PROD_CL_024", "泳衣套装", 149, 299),
    ("PROD_CL_025", "冲锋衣", 399, 899),
    ("PROD_CL_026", "防晒衣", 99, 199),
    ("PROD_CL_027", "儿童运动鞋", 199, 399),
    ("PROD_CL_028", "亲子装套装", 199, 399),
    ("PROD_CL_029", "睡衣套装", 129, 299),
    ("PROD_CL_030", "丝绸睡裙", 199, 399),
    ("PROD_CL_031", "POLO衫", 149, 259),
    ("PROD_CL_032", "卡其裤", 199, 349),
    ("PROD_CL_033", "西服套装", 699, 1499),
    ("PROD_CL_034", "马甲背心", 99, 199),
    ("PROD_CL_035", "打底裤", 49, 89),
]

# 3. 家居用品 (Home) - 35 products
HOME = [
    ("PROD_HM_001", "纯棉四件套", 299, 599),
    ("PROD_HM_002", "蚕丝被", 399, 899),
    ("PROD_HM_003", "记忆棉枕头", 99, 299),
    ("PROD_HM_004", "羽绒被", 499, 999),
    ("PROD_HM_005", "空调被", 129, 249),
    ("PROD_HM_006", "环保窗帘", 149, 399),
    ("PROD_HM_007", "全屋地毯", 199, 599),
    ("PROD_HM_008", "智能垃圾桶", 199, 399),
    ("PROD_HM_009", "加湿器", 99, 299),
    ("PROD_HM_010", "空气净化器", 999, 2999),
    ("PROD_HM_011", "扫地机器人", 1999, 3999),
    ("PROD_HM_012", "吸尘器", 699, 1999),
    ("PROD_HM_013", "电风扇", 199, 499),
    ("PROD_HM_014", "取暖器", 299, 599),
    ("PROD_HM_015", "智能门锁", 999, 1999),
    ("PROD_HM_016", "智能摄像头", 199, 499),
    ("PROD_HM_017", "智能音箱", 199, 399),
    ("PROD_HM_018", "LED台灯", 99, 299),
    ("PROD_HM_019", "插座排插", 29, 79),
    ("PROD_HM_020", "不锈钢锅具套装", 299, 699),
    ("PROD_HM_021", "不粘锅炒锅", 129, 299),
    ("PROD_HM_022", "陶瓷餐具套装", 99, 299),
    ("PROD_HM_023", "玻璃水杯(6只装)", 49, 99),
    ("PROD_HM_024", "保温壶", 79, 199),
    ("PROD_HM_025", "收纳箱(3只装)", 69, 149),
    ("PROD_HM_026", "衣架(10只装)", 19, 39),
    ("PROD_HM_027", "鞋柜", 199, 499),
    ("PROD_HM_028", "书架", 149, 399),
    ("PROD_HM_029", "懒人沙发", 299, 599),
    ("PROD_HM_030", "吊灯", 199, 499),
    ("PROD_HM_031", "香薰机", 79, 199),
    ("PROD_HM_032", "灭火器家庭装", 59, 99),
    ("PROD_HM_033", "急救包", 49, 99),
    ("PROD_HM_034", "浴室防滑垫", 29, 69),
    ("PROD_HM_035", "智能马桶盖", 1999, 3999),
]

# 4. 食品饮料 (Food & Drink) - 30 products
FOOD = [
    ("PROD_FD_001", "坚果礼盒500g", 69, 129),
    ("PROD_FD_002", "每日坚果30包", 89, 149),
    ("PROD_FD_003", "有机红枣500g", 29, 49),
    ("PROD_FD_004", "特级枸杞250g", 39, 69),
    ("PROD_FD_005", "龙井绿茶礼盒", 99, 299),
    ("PROD_FD_006", "普洱茶饼357g", 99, 399),
    ("PROD_FD_007", "武夷岩茶礼盒", 199, 599),
    ("PROD_FD_008", "进口咖啡豆500g", 79, 199),
    ("PROD_FD_009", "挂耳咖啡20包", 49, 89),
    ("PROD_FD_010", "蜂蜜500g", 49, 99),
    ("PROD_FD_011", "黑巧克力礼盒", 69, 149),
    ("PROD_FD_012", "有机牛奶250ml×24", 59, 89),
    ("PROD_FD_013", "酸奶菌粉12包", 29, 49),
    ("PROD_FD_014", "手工曲奇饼干礼盒", 49, 99),
    ("PROD_FD_015", "海苔零食大礼包", 39, 79),
    ("PROD_FD_016", "即食燕窝礼盒", 199, 499),
    ("PROD_FD_017", "阿胶糕礼盒", 129, 299),
    ("PROD_FD_018", "五谷杂粮礼盒5kg", 49, 99),
    ("PROD_FD_019", "有机大米5kg", 39, 69),
    ("PROD_FD_020", "山茶油1L", 79, 149),
    ("PROD_FD_021", "酱油蚝油礼盒", 49, 89),
    ("PROD_FD_022", "辣酱4瓶装", 39, 69),
    ("PROD_FD_023", "方便面整箱12桶", 29, 49),
    ("PROD_FD_024", "火腿肠30支装", 39, 59),
    ("PROD_FD_025", "矿泉水500ml×24", 19, 29),
    ("PROD_FD_026", "可乐整箱12罐", 29, 39),
    ("PROD_FD_027", "果汁饮料1L×6", 39, 59),
    ("PROD_FD_028", "啤酒整箱12罐", 49, 79),
    ("PROD_FD_029", "红酒礼盒装", 129, 399),
    ("PROD_FD_030", "白酒礼盒500ml", 199, 899),
]

# 5. 办公用品 (Office) - 30 products
OFFICE = [
    ("PROD_OF_001", "A4打印纸5包箱", 89, 129),
    ("PROD_OF_002", "激光打印机", 899, 1999),
    ("PROD_OF_003", "墨盒套装", 199, 399),
    ("PROD_OF_004", "办公座椅人体工学椅", 699, 1999),
    ("PROD_OF_005", "升降桌电动", 1499, 2999),
    ("PROD_OF_006", "桌面收纳架", 29, 79),
    ("PROD_OF_007", "文件夹(10只装)", 19, 39),
    ("PROD_OF_008", "档案盒(10只装)", 29, 59),
    ("PROD_OF_009", "中性笔(20只装)", 19, 39),
    ("PROD_OF_010", "钢笔礼盒", 99, 299),
    ("PROD_OF_011", "荧光笔(5色装)", 15, 29),
    ("PROD_OF_012", "笔记本A5(5本装)", 29, 59),
    ("PROD_OF_013", "活页笔记本B5", 19, 39),
    ("PROD_OF_014", "订书机套装", 19, 39),
    ("PROD_OF_015", "胶带座套装", 15, 29),
    ("PROD_OF_016", "碎纸机", 299, 599),
    ("PROD_OF_017", "装订机", 199, 499),
    ("PROD_OF_018", "过塑机", 199, 399),
    ("PROD_OF_019", "投影仪", 1999, 4999),
    ("PROD_OF_020", "白板90×150cm", 199, 399),
    ("PROD_OF_021", "白板笔套装(8色)", 29, 49),
    ("PROD_OF_022", "计算器", 29, 79),
    ("PROD_OF_023", "印章定制", 19, 49),
    ("PROD_OF_024", "名片盒", 15, 29),
    ("PROD_OF_025", "桌面台历", 19, 39),
    ("PROD_OF_026", "电话耳机", 99, 299),
    ("PROD_OF_027", "会议麦克风", 199, 599),
    ("PROD_OF_028", "USB集线器", 29, 79),
    ("PROD_OF_029", "笔记本电脑支架", 49, 129),
    ("PROD_OF_030", "桌面垃圾桶", 15, 29),
]

def build_products():
    all_products = []
    for cat in [ELECTRONICS, CLOTHING, HOME, FOOD, OFFICE]:
        all_products.extend(cat)
    return all_products

PRODUCTS = build_products()
assert len(PRODUCTS) >= 150, f"Need 150+ products, got {len(PRODUCTS)}"
PRODUCT_WEIGHTS = []
for pid, name, price_low, price_high in PRODUCTS:
    # Give higher weight to cheaper products (they sell more)
    avg = (price_low + price_high) / 2
    w = max(1, int(5000 / (avg + 100)))
    PRODUCT_WEIGHTS.append(w)

def weighted_choice(items, weights):
    total = sum(weights)
    r = random.uniform(0, total)
    upto = 0
    for it, w in zip(items, weights):
        upto += w
        if r <= upto:
            return it
    return items[-1]

def generate_order_date():
    """Generate a date in 2024 with Q4 having higher density."""
    month = random.choices(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        weights=[8, 8, 9, 9, 10, 10, 11, 12, 13, 15, 16, 17],
        k=1
    )[0]
    day = random.randint(1, [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1])
    return f"2024-{month:02d}-{day:02d}"

def generate_sales_targets():
    """Generate sales_targets: 5 regions × 12 months."""
    rows = []
    for region in REGIONS:
        for month in range(1, 13):
            base = random.randint(800, 1200)
            # Q4 higher targets
            if month >= 10:
                base = int(base * 1.3)
            target = base * 1000
            person = random.choice(SALES_PERSONS)
            rows.append([f"2024-{month:02d}", 2024, region, person, target])
    return rows

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print("[Generate] Step 1/5: Generating orders...", flush=True)
    orders = []
    for i in range(NUM_ORDERS):
        order_id = f"ORDER_{i + 1:05d}"
        order_date = generate_order_date()
        cust_id, cust_name = random.choice(CUSTOMERS)
        region = random.choices(REGIONS, weights=REGION_WEIGHTS, k=1)[0]
        payment = random.choices(PAYMENT_METHODS, weights=PAYMENT_WEIGHTS, k=1)[0]
        status = random.choices(ORDER_STATUSES, weights=ORDER_STATUS_WEIGHTS, k=1)[0]
        orders.append([order_id, order_date, cust_id, cust_name, region, payment, status])
        if (i + 1) % 5000 == 0:
            print(f"  orders: {i+1}/{NUM_ORDERS}", flush=True)

    print("[Generate] Step 2/5: Generating order_details...", flush=True)
    detail_count = 0
    target_details = NUM_ORDERS * 4  # ~average 4 per order
    detail_rows = []
    for i, order in enumerate(orders):
        order_id = order[0]
        num_items = random.randint(ORDER_DETAILS_PER_ORDER_MIN, ORDER_DETAILS_PER_ORDER_MAX)
        for j in range(num_items):
            pid, pname, pprice_low, pprice_high = weighted_choice(PRODUCTS, PRODUCT_WEIGHTS)
            qty = random.randint(1, 5)
            unit_price = round(random.uniform(pprice_low, pprice_high), 2)
            discount = round(random.uniform(0, 0.15), 2)
            total = round(qty * unit_price * (1 - discount), 2)
            detail_rows.append([order_id, pid, pname, qty, unit_price, discount, total])
            detail_count += 1
        if (i + 1) % 5000 == 0:
            print(f"  order_details: ~{detail_count} rows (from {i+1} orders)", flush=True)

    print("[Generate] Step 3/5: Generating sales_targets...", flush=True)
    targets = generate_sales_targets()
    print(f"  sales_targets: {len(targets)} rows", flush=True)

    print("[Generate] Step 4/5: Writing CSV files...", flush=True)

    orders_path = os.path.join(OUTPUT_DIR, 'orders.csv')
    with open(orders_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['OrderID', 'OrderDate', 'CustomerID', 'CustomerName', 'Region', 'PaymentMethod', 'OrderStatus'])
        writer.writerows(orders)
    print(f"  wrote {len(orders)} rows → {orders_path}", flush=True)

    details_path = os.path.join(OUTPUT_DIR, 'order_details.csv')
    with open(details_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['OrderID', 'ProductID', 'ProductName', 'Quantity', 'UnitPrice', 'Discount', 'TotalAmount'])
        writer.writerows(detail_rows)
    print(f"  wrote {len(detail_rows)} rows → {details_path}", flush=True)

    targets_path = os.path.join(OUTPUT_DIR, 'sales_targets.csv')
    with open(targets_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Month', 'Year', 'Region', 'SalesPerson', 'TargetAmount'])
        writer.writerows(targets)
    print(f"  wrote {len(targets)} rows → {targets_path}", flush=True)

    print(f"\n[Generate] Step 5/5: Summary", flush=True)
    print(f"  orders:         {len(orders):,}", flush=True)
    print(f"  order_details:  {len(detail_rows):,}", flush=True)
    print(f"  sales_targets:  {len(targets):,}", flush=True)
    print(f"  total:          {len(orders) + len(detail_rows) + len(targets):,}", flush=True)
    print("[Generate] Done.", flush=True)

if __name__ == '__main__':
    main()
