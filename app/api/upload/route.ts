import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { parseExcelSingleFile, parseExcelSeparateFiles } from "@/lib/parseExcel";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const mode = formData.get("mode") as string;

    let parseResult;

    if (mode === "single") {
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json({ error: "未上传文件" }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      parseResult = parseExcelSingleFile(buffer);
    } else if (mode === "separate") {
      const cityFile = formData.get("cityFile") as File | null;
      const salaryFile = formData.get("salaryFile") as File | null;

      const cityBuffer = cityFile ? Buffer.from(await cityFile.arrayBuffer()) : null;
      const salaryBuffer = salaryFile ? Buffer.from(await salaryFile.arrayBuffer()) : null;

      parseResult = parseExcelSeparateFiles(cityBuffer, salaryBuffer);
    } else {
      return NextResponse.json({ error: "无效的上传模式" }, { status: 400 });
    }

    // 写入数据库
    let cityInserted = 0;
    let salaryInserted = 0;

    if (parseResult.cities.length > 0) {
      // 清空旧的城市数据
      await supabase.from("cities").delete().neq("id", 0);
      const { error } = await supabase
        .from("cities")
        .insert(parseResult.cities);
      if (error) {
        return NextResponse.json({ error: `写入城市数据失败: ${error.message}` }, { status: 500 });
      }
      cityInserted = parseResult.cities.length;
    }

    if (parseResult.salaries.length > 0) {
      // 清空旧的工资数据
      await supabase.from("salaries").delete().neq("id", 0);
      const { error } = await supabase
        .from("salaries")
        .insert(parseResult.salaries);
      if (error) {
        return NextResponse.json({ error: `写入工资数据失败: ${error.message}` }, { status: 500 });
      }
      salaryInserted = parseResult.salaries.length;
    }

    return NextResponse.json({
      cityInserted,
      salaryInserted,
      cityErrors: parseResult.cityErrors,
      salaryErrors: parseResult.salaryErrors,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "上传处理失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
