import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Everything the designs mark as invented sits in an `example` block whose `placeholder: true`
 * is required by the schema, so placeholder data can never pass as real.
 */
const placeholder = z.literal(true);

/** The six real sales (canford.au). The only "sold" records allowed anywhere on the site. */
const sales = defineCollection({
  loader: file("src/content/sales.json"),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        /** Ledger second line: street address or area. */
        location: z.string(),
        suburb: z.string(),
        type: z.string(),
        /** How the campaign ran, where the designs name it. */
        method: z.string().optional(),
        /** Sale price in $ millions; absent when undisclosed. */
        priceM: z.number().positive().optional(),
        land: z.object({ value: z.number().positive(), unit: z.enum(["m2", "ha"]) }).optional(),
        /** What fills the price slot when the price is undisclosed. */
        undisclosed: z.object({ value: z.string(), label: z.string() }).optional(),
        coords: z.object({ lat: z.number(), lng: z.number() }),
        /**
         * Where the sale sits on the home hero photo (coast-aerial), in % of the photo. Desktop and
         * mobile crop the same photo, so one point serves both.
         */
        pin: z.object({
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
          /** Chip text when the sale has no price; defaults to "Undisclosed". */
          label: z.string().optional(),
          /** A short stem for pins near the top of the photo. */
          stem: z.enum(["short", "long"]).default("long"),
          /** The phone crop leaves some pins out (P1 mobile shows 01–04). */
          mobile: z.boolean().default(true),
          /** On the phone crop the chip hangs left of its stem so it stays on screen (pin 01). */
          hangLeft: z.boolean().default(false),
        }),
        blurb: z.string().optional(),
        stats: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
        photo: image(),
        example: z.object({
          placeholder,
          soldOn: z.coerce.date(),
          campaignDays: z.number().int().positive(),
          buyer: z.string(),
          /** Invented land area used for $/m² where the real one is not public. */
          landM2: z.number().positive().optional(),
          /** The photo was picked for this build; only sale 01's photo is in the designs. */
          photoChosen: z.boolean(),
        }),
      })
      .refine((s) => s.priceM !== undefined || s.undisclosed !== undefined, {
        message: "An undisclosed sale needs an `undisclosed` figure for the price slot",
      }),
});

/** Site status: open for EOI, under offer, off-market. */
export const OPPORTUNITY_STATUSES = ["eoi", "offer", "off"] as const;
/** Site type: development site, collective sale, whole building. */
export const OPPORTUNITY_TYPES = ["development", "collective", "whole"] as const;

/**
 * Twelve placeholder listings (P2). None of the six sold names may appear here. Off-market
 * sites carry only an approximate centre, so no exact point can ever reach the UI.
 */
const opportunities = defineCollection({
  loader: file("src/content/opportunities.json"),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      suburb: z.string(),
      status: z.enum(OPPORTUNITY_STATUSES),
      type: z.enum(OPPORTUNITY_TYPES),
      /** EOI closing date; absent when the card's right slot is `note` instead. */
      closes: z.coerce.date().optional(),
      /** Right slot when there is no closing date: "POA", "Register", "Sign the CA". */
      note: z.string().optional(),
      /** Two or three facts in the card's fact row: [{ value: "6,120 m²", label: "Area" }]. */
      facts: z
        .array(z.object({ value: z.string(), label: z.string() }))
        .min(2)
        .max(3),
      summary: z.string().optional(),
      /** Site centre; for off-market sites an approximate centre only. */
      coords: z.object({ lat: z.number(), lng: z.number() }),
      photo: image(),
      placeholder,
    }),
});

const TOPICS = ["market-reports", "planning-zoning", "collective-sales", "case-studies"] as const;

/** Articles (P7 cards, P8 body). MDX files in src/content/insights. */
const insights = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/insights" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      topic: z.enum(TOPICS),
      /** Card and hero excerpt. */
      excerpt: z.string(),
      author: z.object({ name: z.string(), initials: z.string().length(2), role: z.string().optional() }),
      date: z.coerce.date(),
      readMinutes: z.number().int().positive(),
      photo: image(),
      /** The P7 featured report. */
      featured: z.boolean().default(false),
      placeholder,
    }),
});

/** Eight people, shown as initials monograms only (P9 about, P11 contact). */
const team = defineCollection({
  loader: file("src/content/team.json"),
  schema: z.object({
    name: z.string(),
    initials: z.string().length(2),
    role: z.string(),
    /** The person is real (named on the live P11 design); false for invented people. */
    real: z.boolean(),
    /** Roles, direct lines and addresses are invented for every person. */
    placeholder,
    directLine: z.string().optional(),
    email: z.email().optional(),
    /** A brass ring is drawn on hover (P9: Mia Thompson). */
    ring: z.boolean().default(false),
  }),
});

/** Seventeen partner logos (P1, P5, P9). Check each partner has agreed to be shown. */
const partners = defineCollection({
  loader: file("src/content/partners.json"),
  schema: ({ image }) => z.object({ name: z.string(), logo: image(), placeholder }),
});

export const collections = { sales, opportunities, insights, team, partners };
