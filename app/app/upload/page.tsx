"use client";

import { useState } from "react";
import Link from "next/link";

// 获取城市拼音首字母缩写
function getPinyinAbbr(city: string): string {
  const pinyinMap: Record<string, string> = {
    "北京": "BJ", "上海": "SH", "天津": "TJ", "重庆": "CQ",
    "广州": "GZ", "深圳": "SZ", "佛山": "FS", "东莞": "DG", "珠海": "ZH", "中山": "ZS", "惠州": "HZ", "江门": "JM", "湛江": "ZJ", "茂名": "MM", "肇庆": "ZQ", "汕头": "ST", "韶关": "SG", "梅州": "MZ", "汕尾": "SW", "河源": "HY", "阳江": "YJ", "清远": "QY", "潮州": "CZ", "揭阳": "JY", "云浮": "YF",
    "杭州": "HZ", "宁波": "NB", "温州": "WZ", "嘉兴": "JX", "湖州": "HU", "绍兴": "SX", "金华": "JH", "衢州": "QZ", "舟山": "ZS", "台州": "TZ", "丽水": "LS",
    "南京": "NJ", "苏州": "SZ", "无锡": "WX", "常州": "CZ", "南通": "NT", "徐州": "XZ", "盐城": "YC", "扬州": "YZ", "镇江": "ZJ", "泰州": "TZ", "连云港": "LYG", "淮安": "HA", "宿迁": "SQ",
    "成都": "CD", "绵阳": "MY", "德阳": "DY", "南充": "NC", "宜宾": "YB", "自贡": "ZG", "攀枝花": "PZH", "泸州": "LZ", "广元": "GY", "遂宁": "SN", "内江": "NJ", "乐山": "LS", "资阳": "ZY", "眉山": "MS", "达州": "DZ", "巴中": "BZ", "广安": "GA", "凉山": "LS", "甘孜": "GZ", "阿坝": "AB",
    "武汉": "WH", "宜昌": "YC", "襄阳": "XY", "荆州": "JZ", "黄石": "HS", "十堰": "SY", "孝感": "XG", "黄冈": "HG", "咸宁": "XN", "鄂州": "EZ", "随州": "SZ", "荆门": "JM", "恩施": "ES", "天门": "TM", "仙桃": "XT", "潜江": "QJ",
    "西安": "XA", "宝鸡": "BJ", "咸阳": "XY", "铜川": "TC", "渭南": "WN", "延安": "YA", "汉中": "HZ", "榆林": "YL", "安康": "AK", "商洛": "SL",
    "长沙": "CS", "株洲": "ZZ", "湘潭": "XT", "衡阳": "HY", "邵阳": "SY", "岳阳": "YY", "常德": "CD", "张家界": "ZJJ", "益阳": "YY", "郴州": "CZ", "永州": "YZ", "怀化": "HH", "娄底": "LD", "湘西": "XX",
    "郑州": "ZZ", "开封": "KF", "洛阳": "LY", "平顶山": "PDS", "安阳": "AY", "鹤壁": "HB", "新乡": "XX", "焦作": "JZ", "濮阳": "PY", "许昌": "XC", "漯河": "LH", "三门峡": "SMX", "南阳": "NY", "商丘": "SQ", "信阳": "XY", "周口": "ZK", "驻马店": "ZMD",
    "济南": "JN", "青岛": "QD", "烟台": "YT", "威海": "WH", "潍坊": "WF", "淄博": "ZB", "枣庄": "ZZ", "东营": "DY", "济宁": "JN", "泰安": "TA", "日照": "RZ", "莱芜": "LW", "临沂": "LY", "德州": "DZ", "聊城": "LC", "滨州": "BZ", "菏泽": "HZ",
    "石家庄": "SJZ", "唐山": "TS", "秦皇岛": "QHD", "邯郸": "HD", "邢台": "XT", "保定": "BD", "张家口": "ZJK", "承德": "CD", "沧州": "CZ", "廊坊": "LF", "衡水": "HS",
    "南昌": "NC", "景德镇": "JDZ", "萍乡": "PX", "九江": "JJ", "新余": "XY", "赣州": "GZ", "吉安": "JA", "宜春": "YC", "抚州": "FZ", "上饶": "SR",
    "福州": "FZ", "厦门": "XM", "泉州": "QZ", "漳州": "ZZ", "莆田": "PT", "宁德": "ND", "三明": "SM", "南平": "NP", "龙岩": "LY",
    "昆明": "KM", "曲靖": "QJ", "玉溪": "YX", "保山": "BS", "昭通": "ZT", "丽江": "LJ", "普洱": "PE", "临沧": "LC", "楚雄": "CX", "红河": "HH", "文山": "WS", "西双版纳": "XSBN", "大理": "DL", "德宏": "DH", "怒江": "NJ", "迪庆": "DQ",
    "贵阳": "GY", "六盘水": "LPS", "遵义": "ZY", "安顺": "AS", "毕节": "BJ", "铜仁": "TR", "黔西南": "QXN", "黔东南": "QDN", "黔南": "QN",
    "南宁": "NN", "柳州": "LZ", "桂林": "GL", "梧州": "WZ", "北海": "BH", "防城港": "FCG", "钦州": "QZ", "贵港": "GG", "玉林": "YL", "百色": "BS", "贺州": "HZ", "河池": "HC", "来宾": "LB", "崇左": "CZ",
    "哈尔滨": "HEB", "齐齐哈尔": "QQHE", "牡丹江": "MDJ", "佳木斯": "JMS", "大庆": "DQ", "伊春": "YC", "鸡西": "JX", "鹤岗": "HG", "双鸭山": "SYS", "七台河": "QTH", "绥化": "SH", "黑河": "HH", "大兴安岭": "DXAL",
    "长春": "CC", "吉林": "JL", "四平": "SP", "辽源": "LY", "通化": "TH", "白山": "BS", "松原": "SY", "白城": "BC",
    "沈阳": "SY", "大连": "DL", "鞍山": "AS", "抚顺": "FS", "本溪": "BX", "丹东": "DD", "锦州": "JZ", "营口": "YK", "阜新": "FX", "辽阳": "LY", "盘锦": "PJ", "铁岭": "TL", "朝阳": "CY", "葫芦岛": "HLD",
    "太原": "TY", "大同": "DT", "阳泉": "YQ", "长治": "CZ", "晋城": "JC", "朔州": "SZ", "晋中": "JZ", "运城": "YC", "忻州": "XZ", "临汾": "LF", "吕梁": "LL",
    "兰州": "LZ", "嘉峪关": "JYG", "金昌": "JC", "白银": "BY", "天水": "TS", "武威": "WW", "张掖": "ZY", "平凉": "PL", "酒泉": "JQ", "庆阳": "QY", "定西": "DX", "陇南": "LN", "临夏": "LX", "甘南": "GN",
    "乌鲁木齐": "WLMQ", "克拉玛依": "KLMY", "吐鲁番": "TLF", "哈密": "HM", "和田": "HT", "阿克苏": "AKS", "喀什": "KS", "克孜勒苏": "KZLS", "巴音郭楞": "BYGL", "昌吉": "CJ", "博尔塔拉": "BETL", "伊犁": "YL", "塔城": "TC", "阿勒泰": "ALT",
    "呼和浩特": "HHHT", "包头": "BT", "乌海": "WH", "赤峰": "CF", "通辽": "TL", "鄂尔多斯": "EEDS", "呼伦贝尔": "HLBE", "巴彦淖尔": "BYNE", "乌兰察布": "WLCB", "兴安": "XA", "锡林郭勒": "XLGL", "阿拉善": "ALS",
    "海口": "HK", "三亚": "SY", "三沙": "SS", "儋州": "DZ",
    "拉萨": "LS", "日喀则": "RKZ", "昌都": "CD", "林芝": "LZ", "山南": "SN", "那曲": "NQ", "阿里": "AL",
  };
  return pinyinMap[city] || city;
}

// 城市列表（直辖市 + 全国主要城市）
const allCities = [
  // 直辖市
  "北京", "上海", "天津", "重庆",
  // 省会及主要城市
  "广州", "深圳", "佛山", "东莞", "珠海", "中山", "惠州", "江门", "湛江", "茂名", "肇庆", "汕头", "韶关", "梅州", "汕尾", "河源", "阳江", "清远", "潮州", "揭阳", "云浮",
  "杭州", "宁波", "温州", "嘉兴", "湖州", "绍兴", "金华", "衢州", "舟山", "台州", "丽水",
  "南京", "苏州", "无锡", "常州", "南通", "徐州", "盐城", "扬州", "镇江", "泰州", "连云港", "淮安", "宿迁",
  "成都", "绵阳", "德阳", "南充", "宜宾", "自贡", "攀枝花", "泸州", "广元", "遂宁", "内江", "乐山", "资阳", "眉山", "达州", "巴中", "广安", "凉山", "甘孜", "阿坝",
  "武汉", "宜昌", "襄阳", "荆州", "黄石", "十堰", "孝感", "黄冈", "咸宁", "鄂州", "随州", "荆门", "恩施", "天门", "仙桃", "潜江",
  "西安", "宝鸡", "咸阳", "铜川", "渭南", "延安", "汉中", "榆林", "安康", "商洛",
  "长沙", "株洲", "湘潭", "衡阳", "邵阳", "岳阳", "常德", "张家界", "益阳", "郴州", "永州", "怀化", "娄底", "湘西",
  "郑州", "开封", "洛阳", "平顶山", "安阳", "鹤壁", "新乡", "焦作", "濮阳", "许昌", "漯河", "三门峡", "南阳", "商丘", "信阳", "周口", "驻马店",
  "济南", "青岛", "烟台", "威海", "潍坊", "淄博", "枣庄", "东营", "济宁", "泰安", "日照", "莱芜", "临沂", "德州", "聊城", "滨州", "菏泽",
  "石家庄", "唐山", "秦皇岛", "邯郸", "邢台", "保定", "张家口", "承德", "沧州", "廊坊", "衡水",
  "南昌", "景德镇", "萍乡", "九江", "新余", "赣州", "吉安", "宜春", "抚州", "上饶",
  "福州", "厦门", "泉州", "漳州", "莆田", "宁德", "三明", "南平", "龙岩",
  "昆明", "曲靖", "玉溪", "保山", "昭通", "丽江", "普洱", "临沧", "楚雄", "红河", "文山", "西双版纳", "大理", "德宏", "怒江", "迪庆",
  "贵阳", "六盘水", "遵义", "安顺", "毕节", "铜仁", "黔西南", "黔东南", "黔南",
  "南宁", "柳州", "桂林", "梧州", "北海", "防城港", "钦州", "贵港", "玉林", "百色", "贺州", "河池", "来宾", "崇左",
  "哈尔滨", "齐齐哈尔", "牡丹江", "佳木斯", "大庆", "伊春", "鸡西", "鹤岗", "双鸭山", "七台河", "绥化", "黑河", "大兴安岭",
  "长春", "吉林", "四平", "辽源", "通化", "白山", "松原", "白城",
  "沈阳", "大连", "鞍山", "抚顺", "本溪", "丹东", "锦州", "营口", "阜新", "辽阳", "盘锦", "铁岭", "朝阳", "葫芦岛",
  "太原", "大同", "阳泉", "长治", "晋城", "朔州", "晋中", "运城", "忻州", "临汾", "吕梁",
  "兰州", "嘉峪关", "金昌", "白银", "天水", "武威", "张掖", "平凉", "酒泉", "庆阳", "定西", "陇南", "临夏", "甘南",
  "乌鲁木齐", "克拉玛依", "吐鲁番", "哈密", "和田", "阿克苏", "喀什", "克孜勒苏", "巴音郭楞", "昌吉", "博尔塔拉", "伊犁", "塔城", "阿勒泰",
  "呼和浩特", "包头", "乌海", "赤峰", "通辽", "鄂尔多斯", "呼伦贝尔", "巴彦淖尔", "乌兰察布", "兴安", "锡林郭勒", "阿拉善",
  "海口", "三亚", "三沙", "儋州",
  "拉萨", "日喀则", "昌都", "林芝", "山南", "那曲", "阿里",
];

// 获取当前年份
const currentYear = new Date().getFullYear();
// 生成近10年列表
const years = Array.from({ length: 21 }, (_, i) => String(currentYear - 10 + i));

export default function UploadPage() {
  const [cityFile, setCityFile] = useState<string | null>(null);
  const [salaryFile, setSalaryFile] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState("");
  const [selectedYear, setSelectedYear] = useState(String(currentYear));

  // 过滤城市（包括拼音首字母匹配）
  const filteredCities = citySearch
    ? allCities.filter(city =>
        city.includes(citySearch) ||
        getPinyinAbbr(city).toLowerCase().includes(citySearch.toLowerCase())
      )
    : allCities;

  const handleCityUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("cityFile", file);
      formData.append("mode", "separate");

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const result = await response.json();
        if (response.ok) {
          setCityFile(file.name);
          alert(`成功导入 ${result.cityInserted} 条城市数据`);
        } else {
          alert(`上传失败: ${result.error}`);
        }
      } catch (err) {
        alert("上传失败，请重试");
      }
    }
  };

  const handleSalaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("salaryFile", file);
      formData.append("mode", "separate");

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const result = await response.json();
        if (response.ok) {
          setSalaryFile(file.name);
          alert(`成功导入 ${result.salaryInserted} 条工资数据`);
        } else {
          alert(`上传失败: ${result.error}`);
        }
      } catch (err) {
        alert("上传失败，请重试");
      }
    }
  };

  const handleCalculate = async () => {
    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cityName: "佛山" }),
      });
      const result = await response.json();
      if (response.ok) {
        alert(`计算完成，共生成 ${result.count} 条结果，即将跳转到结果页面...`);
        window.location.href = "/results";
      } else {
        alert(`计算失败: ${result.error}`);
      }
    } catch (err) {
      alert("计算失败，请重试");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6f8" }}>
      {/* Navigation Bar */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 48px",
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        {/* Logo + System Name */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              background: "#2563eb",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span style={{ color: "#111827", fontSize: "18px", fontWeight: 600 }}>
            社保费用管理系统
          </span>
        </div>

        {/* Navigation Menu */}
        <div style={{ display: "flex", gap: "32px" }}>
          <Link href="/" style={{ color: "#6b7280", fontSize: "15px", textDecoration: "none" }}>
            首页
          </Link>
          <Link
            href="/upload"
            style={{
              color: "#2563eb",
              fontSize: "15px",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            数据管理
          </Link>
          <Link href="/results" style={{ color: "#6b7280", fontSize: "15px", textDecoration: "none" }}>
            报表中心
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "60px 24px" }}>
        {/* Page Title */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h1
            style={{
              color: "#111827",
              fontSize: "42px",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            数据上传
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            上传城市社保标准与员工工资数据
          </p>
        </div>

        {/* 3 Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "24px",
          }}
        >
          {/* Card 1: City Policy Standards */}
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "28px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <h3 style={{ color: "#111827", fontSize: "18px", fontWeight: 600, marginBottom: "4px" }}>
                城市政策标准
              </h3>
              <p style={{ color: "#6b7280", fontSize: "13px" }}>
                导入各地社保基数与费率标准
              </p>
            </div>

            <label
              style={{
                flex: 1,
                border: "2px dashed #d1d5db",
                borderRadius: "12px",
                padding: "24px 16px",
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <input
                type="file"
                accept=".xlsx"
                onChange={handleCityUpload}
                style={{ display: "none" }}
              />
              {cityFile ? (
                <>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" style={{ margin: "0 auto 12px" }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <p style={{ color: "#10b981", fontSize: "14px", marginBottom: "8px", fontWeight: 500 }}>
                    已选择: {cityFile}
                  </p>
                  <p style={{ color: "#9ca3af", fontSize: "12px" }}>
                    点击重新选择
                  </p>
                </>
              ) : (
                <>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ margin: "0 auto 12px" }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <p style={{ color: "#374151", fontSize: "14px", marginBottom: "8px" }}>
                    未选择任何文件
                  </p>
                  <p style={{ color: "#6b7280", fontSize: "14px" }}>
                    选择城市政策文件 (cities.xlsx)
                  </p>
                  <p style={{ color: "#9ca3af", fontSize: "12px", marginTop: "8px" }}>
                    支持 .xlsx 格式
                  </p>
                </>
              )}
            </label>
          </div>

          {/* Card 2: Employee Salary Data */}
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "28px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <h3 style={{ color: "#111827", fontSize: "18px", fontWeight: 600, marginBottom: "4px" }}>
                员工薪酬数据
              </h3>
              <p style={{ color: "#6b7280", fontSize: "13px" }}>
                导入员工工号、姓名与工资记录
              </p>
            </div>

            <label
              style={{
                flex: 1,
                border: "2px dashed #d1d5db",
                borderRadius: "12px",
                padding: "24px 16px",
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <input
                type="file"
                accept=".xlsx"
                onChange={handleSalaryUpload}
                style={{ display: "none" }}
              />
              {salaryFile ? (
                <>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" style={{ margin: "0 auto 12px" }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <p style={{ color: "#10b981", fontSize: "14px", marginBottom: "8px", fontWeight: 500 }}>
                    已选择: {salaryFile}
                  </p>
                  <p style={{ color: "#9ca3af", fontSize: "12px" }}>
                    点击重新选择
                  </p>
                </>
              ) : (
                <>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ margin: "0 auto 12px" }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <p style={{ color: "#374151", fontSize: "14px", marginBottom: "8px" }}>
                    未选择任何文件
                  </p>
                  <p style={{ color: "#6b7280", fontSize: "14px" }}>
                    选择薪酬数据文件 (salaries.xlsx)
                  </p>
                  <p style={{ color: "#9ca3af", fontSize: "12px", marginTop: "8px" }}>
                    支持 .xlsx 格式
                  </p>
                </>
              )}
            </label>
          </div>

          {/* Card 3: Fee Calculation Config */}
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "28px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <h3 style={{ color: "#111827", fontSize: "18px", fontWeight: 600, marginBottom: "4px" }}>
                费用计算配置
              </h3>
              <p style={{ color: "#6b7280", fontSize: "13px" }}>
                设置计算参数并执行
              </p>
            </div>

            {/* Dropdowns */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: "#6b7280", fontSize: "12px", marginBottom: "6px", display: "block", textAlign: "center" }}>
                  选择城市
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    list="city-options-upload"
                    placeholder="输入城市名或拼音首字母..."
                    value={citySearch}
                    onChange={(e) => {
                      setCitySearch(e.target.value);
                      const match = allCities.find(c => c === e.target.value);
                      if (match) setCitySearch(match);
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      background: "#fff",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      color: "#111827",
                      fontSize: "14px",
                      outline: "none",
                    }}
                  />
                  <datalist id="city-options-upload">
                    {allCities.map((city) => (
                      <option key={city} value={getPinyinAbbr(city) + " " + city} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: "#6b7280", fontSize: "12px", marginBottom: "6px", display: "block", textAlign: "center" }}>
                  选择年份
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                    background: "#fff",
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Button */}
            <button
              onClick={handleCalculate}
              style={{
                width: "100%",
                padding: "14px 24px",
                background: "#2563eb",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                marginBottom: "20px",
              }}
            >
              开始计算社保费用
            </button>

            {/* Rules Section */}
            <div style={{ marginTop: "auto" }}>
              <h4 style={{ color: "#111827", fontSize: "14px", fontWeight: 600, marginBottom: "12px", textAlign: "center" }}>
                计算规则说明
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {[
                  "按员工年度月平均工资计算",
                  "缴费基数范围：城市标准上下限",
                  "公司应缴 = 缴费基数 × 费率",
                  "每次计算前清空历史结果",
                ].map((rule, index) => (
                  <li
                    key={index}
                    style={{
                      color: "#6b7280",
                      fontSize: "13px",
                      marginBottom: "8px",
                      paddingLeft: "20px",
                      position: "relative",
                      textAlign: "center",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        left: "50%",
                        marginLeft: "-20px",
                        color: "#2563eb",
                      }}
                    >
                      •
                    </span>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
