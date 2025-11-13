import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { geocodeAddress } from "@/lib/geocode";
import { fetchViolationRecords } from "@/lib/violations";
import { assemblePropertyInsights } from "@/lib/insights";
import {
  PropertySearchRequest,
  PropertySearchResponse,
} from "@/lib/types";

const requestSchema = z
  .object({
    city: z.string().min(1, "City is required"),
    state: z
      .string()
      .min(2, "State is required")
      .transform((value) => value.trim().toUpperCase()),
    radiusMiles: z
      .number()
      .positive()
      .max(50)
      .optional()
      .default(5),
    limit: z
      .number()
      .int()
      .positive()
      .max(200)
      .optional()
      .default(25),
    minSeverity: z.string().optional(),
    zip: z
      .string()
      .regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format")
      .optional(),
  })
  .transform((value) => ({
    ...value,
    city: value.city.trim(),
  }));

export async function POST(request: NextRequest) {
  const startedAt = performance.now();

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten(),
      },
      { status: 422 },
    );
  }

  const searchRequest: PropertySearchRequest = parsed.data;

  const warnings: string[] = [];
  let geocode = null;

  try {
    geocode = await geocodeAddress({
      city: searchRequest.city,
      state: searchRequest.state,
      postalCode: searchRequest.zip,
    });
  } catch (error) {
    warnings.push(
      `Geocoding failed: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }

  const violationOutcome = await fetchViolationRecords({
    request: searchRequest,
    geocode,
  });

  warnings.push(...violationOutcome.warnings);

  const properties = await assemblePropertyInsights({
    request: searchRequest,
    violations: violationOutcome.records,
  });

  const response: PropertySearchResponse = {
    requestedAt: new Date().toISOString(),
    runtimeMs: Math.round(performance.now() - startedAt),
    request: searchRequest,
    properties: properties.map((property) => ({
      ...property,
      diagnostics: {
        ...property.diagnostics,
        datasetsQueried: Array.from(
          new Set([
            ...property.diagnostics.datasetsQueried,
            ...violationOutcome.datasetsUsed,
          ]),
        ),
      },
    })),
    warnings,
  };

  return NextResponse.json(response);
}
