import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format");

    const companies = await prisma.company.findMany({
      include: {
        clicks: true,
        applications: true,
      },
    });

    const now = new Date();
    const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const report = companies.map((c) => {
      const uniqueIps = new Set(c.clicks.map((cl) => cl.ip));
      return {
        companyId: c.id,
        companyName: c.name,
        totalClicks: c.clicks.length,
        uniqueUsers: uniqueIps.size,
        totalApplications: c.applications.length,
        clicksLast7d: c.clicks.filter((cl) => cl.createdAt >= d7).length,
        clicksLast30d: c.clicks.filter((cl) => cl.createdAt >= d30).length,
      };
    });

    if (format === "csv") {
      const header = "Company,Total Clicks,Unique Users,Applications,Clicks 7d,Clicks 30d\n";
      const rows = report
        .map((r) =>
          `"${r.companyName}",${r.totalClicks},${r.uniqueUsers},${r.totalApplications},${r.clicksLast7d},${r.clicksLast30d}`
        )
        .join("\n");

      return new NextResponse(header + rows, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="tradeid-report-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({ data: report });
  } catch (error) {
    console.error("[Admin Reports] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
