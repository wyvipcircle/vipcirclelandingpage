export const driverExtra = {
  id: "activities-private-driver",
  name: "Driver + Car",
  photo: "/media/booking-extras/private-driver.webp",
  illustrativePhoto: true,
  description: "Plan your day anywhere in Bali with a private car and driver. Set your own itinerary, travel at your own pace, and enjoy the island like a VIP.",
  rate: "IDR 1,000,000 / day",
  reviewOnly: true,
  consecutiveDays: true,
  packages: [{ id: "private-driver", name: "Private car and driver", rate: "IDR 1,000,000 / day", includes: ["Private car", "Driver", "Tailored itinerary in Bali"] }],
};

export const esimExtra = {
  id: "activities-bali-esim",
  name: "Bali Travel eSIM",
  description: "Set up your eSIM before you fly or when you arrive in Bali. Stay connected from the moment you land with coverage across Indonesia.",
  reviewOnly: true,
  requestOnly: true,
  packages: [{ id: "esim-request", name: "Plan and price to be confirmed", includes: [] }],
};

export const stayExtras = [driverExtra, esimExtra];
