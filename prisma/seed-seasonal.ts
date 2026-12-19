/**
 * Seeds SeasonalTheme presets (spec §9) — idempotent, additive only.
 * Never overwrites an existing row with the same slug.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PRESETS = [
  { name: "Pakistan Day", slug: "pakistan-day", occasionType: "NATIONAL", startMonth: 3, startDay: 23, endMonth: 3, endDay: 23, bannerText: "Pakistan Day — 23 March", palette: "greenwhite", decorations: { flags: true, stars: true }, priority: 40, isActive: true },
  { name: "Independence Day", slug: "independence-day", occasionType: "NATIONAL", startMonth: 8, startDay: 13, endMonth: 8, endDay: 15, bannerText: "Independence Day — 14 August", palette: "greenwhite", decorations: { flags: true, stars: true }, priority: 50, isActive: true },
  { name: "Quaid-e-Azam Day", slug: "quaid-e-azam-day", occasionType: "NATIONAL", startMonth: 12, startDay: 25, endMonth: 12, endDay: 25, bannerText: "Quaid-e-Azam Day — 25 December", palette: "commemorative", decorations: { stars: true }, priority: 45, isActive: true },
  { name: "Kashmir Day", slug: "kashmir-day", occasionType: "NATIONAL", startMonth: 2, startDay: 5, endMonth: 2, endDay: 5, bannerText: "Kashmir Solidarity Day — 5 February", palette: "commemorative", decorations: {}, priority: 40, isActive: true },
  { name: "Defence Day", slug: "defence-day", occasionType: "NATIONAL", startMonth: 9, startDay: 6, endMonth: 9, endDay: 6, bannerText: "Defence Day of Pakistan — 6 September", palette: "commemorative", decorations: {}, priority: 40, isActive: true },
  { name: "Labour Day", slug: "labour-day", occasionType: "NATIONAL", startMonth: 5, startDay: 1, endMonth: 5, endDay: 1, bannerText: "Labour Day — 1 May", palette: "default", decorations: {}, priority: 30, isActive: true },
  { name: "Christmas", slug: "christmas", occasionType: "SEASONAL", startMonth: 12, startDay: 24, endMonth: 12, endDay: 26, bannerText: "Merry Christmas", palette: "festive", decorations: { snowfall: true, lights: true }, priority: 35, isActive: true },
  { name: "Eid-ul-Fitr", slug: "eid-ul-fitr", occasionType: "RELIGIOUS", startMonth: 1, startDay: 1, endMonth: 1, endDay: 1, bannerText: "Eid Mubarak", palette: "festive", decorations: { lanterns: true, moon: true, stars: true }, priority: 50, isActive: false },
  { name: "Eid-ul-Adha", slug: "eid-ul-adha", occasionType: "RELIGIOUS", startMonth: 1, startDay: 1, endMonth: 1, endDay: 1, bannerText: "Eid Mubarak", palette: "festive", decorations: { lanterns: true, moon: true, stars: true }, priority: 50, isActive: false },
];

async function main() {
  let created = 0;
  for (const p of PRESETS) {
    const existing = await prisma.seasonalTheme.findUnique({ where: { slug: p.slug } });
    if (existing) continue;
    await prisma.seasonalTheme.create({
      data: {
        name: p.name,
        slug: p.slug,
        occasionType: p.occasionType,
        recurring: true,
        startMonth: p.startMonth,
        startDay: p.startDay,
        endMonth: p.endMonth,
        endDay: p.endDay,
        bannerText: p.bannerText,
        palette: p.palette,
        decorationsJson: JSON.stringify(p.decorations),
        priority: p.priority,
        isActive: p.isActive,
      },
    });
    created++;
  }
  console.log(`Seasonal presets: ${created} created, ${PRESETS.length - created} already present.`);
}

main().finally(() => prisma.$disconnect());
