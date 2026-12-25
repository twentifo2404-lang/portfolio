/** Geraham's photographs, with their real sizes so the page keeps their places while they load. */
export const photos = {
  arch: { src: "/websites/dental/arch.webp", width: 1380, height: 1200 },
  room: { src: "/websites/dental/room.webp", width: 1536, height: 1024 },
  kids: { src: "/websites/dental/kids.webp", width: 1536, height: 1024 },
  shoplot: { src: "/websites/dental/shoplot.webp", width: 1536, height: 1024 },
  desk: { src: "/websites/dental/desk.webp", width: 1290, height: 860 },
  xray: { src: "/websites/dental/xray.webp", width: 1290, height: 860 },
  camera: { src: "/websites/dental/camera.webp", width: 1290, height: 860 },
  pouches: { src: "/websites/dental/pouches.webp", width: 1290, height: 860 },
  plan: { src: "/websites/dental/plan.webp", width: 1290, height: 860 },
  "dr-1": { src: "/websites/dental/dr-1.webp", width: 800, height: 1000 },
  "dr-2": { src: "/websites/dental/dr-2.webp", width: 800, height: 1000 },
  "dr-3": { src: "/websites/dental/dr-3.webp", width: 800, height: 1000 },
};

export type PhotoName = keyof typeof photos;
