const photoList = document.getElementById("photoList");
const framePreview = document.getElementById("framePreview");
const downloadAllBtn = document.getElementById("downloadAllBtn");

/* FRAME SELECTION */
const selectedFrame = sessionStorage.getItem("selectedFrame");

const frameMap = {
  frame1: "overlay-frame1.png",
  frame2: "overlay-frame2.png",
  frame3: "overlay-frame3.png"
};

const overlaySrc = frameMap[selectedFrame] || "overlay.png";

/* APPLY PREVIEW OVERLAY */
const overlayImg = document.querySelector(".overlay");
overlayImg.src = overlaySrc;

/* FRAME CONSTANTS */
const CANVAS_WIDTH = 610;
const CANVAS_HEIGHT = 1810;

/* PHOTO SLOTS — DESIGN OVERLAY TO THESE */
const slots = [
  { x: 55, y: 110,  w: 500, h: 300 },
  { x: 55, y: 460,  w: 500, h: 300 },
  { x: 55, y: 815,  w: 500, h: 300 },
  { x: 55, y: 1175, w: 500, h: 300 }
];

/* Load photos */
const photos = JSON.parse(sessionStorage.getItem("photos") || "[]");

/* LEFT SIDE */
photos.forEach((src, i) => {
  const item = document.createElement("div");
  item.className = "photo-item";

  const img = document.createElement("img");
  img.src = src;

  const btn = document.createElement("button");
  btn.textContent = `Download Photo ${i + 1}`;
  btn.onclick = () => {
    const a = document.createElement("a");
    a.href = src;
    a.download = `photo-${i + 1}.png`;
    a.click();
  };

  item.append(img, btn);
  photoList.appendChild(item);
});

/* PREVIEW PHOTOS */
photos.forEach((src, i) => {
  const img = document.createElement("img");
  img.src = src;
  img.className = "photo";

  const slot = slots[i];
  img.style.top = (slot.y / CANVAS_HEIGHT * 100) + "%";
  img.style.left = (slot.x / CANVAS_WIDTH * 100) + "%";
  img.style.width = (slot.w / CANVAS_WIDTH * 100) + "%";
  img.style.height = (slot.h / CANVAS_HEIGHT * 100) + "%";

  framePreview.appendChild(img);
});

/* DOWNLOAD FULL STRIP */
downloadAllBtn.onclick = async () => {
  if (photos.length !== 4) {
    alert("Need exactly 4 photos");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");

  const loadedPhotos = await Promise.all(photos.map(loadImage));
  const overlay = await loadImage(overlaySrc);


  loadedPhotos.forEach((img, i) => drawCover(ctx, img, slots[i]));
  ctx.drawImage(overlay, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "photobooth-strip.png";
  a.click();
};

/* HELPERS */
function loadImage(src) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => res(img);
    img.src = src;
  });
}

function drawCover(ctx, img, slot) {
  const ir = img.width / img.height;
  const sr = slot.w / slot.h;

  let sx, sy, sw, sh;
  if (ir > sr) {
    sh = img.height;
    sw = sh * sr;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = sw / sr;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.w, slot.h);
}
