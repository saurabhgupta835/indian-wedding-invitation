// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to make the invitation yours.
//  Every name, date, venue and colour on the page comes from here.
// ─────────────────────────────────────────────────────────────
window.WEDDING_CONFIG = {
  bride: "Ananya",
  groom: "Rohan",
  hashtag: "#AnanyaWedsRohan",

  // Main wedding moment (used for the countdown). Keep the +05:30 offset for India.
  weddingDateTime: "2027-02-13T19:00:00+05:30",
  weddingDateLabel: "Saturday, 13 February 2027",
  city: "Jaipur, Rajasthan",

  brideParents: "Mrs. Kavita & Mr. Rajesh Sharma",
  groomParents: "Mrs. Sunita & Mr. Anil Deshmukh",
  invitationLine:
    "Together with their families, joyfully invite you to celebrate the wedding of",

  // WhatsApp number for RSVP, country code + number, digits only.
  // Example: "919876543210". Leave empty to copy the RSVP message instead.
  whatsappNumber: "",

  venueName: "The Courtyard, Haveli Chandravati",
  venueAddress: "Jaipur, Rajasthan",
  mapsQuery: "Haveli Chandravati Jaipur Rajasthan",

  events: [
    {
      name: "Mehendi",
      icon: "mehendi",
      dateLabel: "Thursday, 11 February 2027",
      time: "4:00 PM onwards",
      venue: "The Banyan Courtyard",
      dressCode: "Shades of green",
      dressColors: ["#2e7d4f","#7fb069","#dce8c8"],
      note: "Henna, dholki and lots of dancing",
      start: "2027-02-11T16:00:00+05:30",
      end: "2027-02-11T20:00:00+05:30",
    },
    {
      name: "Haldi",
      icon: "haldi",
      dateLabel: "Friday, 12 February 2027",
      time: "10:00 AM onwards",
      venue: "Marigold Lawns",
      dressCode: "Yellow & white",
      dressColors: ["#f2c230","#f7e08a","#ffffff"],
      note: "Turmeric, marigolds and blessings",
      start: "2027-02-12T10:00:00+05:30",
      end: "2027-02-12T13:00:00+05:30",
    },
    {
      name: "Sangeet",
      icon: "sangeet",
      dateLabel: "Friday, 12 February 2027",
      time: "7:00 PM onwards",
      venue: "Darbar Ballroom",
      dressCode: "Festive glam",
      dressColors: ["#7b2d8b","#c1273f","#e9c46a"],
      note: "Family performances & DJ night",
      start: "2027-02-12T19:00:00+05:30",
      end: "2027-02-12T23:00:00+05:30",
    },
    {
      name: "Wedding",
      icon: "wedding",
      dateLabel: "Saturday, 13 February 2027",
      time: "7:00 PM · Baraat 5:00 PM",
      venue: "The Courtyard, Haveli Chandravati",
      dressCode: "Traditional festive",
      dressColors: ["#9d1b2e","#c9973f","#5c0e14"],
      note: "Jaimala, pheras and dinner",
      start: "2027-02-13T19:00:00+05:30",
      end: "2027-02-13T23:59:00+05:30",
    },
  ],

  // Digital shagun (optional): your UPI ID for the gift envelope.
  // Leave empty to hide the copy button. Demo value shown until replaced.
  upiId: "ananya.rohan@okhdfcbank",
  upiName: "Ananya & Rohan",

  // Love-story timeline
  story: [
    { year: "2021", title: "First hello", text: "A crowded bookshop, one last copy of the same novel, and a conversation that refused to end." },
    { year: "2022", title: "Chai & long talks", text: "Monsoon evenings, cutting chai, and discovering we laughed at exactly the same things." },
    { year: "2024", title: "Families meet", text: "Two families, one big lunch, and blessings all around — the rishta was pakka." },
    { year: "2026", title: "The proposal", text: "Under a sky full of diyas, Rohan asked. Ananya said yes before he finished the question." },
    { year: "2027", title: "Forever begins", text: "Now we count the days until we celebrate with everyone we love. That includes you." },
  ],

  // Seed wishes shown on the wishes wall (guests can add their own)
  wishes: [
    { name: "Priya & Kabir", message: "Counting days! Can't wait to dance at the sangeet. 💃" },
    { name: "Sharma Family", message: "Heartiest congratulations to both families. See you in Jaipur!" },
    { name: "Aunty Meena", message: "May your life together be as sweet as the mithai. Blessings always. 🙏" },
  ],

  // Replace `image` with your own photo paths, e.g. "photos/1.jpg".
  // Leave image empty to show the illustrated placeholder card.
  memories: [
    { caption: "The first hello", image: "", tone: "rose" },
    { caption: "Chai & long talks", image: "", tone: "gold" },
    { caption: "The proposal", image: "", tone: "maroon" },
    { caption: "Families meet", image: "", tone: "green" },
    { caption: "Engaged", image: "", tone: "peach" },
    { caption: "Counting days", image: "", tone: "plum" },
  ],
};
