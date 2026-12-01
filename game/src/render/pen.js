// Drawing pen shared by all sprite code: filled rects, ellipses, polygons and stroked polylines.

export const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

export const oval = (c, col, x, y, rx, ry = rx, rot = 0) => {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill();
};

export const poly = (c, col, pts) => {
  c.fillStyle = col;
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath(); c.fill();
};

export const lines = (c, col, w, ...runs) => {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath();
  for (const pts of runs) {
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  }
  c.stroke();
};

export const shadow = (c, x, y, rx, ry, a = 0.28) => oval(c, `rgba(10,15,10,${a})`, x, y, rx, ry);
