import { listedServices } from "@/lib/services";
import { getAllLocationSlugs, getLocation, getLocationHref } from "@/lib/locations";
import { site } from "@/lib/site";
import { software, websites } from "@/lib/portfolio";

export const dynamic = "force-static";

/**
 * /llms.txt (llmstxt.org): a plain summary of the site for AI assistants such as ChatGPT, Claude,
 * Perplexity and Gemini. Built from the same data as the pages, so a new service or city shows here too.
 */
export function GET() {
  const text = `# ${site.name}

> Digital marketing agency in Karnal, Haryana, India. ${site.name} runs lead generation, Google and Meta ads, SEO, social media, websites and political campaigns for businesses, developers, immigration consultancies and political organisations.

## Contact

- Phone and WhatsApp: ${site.phone}
- Email: ${site.email}
- Office: ${site.address}
- Hours: ${site.hours.label} (India time)
- Company: ${site.legalName}
- Instagram: ${site.instagramUrl}

## Services

${listedServices.map((s) => `- [${s.name}](${site.url}/services/${s.slug}): ${s.tagline}`).join("\n")}

## Websites built by ${site.name}

${websites.map((p) => `- [${p.name}](${p.url}): ${p.kind}. ${p.desc}`).join("\n")}

## Software built by ${site.name}

${software.map((p) => `- ${p.url ? `[${p.name}](${p.url})` : p.name}: ${p.kind}. ${p.desc}`).join("\n")}

## Cities

${getAllLocationSlugs()
  .map((slug) => `- [Digital marketing in ${getLocation(slug)?.name ?? slug}](${site.url}${getLocationHref(slug)})`)
  .join("\n")}

## Pages

- [All services](${site.url}/services)
- [Industries](${site.url}/industries): real estate, immigration and visa, political
- [Portfolio](${site.url}/portfolio): websites and software we have built
- [Clients](${site.url}/clients)
- [Learn digital marketing](${site.url}/learn-digital-marketing)
- [About](${site.url}/about)
- [Contact](${site.url}/contact)
- [Sitemap](${site.url}/sitemap.xml)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
