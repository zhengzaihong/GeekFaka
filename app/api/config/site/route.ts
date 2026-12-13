import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/site-config";

/** 公开站点配置（不含敏感项），供前台客户端组件使用 */
export async function GET() {
  const config = await getSiteConfig();

  return NextResponse.json({
    brandName: config.brandName,
    slogan: config.slogan,
    subSlogan: config.subSlogan,
    copyright: config.copyright,
    logoUrl: config.logoUrl,
  });
}
