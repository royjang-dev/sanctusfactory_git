// Shapes, colours and helpers shared by the two logo animations: logo-intro.js (first page of a visit) and
// logo-click.js (click on the logo).
//
// Shapes are in the pixels of public/img/logo.png (725 x 295), so the last frame matches the image exactly.
// If the logo image changes, update LOGO, RINGS, GLYPHS and the arrow shapes.
export const COLORS = { red: '#c00000', green: '#548235', blue: '#0070c0', black: '#000000' };
export const SLATE = '#64748b';
export const LOGO = { width: 725, x: 160, y: 135.5 }; // image width and centre of the target
export const RINGS = [['red', 114, 25.5], ['green', 63.5, 25]]; // colour, radius, line width
export const GLYPHS = [[312, 94], [414, 49], [463, 103], [577, 27], [621, 104]]; // U - A I M: x and width in the image
export const GLYPH_Y = 76;
export const GLYPH_H = 115;

export const SHOT_SCALE = 0.75; // the arrow is a little smaller next to the bow and target
export const SHOT_THICKNESS = SHOT_SCALE * 0.72; // and slimmer than the one in the logo
export const NOCK = 165 * SHOT_SCALE; // from the middle of the arrow to the string
export const TIP = 194.5 * SHOT_SCALE; // from the middle of the arrow to its tip
export const GRIP = 262; // positions along the axis of the bow
export const STRING_REST = 165;
export const STRING_DRAWN = 15;
export const AIM = -Math.PI / 4; // the bow and the launch point up to the right, like the arrow in the logo
export const LANDING = Math.PI / 6;

export const clamp = (v) => Math.min(1, Math.max(0, v));
export const part = (t, from, to) => clamp((t - from) / (to - from));
export const mix = (a, b, p) => a + (b - a) * p;
export const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
export const easeOut = (p) => 1 - (1 - p) ** 3;
export const easeOutBack = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
export const random = (min, max) => min + Math.random() * (max - min);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The arrow points right along x, with its middle at 0.
export function arrowBack(c) { // feathers and shaft, up to the middle
    c.beginPath();
    c.moveTo(-194.5, -30); c.lineTo(-147.5, -30); c.lineTo(-132, -14.5); c.lineTo(3, -14.5);
    c.quadraticCurveTo(14, 0, 3, 15.2);
    c.lineTo(-132, 15.2); c.lineTo(-147.5, 30); c.lineTo(-194.5, 30); c.lineTo(-165, 0);
    c.fill();
}
export function arrowFront(c, from = 0) { // shaft and head, from the middle to the tip
    c.fillRect(from, -14.5, 160 - from, 29.5);
    c.beginPath();
    c.moveTo(157, -29); c.lineTo(194.5, 0); c.lineTo(157, 29);
    c.fill();
}

export function target(c) {
    RINGS.forEach(([color, radius, width]) => {
        c.strokeStyle = COLORS[color];
        c.lineWidth = width;
        c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.stroke();
    });
    c.fillStyle = COLORS.blue;
    c.beginPath(); c.arc(0, 0, 25.5, 0, Math.PI * 2); c.fill();
}

export function drawBow(c, pull, stringX, holding) {
    const tipX = mix(172, 118, pull);
    const tipY = mix(140, 116, pull);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = SLATE;
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(tipX, -tipY); c.lineTo(stringX, 0); c.lineTo(tipX, tipY); c.stroke();
    c.strokeStyle = '#334155';
    c.lineWidth = 12;
    [-1, 1].forEach((side) => {
        c.beginPath();
        c.moveTo(GRIP, 0);
        c.bezierCurveTo(GRIP + 12, side * 60, tipX + 62, side * (tipY - 32), tipX, side * tipY);
        c.stroke();
    });
    c.lineWidth = 19;
    c.beginPath(); c.moveTo(GRIP + 1, -20); c.lineTo(GRIP + 1, 20); c.stroke();
    if (holding) {
        c.save();
        c.translate(stringX + NOCK, 0);
        c.scale(SHOT_SCALE, SHOT_THICKNESS);
        c.fillStyle = COLORS.black;
        arrowBack(c); arrowFront(c);
        c.restore();
    }
}
