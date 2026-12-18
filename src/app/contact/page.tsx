"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHero } from "@/components/site/page-hero";
import { CrestSealBand } from "@/components/site/crest-seal-band";
import { Reveal } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { COLLEGE } from "@/lib/content";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  message: z.string().min(10, "Message should be at least 10 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

const CONTACT_CARDS = [
  {
    icon: Phone,
    title: "Call us",
    lines: [COLLEGE.phone, COLLEGE.phoneIntl],
    href: `tel:${COLLEGE.phoneHref}`,
    action: "Tap to call",
  },
  {
    icon: Mail,
    title: "Email us",
    lines: [COLLEGE.email],
    href: `mailto:${COLLEGE.email}`,
    action: "Write an email",
  },
  {
    icon: MapPin,
    title: "Visit us",
    lines: [COLLEGE.address],
    href: "https://maps.google.com/?q=Pine+Hills+Kalapul+Murree+Rd+Abbottabad",
    action: "Open in maps",
  },
  {
    icon: Clock,
    title: "Working hours",
    lines: ["Mon – Sat: 08:00 AM – 03:00 PM", "Sunday: Closed"],
  },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  async function onSubmit(values: ContactValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error();
      setSent(true);
      reset();
      toast({
        title: "Message sent",
        description: "Thank you. The admission office will reach out shortly.",
      });
    } catch {
      toast({
        title: "Could not send message",
        description: "Please try again, or call us directly.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero
        theme="lagoon"
        eyebrow="Contact Us"
        title="Get in touch. We reply fast."
        accentWords={["fast."]}
        description="Questions about programs, fees, or admissions? Call, email, or walk into the admission office. A real person always answers."
        image="/real-assets/campus-wide.jpg"
        breadcrumb={[{ label: "Contact", href: "/contact" }]}
      />

      {/* Contact cards */}
      <section className="bg-background">
        <div className="container-editorial py-16 lg:py-20">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACT_CARDS.map((card, i) => {
              const Inner = (
                <>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/12 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[15.5px] font-bold text-foreground">{card.title}</h3>
                  <div className="mt-2 space-y-1">
                    {card.lines.map((line) => (
                      <p key={line} className="text-[13px] leading-relaxed text-muted-foreground">
                        {line}
                      </p>
                    ))}
                  </div>
                  {card.action && (
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-gold">
                      {card.action}
                    </span>
                  )}
                </>
              );
              return (
                <Reveal key={card.title} delay={i * 0.07}>
                  {card.href ? (
                    <a
                      href={card.href}
                      target={card.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="group block h-full rounded-[22px] border border-border bg-parchment p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:bg-background hover:shadow-[0_18px_50px_rgba(0,0,0,0.1)] dark:bg-card"
                    >
                      {Inner}
                    </a>
                  ) : (
                    <div className="group h-full rounded-[22px] border border-border bg-parchment p-6 dark:bg-card">{Inner}</div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Form + map */}
      <section className="bg-parchment dark:bg-card">
        <div className="container-editorial grid gap-10 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-28">
          <div>
            <SectionHead
              eyebrow="Message Us"
              title="Send us a message."
              accentWords={["message."]}
              body="Fill the form and the admission office will get back to you within one working day."
            />
            <Reveal delay={0.15}>
              <div className="mt-10 overflow-hidden rounded-[22px] border border-border shadow-lg">
                <iframe
                  title="Pine Hills INAHS location map"
                  src="https://www.google.com/maps?q=Pine%20Hills%20Kalapul%20Murree%20Rd%20Abbottabad&output=embed"
                  className="h-[300px] w-full border-0 lg:h-[340px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="rounded-[22px] border border-border bg-background p-7 shadow-[0_24px_60px_rgba(0,0,0,0.08)] lg:p-9">
              {sent ? (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 16 }}
                  >
                    <CheckCircle2 className="h-16 w-16 text-gold" />
                  </motion.div>
                  <h3 className="display-tight mt-6 text-2xl text-foreground">Message received!</h3>
                  <p className="mt-3 max-w-sm text-[14px] text-muted-foreground">
                    Thank you for reaching out. Our admission office will contact you within one working day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-8 min-h-11 rounded-full border border-border px-6 text-[14px] font-semibold transition-colors hover:border-gold"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  <div>
                    <label htmlFor="name" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Full name
                    </label>
                    <Input id="name" placeholder="Your name" {...register("name")} />
                    {errors.name && <p className="mt-1.5 text-[12px] text-destructive">{errors.name.message}</p>}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="email" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                        Email
                      </label>
                      <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                      {errors.email && <p className="mt-1.5 text-[12px] text-destructive">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="phone" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                        Phone
                      </label>
                      <Input id="phone" type="tel" placeholder="03xx-xxxxxxx" {...register("phone")} />
                      {errors.phone && <p className="mt-1.5 text-[12px] text-destructive">{errors.phone.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="message" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Message
                    </label>
                    <Textarea
                      id="message"
                      rows={5}
                      placeholder="Tell us about the program you're interested in…"
                      {...register("message")}
                    />
                    {errors.message && <p className="mt-1.5 text-[12px] text-destructive">{errors.message.message}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-semibold text-primary-foreground transition-all duration-300 hover:bg-gold hover:text-ink disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" /> Sending…
                      </>
                    ) : (
                      <>
                        Send message
                        <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
      {/* Signature seal band — the contact crest identity (logo 2: noir) */}
      <CrestSealBand
        crest="noir"
        silk="ink"
        kicker="WE ANSWER · WE GUIDE · WE WELCOME"
        title={<>Every message reaches{" "}<span>a human.</span></>}
        body="Admissions, academics or campus life — write or call and the right office replies the same working day. Visitors are welcome at the Kalapul campus during working hours."
        sealText="REACH US · VISIT US · PINE HILLS INAHS · "
        cta={{ label: "Open in maps", href: "https://maps.google.com/?q=Pine+Hills+Kalapul+Murree+Rd+Abbottabad" }}
      />
    </>
  );
}
