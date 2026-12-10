import "server-only";

import { randomUUID } from "node:crypto";
import { dbConfigured, getDatabase } from "../cms/db";

export const exampleGuests = [
  { id: "maya", name: "Maya Santoso", country: "ID", photo: "/media/gathering-guests/maya.webp" },
  { id: "nico", name: "Nico Reyes", country: "PH", photo: "/media/gathering-guests/nico.webp" },
  { id: "aria", name: "Aria Tan", country: "AU", photo: "/media/gathering-guests/aria.webp" },
  { id: "adam", name: "Adam Iskandar", country: "MY", photo: "/media/gathering-guests/adam.webp" },
];

export async function publicGatheringGuests(event) {
  if (!dbConfigured()) return [];
  try {
    const db = await getDatabase();
    const [rows] = await db.execute(`
      SELECT id, name, country, photo IS NOT NULL AS hasPhoto
      FROM vip_gathering_guests WHERE event_id = ? AND public_profile = TRUE
      ORDER BY created_at, id
    `, [event]);
    return rows.map(({ id, name, country, hasPhoto }) => ({
      id, name, country, photo: hasPhoto ? `/gathering-photo/${id}` : null,
    }));
  } catch (error) {
    console.error("Could not load gathering guests", error.code || error.name);
    return [];
  }
}

export async function gatheringGuestPhoto(id) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id) || !dbConfigured()) return null;
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT photo FROM vip_gathering_guests WHERE id = ? AND public_profile = TRUE", [id]);
  return row?.photo ?? null;
}

export async function addGatheringGuest(event, guest) {
  const db = await getDatabase();
  await db.execute(`
    INSERT INTO vip_gathering_guests (id, event_id, name, email, phone, contact, country, public_profile, photo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE id = id
  `, [randomUUID(), event, guest.name, guest.email, guest.phone, guest.contact, guest.country, guest.publicProfile, guest.photo]);
}

export async function gatheringGuestContacts() {
  if (!dbConfigured()) return [];
  const db = await getDatabase();
  const [rows] = await db.execute(`
    SELECT id, event_id AS event, name, email, phone, contact, country
    FROM vip_gathering_guests ORDER BY created_at DESC, id
  `);
  return rows;
}
