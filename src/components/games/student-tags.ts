// Split at a word boundary so both halves of a long name stay visible on the tag.
export function nameLines(name: string) {
  const words = name.trim().split(/\s+/)
  if (words.length < 2) return words
  let split = 1
  let smallestDifference = Infinity
  for (let i = 1; i < words.length; i++) {
    const difference = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length)
    if (difference < smallestDifference) {
      smallestDifference = difference
      split = i
    }
  }
  return [words.slice(0, split).join(" "), words.slice(split).join(" ")]
}

export function drawTag(p: CanvasRenderingContext2D, lines: string[], x: number, top: number, width: number, fontSize: number, highlighted = false) {
  const lineHeight = fontSize + 1
  p.beginPath()
  p.roundRect(x - width / 2, top, width, lines.length * lineHeight + 4, 6)
  p.fillStyle = highlighted ? "#ffe89e" : "#26304b"
  p.fill()
  if (highlighted) {
    p.strokeStyle = "#7c492a"
    p.lineWidth = 2.5
    p.stroke()
  }
  p.font = `700 ${fontSize}px system-ui`
  p.textAlign = "center"
  p.textBaseline = "middle"
  p.fillStyle = highlighted ? "#442b33" : "#fff"
  lines.forEach((line, i) => p.fillText(line, x, top + 2 + (i + 0.5) * lineHeight, width - 6))
}
