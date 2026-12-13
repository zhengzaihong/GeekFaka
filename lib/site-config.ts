import { prisma } from "@/lib/prisma";

export type SiteConfig = {
  brandName: string;
  slogan: string;
  subSlogan: string;
  copyright: string;
  logoUrl: string;
  siteUrl: string;
  announcement: string;
  contactInfo: string;
  crispId: string;
};

const DEFAULTS: SiteConfig = {
  brandName: "GeekFaka",
  slogan: "安全、便捷的数字商品交易平台",
  subSlogan: "全天候自动发货，支付成功即刻交付",
  copyright: "",
  logoUrl: "",
  siteUrl: "",
  announcement: "",
  contactInfo: "",
  crispId: "",
};

const SITE_KEYS = [
  "site_brand_name",
  "site_title",
  "site_slogan",
  "site_sub_slogan",
  "site_copyright",
  "site_logo",
  "site_url",
  "site_announcement",
  "site_contact_info",
  "crisp_id",
] as const;

function buildConfig(raw: Record<string, string>): SiteConfig {
  const config = { ...DEFAULTS };

  // site_title 先写入，site_brand_name 后覆盖，保证新字段优先
  if (raw.site_title) config.brandName = raw.site_title;
  if (raw.site_brand_name) config.brandName = raw.site_brand_name;
  if (raw.site_slogan) config.slogan = raw.site_slogan;
  if (raw.site_sub_slogan) config.subSlogan = raw.site_sub_slogan;
  if (raw.site_copyright) config.copyright = raw.site_copyright;
  if (raw.site_logo) config.logoUrl = raw.site_logo;
  if (raw.site_url) config.siteUrl = raw.site_url;
  if (raw.site_announcement) config.announcement = raw.site_announcement;
  if (raw.site_contact_info) config.contactInfo = raw.site_contact_info;
  if (raw.crisp_id) config.crispId = raw.crisp_id;

  if (!config.copyright) {
    config.copyright = `© ${new Date().getFullYear()} ${config.brandName} 版权所有`;
  }

  return config;
}

/** 服务端读取站点/品牌配置（统一数据源） */
export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const settings = await prisma.systemSetting.findMany({
      where: {
        key: {
          in: [...SITE_KEYS],
        },
      },
    });

    const raw = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    return buildConfig(raw);
  } catch (error) {
    console.warn("Failed to fetch site config:", error);
    return {
      ...DEFAULTS,
      copyright: `© ${new Date().getFullYear()} ${DEFAULTS.brandName} 版权所有`,
    };
  }
}

/** 从前端公开 API 返回的对象构造 SiteConfig */
export function siteConfigFromPublic(data: Partial<SiteConfig> | null | undefined): SiteConfig {
  const merged = { ...DEFAULTS, ...data };
  if (!merged.copyright) {
    merged.copyright = `© ${new Date().getFullYear()} ${merged.brandName} 版权所有`;
  }
  return merged;
}
