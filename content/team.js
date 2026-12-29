export const team = [
  { name: "Rahul Kumar Mahato", role: "Lead developer", image: "/images/rahul_cover.webp", bio: "Rahul turns complex ideas into clean, playable systems that drive our games.", linkedin: "https://www.linkedin.com/in/rahul-kumar-mahato-36938931a", github: "https://github.com/rahul-240505" },
  { name: "Narayan Satapathy", role: "3D artist and UI/UX", image: "/images/narayan_cover.webp", bio: "Narayan shapes the look and feel of our worlds with sharp 3D art and intuitive design.", linkedin: "https://www.linkedin.com/in/narayan-satapathy-a242341b3", github: "https://github.com/Narayan69" },
  { name: "Vivek Kumar", role: "2D artist", image: "/images/vivek_cover.webp", bio: "Vivek defines our visual style through bold concepts and detailed 2D artwork.", linkedin: "https://www.linkedin.com/in/vivek-kashyap-b24b59295", github: "https://github.com/vivekkashyap17" },
  { name: "Ayush Sinha", role: "Game programmer", image: "/images/ayush_cover.webp", bio: "Ayush engineers core gameplay systems and builds the tech behind our online presence.", linkedin: "https://www.linkedin.com/in/ayush-sinha-70046a319", github: "https://github.com/AyushSinha2603" },
];

const files = (names) => names.map((n) => `/images/${n}.webp`);
export const albums = [
  { title: "IGDC 2025", date: "More photos coming soon", cover: "/images/igdc25_cover.webp", photos: files(["igdc25_cover"]) },
  { title: "IGDC 2024", date: "November 2024", cover: "/images/ig_cover.webp", photos: files(["ig_cover", "ig6", "ig1", "ig8", "ig2", "ig9", "ig3", "ig4", "ig5", "ig7"]) },
  { title: "HackINNO 2024", date: "August 2024", cover: "/images/inno_cover.webp", photos: files(["inno_cover", "inno1", "inno2", "inno3", "inno4", "inno5", "inno6", "inno7"]) },
];
