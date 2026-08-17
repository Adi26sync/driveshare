import { and, asc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Vehicle } from "@/db/schema";
import { scoreVehicle, type RankResult } from "./ranking";

export interface SearchFilters {
  city?: string;
  bodyType?: Vehicle["bodyType"];
  fuel?: Vehicle["fuel"];
  transmission?: Vehicle["transmission"];
  minSeats?: number;
  maxDailyPaise?: number;
  instantOnly?: boolean;
  sort?: "recommended" | "price_asc" | "price_desc" | "rating";
}

export interface RankedVehicle {
  vehicle: Vehicle;
  rank: RankResult;
}

/** Listable statuses — only genuinely bookable inventory appears in search. */
const LISTABLE = ["listed"] as const;

export async function listCities() {
  return db().select().from(schema.cities).orderBy(asc(schema.cities.name));
}

/**
 * Search + rank. Availability shown here is advisory; the booking transaction
 * is authoritative (PRD §11 concurrency rule). Ranking is applied in-process so
 * the reasons are explainable in the UI.
 */
export async function searchVehicles(
  filters: SearchFilters,
): Promise<RankedVehicle[]> {
  const conds = [inArray(schema.vehicles.status, LISTABLE)];
  if (filters.city) conds.push(eq(schema.vehicles.cityId, filters.city));
  if (filters.bodyType)
    conds.push(eq(schema.vehicles.bodyType, filters.bodyType));
  if (filters.fuel) conds.push(eq(schema.vehicles.fuel, filters.fuel));
  if (filters.transmission)
    conds.push(eq(schema.vehicles.transmission, filters.transmission));
  if (filters.minSeats)
    conds.push(gte(schema.vehicles.seats, filters.minSeats));
  if (filters.maxDailyPaise)
    conds.push(lte(schema.vehicles.dailyRatePaise, filters.maxDailyPaise));
  if (filters.instantOnly) conds.push(eq(schema.vehicles.instantBook, true));

  const rows = await db()
    .select()
    .from(schema.vehicles)
    .where(and(...conds));

  if (rows.length === 0) return [];

  const dailies = rows.map((r) => r.dailyRatePaise).sort((a, b) => a - b);
  const medianDailyPaise = dailies[Math.floor(dailies.length / 2)];
  const newestMs = Math.max(
    ...rows.map((r) => new Date(r.createdAt).getTime()),
  );

  const ranked: RankedVehicle[] = rows.map((vehicle) => ({
    vehicle,
    rank: scoreVehicle(vehicle, { medianDailyPaise, newestMs }),
  }));

  switch (filters.sort) {
    case "price_asc":
      ranked.sort(
        (a, b) => a.vehicle.dailyRatePaise - b.vehicle.dailyRatePaise,
      );
      break;
    case "price_desc":
      ranked.sort(
        (a, b) => b.vehicle.dailyRatePaise - a.vehicle.dailyRatePaise,
      );
      break;
    case "rating":
      ranked.sort((a, b) => b.vehicle.ratingBps - a.vehicle.ratingBps);
      break;
    default:
      ranked.sort((a, b) => b.rank.score - a.rank.score);
  }

  return ranked;
}

export async function getVehicleDetail(id: string) {
  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, id))
    .limit(1);
  if (!vehicle) return null;

  const [host] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, vehicle.hostId))
    .limit(1);

  const [hostProfile] = await db()
    .select()
    .from(schema.hostProfiles)
    .where(eq(schema.hostProfiles.userId, vehicle.hostId))
    .limit(1);

  const images = await db()
    .select()
    .from(schema.vehicleImages)
    .where(eq(schema.vehicleImages.vehicleId, id))
    .orderBy(asc(schema.vehicleImages.sortOrder));

  const reviews = await db()
    .select()
    .from(schema.reviews)
    .where(eq(schema.reviews.vehicleId, id))
    .orderBy(sql`${schema.reviews.createdAt} desc`)
    .limit(6);

  const documents = await db()
    .select()
    .from(schema.vehicleDocuments)
    .where(eq(schema.vehicleDocuments.vehicleId, id));

  return { vehicle, host, hostProfile, images, reviews, documents };
}

export async function getVehicleCountByCity() {
  const rows = await db()
    .select({
      cityId: schema.vehicles.cityId,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(schema.vehicles)
    .where(inArray(schema.vehicles.status, LISTABLE))
    .groupBy(schema.vehicles.cityId);
  return rows;
}
