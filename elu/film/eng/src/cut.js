// The edit, counted in music: 112.5 beats a minute is exactly 16 frames a beat at 30 frames a second, so every cut can land on a drum.
export const BEAT = 16 / 30, BAR = 4 * BEAT, at = (bar, beat = 0) => bar * BAR + beat * BEAT;
export const CUT = [
  ['juggle', at(0), at(5)],      // juggling tailors, then the needle ties it all up
  ['stitch', at(5), at(10)],     // the name is sewn; cut, sew, press; three days
  ['fit', at(10), at(16)],       // one person in the middle, the outfit changes through an embroidery hoop
  ['phone', at(16), at(20)],     // the real shop: arrow, size, bag, free delivery
  ['make', at(20), at(22)],      // pick a colour, put your name on it
  ['night', at(22), at(23)],     // the switch
  ['steeze', at(23), at(25)],    // a zip opens
  ['crowd', at(25), at(28)],     // everybody, the name, the button
  ['chris', at(28), at(33)],     // who made the website
];
export const END = at(33);
