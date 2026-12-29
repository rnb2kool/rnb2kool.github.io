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

  function draw() {
    const changed = data.map((b, i) => b !== original[i]);
    letters.forEach((el, i) => {
      const c = String.fromCharCode(data[i]);
      el.firstElementChild.textContent = c;
      el.setAttribute("aria-label", `Flip a bit in the letter ${c}`);
      el.classList.toggle("bad", changed[i]);
    });
    document.getElementById("can-h").setAttribute("d", wave((b) => (b ? 58 : 6)));
    document.getElementById("can-l").setAttribute("d", wave((b) => (b ? 62 : 114)));
    document.getElementById("grid").innerHTML =
      changed.map((c, i) => (c ? `<rect x="${(i * 8 + 7) * W}" y="0" width="${W}" height="120"/>` : "")).join("") +
      [0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 200}" x2="${i * 200}" y1="0" y2="120"/>`).join("");
    document.getElementById("bytes").innerHTML =
      data.map((b, i) => `<span class="${changed[i] ? "bad" : ""}">0x${hex(b)}</span>`).join("");

    const crc = crc15(data);
    const forged = changed.some(Boolean);
    if (!forged) {
      verdict.textContent = "This is my name as a CAN frame, the message format inside most cars. Press a letter to tamper with it.";
      next.hidden = true;
    } else if (crc !== sentCrc) {
      verdict.textContent = `You flipped a bit. The checksum should now be 0x${hex(crc, 4)} but the frame still says 0x${hex(sentCrc, 4)}, so the receiver drops it.`;
      next.textContent = "Recompute the checksum";
      next.hidden = false;
    } else {
      verdict.textContent = "The checksum matches, so the receiver accepts your forged frame. CAN never checks who sent it. Catching that is what my research is about.";
      next.textContent = "Restore my name";
      next.hidden = false;
    }
  }

  letters.forEach((el, i) => el.addEventListener("click", () => {
    data[i] ^= 1;
    if (data.every((b, k) => b === original[k])) sentCrc = crc15(original);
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
