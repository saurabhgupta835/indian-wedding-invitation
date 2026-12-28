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

  // Rishta timeline (arranged marriage, family blessings)
  story: [
    { year: "🙏", title: "Rishta aaya", text: "Bado ke aashirwad aur parivaar ki marzi se Muskan aur Sachin ka rishta tay hua." },
    { year: "🏠", title: "Parivaar mile", text: "Dono parivaar mile, baatcheet hui, aur khushi-khushi rishta pakka ho gaya." },
    { year: "💍", title: "Rishta pakka", text: "Parivaar ke aashirwad ke saath shubh muhurat nikala gaya — 13 May 2027." },
    { year: "🎉", title: "Shaadi ki taiyaari", text: "Haldi, Vivah, Milan-Vidai aur Bahu Bhoj — teen din ka utsav Baghua mein." },
    { year: "❤️", title: "Nayi shuruaat", text: "Aapke aashirwad ke saath Muskan aur Sachin apne naye jeevan ki shuruaat karenge." },
  ],

  // Seed wishes shown on the wishes wall (guests can add their own)
  wishes: [
    { name: "Priya & Kabir", message: "Shaadi ki taiyaari 🎉! Can't wait for the haldi and vivah. 💃" },
    { name: "Sharma Family", message: "Heartiest congratulations to both families. See you in Baghua!" },
    { name: "Aunty Meena", message: "May your life together be as sweet as the mithai. Blessings always. 🙏" },
  ],

  // Replace `image` with your own photo paths, e.g. "photos/1.jpg".
  // Leave image empty to show the illustrated placeholder card.
  memories: [
    { caption: "Rishta aaya 🙏", image: "", tone: "rose" },
    { caption: "Parivaar ki mulakat 🏠", image: "", tone: "gold" },
    { caption: "Rishta pakka 💍", image: "", tone: "maroon" },
    { caption: "Bado ka aashirwad 🙏", image: "", tone: "green" },
    { caption: "Shubh muhurat ✨", image: "", tone: "peach" },
    { caption: "Shaadi ki taiyaari 🎉", image: "", tone: "plum" },
  ],
};
