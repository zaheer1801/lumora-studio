import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ChatDemo } from "@/components/demo/ChatDemo";
import { BoltIcon, CalendarIcon, LanguagesIcon, UsersIcon } from "@/components/ui/icons";

const beats = [
  {
    icon: BoltIcon,
    title: "Answers in seconds",
    body: "At 9:47 on a Sunday night, with your own prices, from your own information.",
  },
  {
    icon: CalendarIcon,
    title: "Checks the real calendar",
    body: "It only offers times that are genuinely free, then writes the booking in.",
  },
  {
    icon: LanguagesIcon,
    title: "English or French",
    body: "It replies in whichever language the customer used.",
  },
  {
    icon: UsersIcon,
    title: "Passes you anything odd",
    body: "If it is not sure, it says so and hands the conversation to you.",
  },
];

/**
 * The demo band. The phone is the whole argument for the product, so it gets
 * half the band and the copy beside it stays short.
 */
export function ChatDemoBand({
  tone = "navySoft",
  heading = "Watch it take a booking.",
  eyebrow = "See it work",
  lead = "This is a scripted demo of the assistant doing the ordinary thing it does all day: answer a price question, check the calendar, take the slot. Nothing here is a real conversation — but this is the shape of one.",
}: {
  tone?: "navy" | "ink" | "navySoft";
  heading?: string;
  eyebrow?: string;
  lead?: string;
}) {
  return (
    <Section tone={tone} divider id="demo" aria-labelledby="demo-heading">
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <SectionHeader eyebrow={eyebrow} headingId="demo-heading" heading={heading} lead={lead} />

          <ul className="mt-11 grid gap-6 sm:grid-cols-2">
            {beats.map((beat) => (
              <li key={beat.title}>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber/12 ring-1 ring-amber/25">
                  <beat.icon className="h-[1.1rem] w-[1.1rem] text-amber" />
                </span>
                <h3 className="mt-4 text-[1.0625rem] font-medium text-white">{beat.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist">{beat.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="lg:col-span-6" y={24}>
          <ChatDemo />
        </Reveal>
      </div>
    </Section>
  );
}
