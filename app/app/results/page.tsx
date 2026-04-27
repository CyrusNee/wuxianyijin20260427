"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";

interface ResultRow {
  id: number;
  employee_id: string;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

export default function ResultsPage() {
  const [results, setResults] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExportCsv = () => {
    setShowExportMenu(false);
    if (results.length === 0) return;

    const headers = ["员工工号", "员工姓名", "月均工资", "缴费基数", "公司应缴金额"];
    const csvRows = [
      headers.join(","),
      ...results.map((row) =>
        [
          row.employee_id,
          row.employee_name,
          row.avg_salary.toFixed(2),
          row.contribution_base.toFixed(2),
          row.company_fee.toFixed(2),
        ].join(",")
      ),
    ];

    const blob = new Blob(["﻿" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `社保计算结果_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportXls = () => {
    setShowExportMenu(false);
    if (results.length === 0) return;

    const data = results.map((row) => ({
      "员工工号": row.employee_id,
      "员工姓名": row.employee_name,
      "月均工资": row.avg_salary,
      "缴费基数": row.contribution_base,
      "公司应缴金额": row.company_fee,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "社保计算结果");
    XLSX.writeFile(wb, `社保计算结果_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  useEffect(() => {
    async function fetchResults() {
      try {
        const { supabase } = await import("@/lib/supabase");
        const { data, error } = await supabase
          .from("results")
          .select("*")
          .order("employee_id");

        if (error) {
          setError(error.message);
          return;
        }

        setResults(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败");
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, []);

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
              color: "#6b7280",
              fontSize: "15px",
              textDecoration: "none",
            }}
          >
            数据管理
          </Link>
          <Link
            href="/results"
            style={{
              color: "#2563eb",
              fontSize: "15px",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            报表中心
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "60px 24px" }}>
        {/* Page Title */}
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <h1
            style={{
              color: "#111827",
              fontSize: "42px",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            计算结果
          </h1>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            查看公司应缴社保公积金计算结果
          </p>
        </div>

        {/* Export Button (right aligned, below title) */}
        {results.length > 0 && (
          <div style={{ position: "relative", textAlign: "right", marginBottom: "24px" }}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              style={{
                padding: "12px 24px",
                background: "#10b981",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              导出 ▼
            </button>
            {showExportMenu && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: "8px",
                  background: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  overflow: "hidden",
                  zIndex: 100,
                  minWidth: "140px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
              >
                <button
                  onClick={handleExportCsv}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px 20px",
                    background: "transparent",
                    border: "none",
                    color: "#111827",
                    fontSize: "14px",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  导出 CSV
                </button>
                <button
                  onClick={handleExportXls}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px 20px",
                    background: "transparent",
                    border: "none",
                    color: "#111827",
                    fontSize: "14px",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  导出 Excel
                </button>
              </div>
            )}
          </div>
        )}

        {loading && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "60px 0",
            }}
          >
            <p style={{ color: "#6b7280", fontSize: "16px" }}>加载中...</p>
          </div>
        )}

        {error && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              padding: "16px 20px",
            }}
          >
            <p style={{ color: "#dc2626", fontSize: "14px", fontWeight: 500 }}>加载失败</p>
            <p style={{ color: "#6b7280", fontSize: "13px", marginTop: "4px" }}>{error}</p>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 0",
              gap: "16px",
            }}
          >
            <p style={{ color: "#6b7280", fontSize: "18px" }}>暂无计算结果</p>
            <p style={{ color: "#9ca3af", fontSize: "14px" }}>请先上传数据并执行计算</p>
            <Link
              href="/upload"
              style={{
                marginTop: "8px",
                padding: "12px 24px",
                background: "#2563eb",
                borderRadius: "8px",
                color: "white",
                fontSize: "14px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              前往上传数据
            </Link>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ textAlign: "left", padding: "16px 24px", color: "#6b7280", fontWeight: 500 }}>员工工号</th>
                  <th style={{ textAlign: "left", padding: "16px 24px", color: "#6b7280", fontWeight: 500 }}>员工姓名</th>
                  <th style={{ textAlign: "right", padding: "16px 24px", color: "#6b7280", fontWeight: 500 }}>月均工资</th>
                  <th style={{ textAlign: "right", padding: "16px 24px", color: "#6b7280", fontWeight: 500 }}>缴费基数</th>
                  <th style={{ textAlign: "right", padding: "16px 24px", color: "#6b7280", fontWeight: 500 }}>公司应缴金额</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr
                    key={row.id}
                    style={{ borderBottom: "1px solid #f3f4f6" }}
                  >
                    <td style={{ padding: "16px 24px", color: "#111827" }}>{row.employee_id}</td>
                    <td style={{ padding: "16px 24px", color: "#111827" }}>{row.employee_name}</td>
                    <td style={{ textAlign: "right", padding: "16px 24px", color: "#374151" }}>
                      {row.avg_salary.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td style={{ textAlign: "right", padding: "16px 24px", color: "#374151" }}>
                      {row.contribution_base.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td style={{ textAlign: "right", padding: "16px 24px", color: "#111827", fontWeight: 600 }}>
                      {row.company_fee.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div
              style={{
                padding: "16px 24px",
                background: "#f9fafb",
                borderTop: "1px solid #e5e7eb",
                fontSize: "13px",
                color: "#6b7280",
              }}
            >
              共 {results.length} 条记录
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
