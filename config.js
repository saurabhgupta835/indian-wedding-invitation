// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to make the invitation yours.
//  Every name, date, venue and colour on the page comes from here.
// ─────────────────────────────────────────────────────────────
window.WEDDING_CONFIG = {
  bride: "Muskan",
  groom: "Sachin",
  hashtag: "#SachinWedsMuskan",

  // Main wedding moment (used for the countdown). Keep the +05:30 offset for India.
  weddingDateTime: "2027-05-13T19:00:00+05:30",
  weddingDateLabel: "Thursday, 13 May 2027",
  city: "Baghua, Uttar Pradesh",

  brideParents: "her loving family",
  groomParents: "Mrs. Pooja & Mr. Harishchandra Chauthi Gupta",
  invitationLine:
    "Together with their families, joyfully invite you to celebrate the wedding of",

  // WhatsApp number for RSVP, country code + number, digits only.
  // Example: "919876543210". Leave empty to copy the RSVP message instead.
  whatsappNumber: "918354886311",

  venueName: "Sachin's House",
  venueAddress: "Sachin's House, Baghua, Uttar Pradesh 272125",
  mapsQuery: "",
  mapsUrl: "https://maps.app.goo.gl/V341w9hrj1uRccVi8",

  events: [
    {
      name: "Shubh Haldi",
      icon: "haldi",
      dateLabel: "Wednesday, 12 May 2027",
      time: "Time to be announced",
      venue: "Sachin's House, Baghua",
      dressCode: "Yellow & white",
      dressColors: ["#f2c230","#f7e08a","#ffffff"],
      note: "Haldi, marigolds and blessings",
      start: "2027-05-12T10:00:00+05:30",
      end: "2027-05-12T13:00:00+05:30",
    },
    {
      name: "Shubh Vivah",
      icon: "wedding",
      dateLabel: "Thursday, 13 May 2027",
      time: "Time to be announced",
      venue: "Sachin's House, Baghua",
      dressCode: "Traditional festive",
      dressColors: ["#9d1b2e","#c9973f","#5c0e14"],
      note: "Jaimala, pheras and dinner",
      start: "2027-05-13T19:00:00+05:30",
      end: "2027-05-13T23:59:00+05:30",
    },
    {
      name: "Milan evam Vidai",
      icon: "mehendi",
      dateLabel: "Friday, 14 May 2027",
      time: "Time to be announced",
      venue: "Sachin's House, Baghua",
      dressCode: "Traditional festive",
      dressColors: ["#2e7d4f","#e9c46a","#9d1b2e"],
      note: "Milan and vidai blessings",
      start: "2027-05-14T09:00:00+05:30",
      end: "2027-05-14T12:00:00+05:30",
    },
    {
      name: "Bahu Bhoj",
      icon: "sangeet",
      dateLabel: "Friday, 14 May 2027",
      time: "Time to be announced",
      venue: "Sachin's House, Baghua",
      dressCode: "Festive",
      dressColors: ["#c1273f","#e9c46a","#7b2d8b"],
      note: "Bahu bhoj — feast and blessings",
      start: "2027-05-14T19:00:00+05:30",
      end: "2027-05-14T22:00:00+05:30",
    },
  ],

  // Digital shagun (optional): your UPI ID for the gift envelope.
  // Leave empty to hide the copy button. Demo value shown until replaced.
  upiId: "guptasaurabh98765-2@oksbi",
  upiName: "Sachin & Muskan",

  // Love-story timeline
  story: [
    { year: "2021", title: "First hello", text: "A crowded bookshop, one last copy of the same novel, and a conversation that refused to end." },
    { year: "2022", title: "Chai & long talks", text: "Monsoon evenings, cutting chai, and discovering we laughed at exactly the same things." },
    { year: "2024", title: "Families meet", text: "Two families, one big lunch, and blessings all around — the rishta was pakka." },
    { year: "2026", title: "The proposal", text: "Under a sky full of diyas, Sachin asked. Muskan said yes before he finished the question." },
    { year: "2027", title: "Forever begins", text: "Now we count the days until we celebrate with everyone we love. That includes you." },
  ],

  // Seed wishes shown on the wishes wall (guests can add their own)
  wishes: [
    { name: "Priya & Kabir", message: "Counting days! Can't wait for the haldi and vivah. 💃" },
    { name: "Sharma Family", message: "Heartiest congratulations to both families. See you in Baghua!" },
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
