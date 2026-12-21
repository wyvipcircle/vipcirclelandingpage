export function bookingGuest(contact) {
  if (!contact) return null;
  const name = [contact.firstName, contact.lastName].map((part) => typeof part === "string" ? part.trim() : "");
  const email = typeof contact.email === "string" ? contact.email.trim() : "";
  const phone = typeof contact.phone === "string" ? contact.phone.trim() : "";
  if (name.some((part) => !part || part.length > 60) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (phone && (phone.length > 30 || !/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6))) return null;
  return { name: name.join(" "), email, phone: phone || null };
}
