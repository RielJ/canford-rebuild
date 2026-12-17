import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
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

export const collections = { sales };
