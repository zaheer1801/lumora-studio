import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Section, SectionHeader, Card } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { DeviceShot, LaptopFrame, PhoneFrame } from "@/components/ui/DeviceFrame";
import { JsonLd } from "@/components/JsonLd";
import { ArrowUpRightIcon, CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { projects, waMessages, whatsappLink } from "@/config/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/** Both case studies are prerendered at build time — nothing dynamic at runtime. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  // `params` is a promise in Next 16.
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  return pageMetadata({
    title: `${project.name} — ${project.kind}`,
    description: project.summary,
    path: `/work/${project.slug}`,
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const [first, second, mobile] = project.shots;
  const other = projects.find((p) => p.slug !== project.slug);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: project.name, path: `/work/${project.slug}` },
        ])}
      />

      <PageHero
        eyebrow={project.kind}
        heading={project.name}
        lead={project.summary}
        aside={
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 rounded-2xl bg-navy-raised/60 hairline p-6 sm:p-7">
            <div>
              <dt className="eyebrow text-mist-dim">Status</dt>
              <dd className="mt-2 text-[0.9375rem] text-white">{project.tag}</dd>
            </div>
            <div>
              <dt className="eyebrow text-mist-dim">Built with</dt>
              <dd className="mt-2 text-[0.9375rem] text-white">{project.stack[0]}</dd>
            </div>
            <div className="col-span-2">
              <dt className="eyebrow text-mist-dim">The standout</dt>
              <dd className="mt-2 text-[0.9375rem] text-white">{project.highlight}</dd>
            </div>
          </dl>
        }
      >
        <ButtonAnchor href={project.url} variant="primary" size="lg">
          Visit live site
          <ArrowUpRightIcon className="h-4 w-4" />
        </ButtonAnchor>
        <ButtonLink href="/work" variant="secondary" size="lg">
          All work
        </ButtonLink>
      </PageHero>

      {/* --- hero screenshot --- */}
      {first && (
        <Section tone="navy" divider>
          <Reveal>
            <div className="relative isolate">
              <div
                aria-hidden="true"
                className="glow-amber-soft pointer-events-none absolute -inset-16 -z-10 blur-3xl"
              />
              <LaptopFrame shot={first} priority className="mx-auto max-w-4xl" />
            </div>
          </Reveal>
        </Section>
      )}

      {/* --- challenge --- */}
      <Section tone="ink" divider aria-labelledby="challenge-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="The challenge"
              headingId="challenge-heading"
              heading="What had to be solved"
            />
          </div>
          <div className="lg:col-span-7">
            <p className="text-lead text-mist">{project.challenge}</p>
            <p className="mt-8 rounded-xl bg-navy-raised/70 p-5 text-[0.875rem] leading-relaxed text-mist-dim ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]">
              {project.honesty}
            </p>
          </div>
        </div>
      </Section>

      {/* --- what was built --- */}
      <Section tone="navy" divider aria-labelledby="built-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="What was built"
              headingId="built-heading"
              heading="The pieces that make it work"
            />
            {second && (
              <Reveal className="mt-12 hidden lg:block">
                <LaptopFrame shot={second} />
              </Reveal>
            )}
          </div>

          <RevealGroup as="ul" className="flex flex-col lg:col-span-7">
            {project.built.map((item, i) => (
              <RevealItem
                as="li"
                key={item}
                className={i === 0 ? "flex gap-4 pb-5" : "rule-dark flex gap-4 py-5 last:pb-0"}
              >
                <CheckIcon className="mt-[0.3rem] h-4 w-4 shrink-0 text-amber" />
                <span className="text-[1.0625rem] leading-relaxed text-mist">{item}</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>

        {second && (
          <Reveal className="mt-14 lg:hidden">
            <LaptopFrame shot={second} />
          </Reveal>
        )}
      </Section>

      {/* --- features --- */}
      <Section tone="ink" divider aria-labelledby="features-heading">
        <SectionHeader
          eyebrow="Features"
          headingId="features-heading"
          heading="The details worth pointing at"
        />

        <RevealGroup as="ul" className="mt-14 grid gap-5 sm:grid-cols-2">
          {project.features.map((feature) => (
            <RevealItem as="li" key={feature.title} className="h-full">
              <Card className="h-full">
                <h3 className="text-d4 text-white">{feature.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{feature.body}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </Section>

      {/* --- mobile shot + stack --- */}
      <Section tone="navy" divider aria-labelledby="stack-heading">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {mobile && (
            <Reveal className="mx-auto w-full max-w-[16rem] lg:col-span-5 lg:max-w-[18rem]">
              <PhoneFrame shot={mobile} />
            </Reveal>
          )}

          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Stack"
              headingId="stack-heading"
              heading="Built to stay fast and stay cheap to run"
              lead="Static where it can be, with the moving parts kept to the ones that earn their place."
            />

            <ul className="mt-9 flex flex-wrap gap-2.5">
              {project.stack.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-[color-mix(in_srgb,#B8C2D9_20%,transparent)] px-4 py-2 text-[0.875rem] text-white"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonAnchor href={project.url} variant="primary" size="lg">
                Visit live site
                <ArrowUpRightIcon className="h-4 w-4" />
              </ButtonAnchor>
              <ButtonAnchor href={project.deepLink} variant="secondary" size="lg">
                {project.deepLinkLabel}
                <ArrowUpRightIcon className="h-4 w-4" />
              </ButtonAnchor>
            </div>
          </div>
        </div>
      </Section>

      {/* --- all shots, for anyone who wants the detail --- */}
      {project.shots.length > 0 && (
        <Section tone="ink" divider aria-labelledby="screens-heading">
          <SectionHeader
            eyebrow="Screens"
            headingId="screens-heading"
            heading="Captured from the live site"
            lead="Screenshots taken straight from the running build at 1440×900 and 390×844 — nothing retouched."
          />

          <RevealGroup as="ul" className="mt-14 grid gap-12 md:grid-cols-2">
            {project.shots.map((shot) => (
              <RevealItem
                as="li"
                key={shot.src}
                className={shot.device === "phone" ? "mx-auto w-full max-w-[16rem]" : undefined}
              >
                <DeviceShot shot={shot} />
              </RevealItem>
            ))}
          </RevealGroup>
        </Section>
      )}

      {/* --- next project --- */}
      {other && (
        <Section tone="navy" divider>
          <Reveal className="flex flex-col gap-6 rounded-3xl bg-navy-raised hairline p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p className="eyebrow text-mist-dim">Next project</p>
              <h2 className="mt-3 text-d3 text-white">
                <Link
                  href={`/work/${other.slug}`}
                  className="-my-1 inline-flex min-h-11 items-center transition-colors hover:text-amber"
                >
                  {other.name}
                </Link>
              </h2>
              <p className="mt-2 text-[0.9375rem] text-mist">{other.kind}</p>
            </div>
            <ButtonLink href={`/work/${other.slug}`} variant="secondary" size="lg" arrow>
              Read it
            </ButtonLink>
          </Reveal>
        </Section>
      )}

      <Section tone="ink" divider grain>
        <div
          aria-hidden="true"
          className="glow-amber pointer-events-none absolute inset-x-0 -top-10 h-96 opacity-70"
        />
        <Reveal className="relative mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center text-amber">Your turn</p>
          <h2 className="mt-5 text-d2 text-white">Want something built like this?</h2>
          <p className="mx-auto mt-5 max-w-xl text-lead text-mist">
            The booking system behind {projects[0].name} is the same one we set up for clients.
            Tell us what your business needs to take, and we will tell you what it would cost.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
              <WhatsAppIcon className="h-4.5 w-4.5" />
              Book a free call
            </ButtonAnchor>
            <ButtonLink href="/services" variant="secondary" size="lg" arrow>
              See what we do
            </ButtonLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
