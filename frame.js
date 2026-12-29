"use strict";

/* The name in the header, drawn as the data field of a real CAN frame.
   A 0 bit is dominant (the two wires pull apart); a 1 bit is recessive (they meet).
   Bit stuffing is left out so every letter lines up with its own 8 bits. */
(() => {
  const ID = 0x120;
  const original = [..."Ibnul"].map((c) => c.charCodeAt(0));
  let data = [...original];
  let sentCrc;

  const bits = (n, len) => Array.from({ length: len }, (_, i) => (n >> (len - 1 - i)) & 1);
  const hex = (n, len = 2) => n.toString(16).toUpperCase().padStart(len, "0");

  // CRC-15-CAN over start bit, 11-bit ID, three control bits, length and data
  function crc15(bytes) {
    const stream = [0, ...bits(ID, 11), 0, 0, 0, ...bits(bytes.length, 4), ...bytes.flatMap((b) => bits(b, 8))];
    let crc = 0;
    for (const bit of stream) {
      const flip = bit ^ ((crc >> 14) & 1);
      crc = (crc << 1) & 0x7fff;
      if (flip) crc ^= 0x4599;
    }
    return crc;
  }

  const letters = [...document.querySelectorAll(".letter")];
  const verdict = document.getElementById("verdict");
  const next = document.getElementById("next");
  const W = 1000 / 40;

  function wave(levelFor) {
    let d = "";
    data.flatMap((b) => bits(b, 8)).forEach((bit, i) => {
      const y = levelFor(bit);
      d += `${i ? "L" : "M"}${i * W} ${y}L${(i + 1) * W} ${y}`;
    });
    return d;
  }

  // A different letter or number on every click
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  function randomByte(i) {
    let b;
    do b = CHARS.charCodeAt(Math.floor(Math.random() * CHARS.length));
    while (b === data[i] || b === original[i]);
    return b;
  }

  // Narrow a wide character until it fits above its own byte
  function fit(el, changed) {
    const span = el.firstElementChild;
    span.style.fontStretch = "";
    if (!changed) return;
    for (const width of [125, 110, 95, 80, 62]) {
      span.style.fontStretch = `${width}%`;
      if (span.offsetWidth <= el.clientWidth * 0.98) break;
    }
  }

  function draw() {
    const changed = data.map((b, i) => b !== original[i]);
    letters.forEach((el, i) => {
      const c = String.fromCharCode(data[i]);
      el.firstElementChild.textContent = c;
      el.setAttribute("aria-label", `Tamper with the character ${c}`);
      el.classList.toggle("bad", changed[i]);
      fit(el, changed[i]);
    });
    document.getElementById("can-h").setAttribute("d", wave((b) => (b ? 58 : 6)));
    document.getElementById("can-l").setAttribute("d", wave((b) => (b ? 62 : 114)));
    document.getElementById("grid").innerHTML =
      data.flatMap((b, i) => bits(b ^ original[i], 8)).map((c, k) => (c ? `<rect x="${k * W}" y="0" width="${W}" height="120"/>` : "")).join("") +
      [0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 200}" x2="${i * 200}" y1="0" y2="120"/>`).join("");
    document.getElementById("bytes").innerHTML =
      data.map((b, i) => `<span class="${changed[i] ? "bad" : ""}">0x${hex(b)}</span>`).join("");

    const crc = crc15(data);
    const forged = changed.some(Boolean);
    if (!forged) {
      verdict.textContent = "My name, sent as a CAN frame (the messages car computers use to talk to each other). Click a letter to change it.";
      next.hidden = true;
    } else if (crc !== sentCrc) {
      verdict.textContent = `The data now needs checksum 0x${hex(crc, 4)} but the frame still carries 0x${hex(sentCrc, 4)}, so the receiver throws it away.`;
      next.textContent = "Fix the checksum";
      next.hidden = false;
    } else {
      verdict.textContent = "The checksum is right again and the receiver accepts your fake frame, because CAN has no way to check who sent it. My PhD is about catching frames like this one.";
      next.textContent = "Put my name back";
      next.hidden = false;
    }
  }

  letters.forEach((el, i) => el.addEventListener("click", () => {
    data[i] = randomByte(i);
    draw();
  }));
  next.addEventListener("click", () => {
    if (crc15(data) !== sentCrc) sentCrc = crc15(data);
    else { data = [...original]; sentCrc = crc15(data); letters[0].focus(); }
    draw();
  });

  sentCrc = crc15(data);
  draw();
})();
