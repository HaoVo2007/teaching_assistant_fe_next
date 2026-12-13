// Keep the stage in 960 × 540 logical units; allocate pixels only when its display changes.
export function fitStage(p: CanvasRenderingContext2D, repaint?: () => void, cover = false) {
  const canvas = p.canvas
  const resize = () => {
    const {width, height} = canvas.getBoundingClientRect()
    if (!width || !height) return
    const fit = cover ? Math.max : Math.min
    const scale = Math.min(4, fit(width / 960, height / 540) * (window.devicePixelRatio || 1))
    const w = Math.max(1, Math.round(960 * scale)), h = Math.max(1, Math.round(540 * scale))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    p.setTransform(w / 960, 0, 0, h / 540, 0, 0)
    repaint?.()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener("resize", resize)
  resize()
  return () => { observer.disconnect(); window.removeEventListener("resize", resize) }
}

type Pen = CanvasRenderingContext2D
const silhouettes = new Map<string, Path2D>()
export function ink(p: Pen, outline: string, fill: string | CanvasGradient, edge?: string, weight = 1) {
  let path = silhouettes.get(outline)
  if (!path) { path = new Path2D(outline); silhouettes.set(outline, path) }
  p.fillStyle = fill
  p.fill(path)
  if (edge) { p.strokeStyle = edge; p.lineWidth = weight; p.lineJoin = "round"; p.stroke(path) }
}
export function shade(p: Pen, top: number, bottom: number, light: string, mid: string, dark: string) {
  const g = p.createLinearGradient(-4,top,4,bottom)
  g.addColorStop(0, light); g.addColorStop(.5,mid); g.addColorStop(1,dark)
  return g
}
export function glow(p: Pen, x: number, y: number, r: number, light: string, mid: string, dark: string) {
  const g = p.createRadialGradient(x - r * .35, y - r * .42, 0, x, y, r)
  g.addColorStop(0, light); g.addColorStop(.42, mid); g.addColorStop(1, dark)
  return g
}
const faces = ["#ffd5af","#eab18c","#bf8768","#f7c79c"]
const hair = ["#513546","#674331","#382f40","#955638"]
const fringes = [
  "M-11 -28 Q-13 -39 -3 -40 Q9 -42 12 -31 Q6 -30 3 -35 Q1 -30 -5 -29 L-4 -32 Q-8 -29 -9 -25Z",
  "M-11 -26 Q-15 -31 -10 -35 Q-12 -41 -5 -40 Q0 -45 4 -40 Q12 -42 12 -35 Q15 -30 10 -29 Q6 -30 6 -34 Q1 -29 -3 -32 Q-6 -26 -9 -28Z",
  "M-12 -28 C-13 -39 -3 -41 6 -37 Q10 -36 12 -39 Q14 -29 6 -29 L8 -32 Q2 -27 -4 -30 Q-9 -27 -9 -23Z",
]
export function drawPerson(p: Pen, id: number, shirt: string, step: number, gaze: number, alarm: boolean, hatLift?: number, pose?: { reach: number; blink: boolean; dizzy: boolean; grip?: {x:number;y:number} }) {
  const skin=faces[id%faces.length], trim="#493a48"
  const explorer=hatLift!==undefined
  for(const side of [-1,1]){
    const foot=side*(3+step*6)
    p.lineCap="round"; p.lineWidth=4; p.strokeStyle="#39475d"
    p.beginPath();p.moveTo(side*3,-7);p.lineTo(foot,-.5+side*step*2);p.stroke()
    p.save();p.translate(foot,-.5+side*step*2)
    ink(p,"M-3 -1 Q0 -3 2 -1 L5 0 Q6 3 2 3 L-3 3Z",explorer?"#74503f":"#f8edda",trim,.8)
    p.restore()
    p.strokeStyle=skin;p.lineWidth=3.7
    const grip=pose?.grip
    if(grip){
      const palmX=grip.x+side*4, palmY=grip.y+side*1.5
      p.lineJoin="round"
      p.beginPath();p.moveTo(side*5,-17)
      p.quadraticCurveTo(side*12+grip.x*.45,Math.max(-13,palmY+6),palmX,palmY)
      p.strokeStyle=trim;p.lineWidth=5.3;p.stroke()
      p.strokeStyle=skin;p.lineWidth=3.8;p.stroke()
      p.beginPath();p.ellipse(palmX,palmY,3.4,2.8,side*.3,0,Math.PI*2);p.fillStyle=skin;p.fill()
    } else {
    p.beginPath();p.moveTo(side*5,-17);p.lineTo(side*(9+step*2)+(pose?.reach ?? 0)*6,alarm?-24+step*3:-10+side*step*4-Math.abs(pose?.reach ?? 0)*8);p.stroke()
    }
  }
  if(explorer) ink(p,"M-6 -21 Q-13 -23 -13 -15 L-12 -9 Q-9 -5 -5 -9Z","#a57148","#624838")
  ink(p,"M-5 -20 Q0 -23 5 -20 L8 -16 L6 -13 L6 -6 Q0 -4 -7 -7 L-6 -14 L-9 -15Z",pose?shade(p,-21,-6,"#fff1cb",shirt,shirt):shirt,trim,1.15)
  ink(p,"M-5 -19 Q0 -16 5 -19 L2 -14 L0 -16 L-2 -14Z",explorer?"#ffd66a":"#fff1cb")
  if(pose && id%3===0) ink(p,"M-4 -17L-1 -17 -1 -14 3 -14 3 -17 5 -17 5 -8 -4 -8Z","#475e8d",trim,.6)
  if(pose && id%3===1) ink(p,"M-6 -12Q0 -10 6 -12L6 -10Q0 -8 -6 -10Z","#fff0ce")
  if(pose && id%6===4){
    ink(p,"M-8 -36Q-23 -42 -18 -27Q-15 -22 -12 -20Q-9 -26 -10 -32ZM8 -36Q22 -42 18 -27Q15 -22 13 -21Q10 -27 10 -32Z",hair[id%4],trim,1)
  }
  ink(p,"M-9 -29 C-10 -40 10 -42 12 -30 Q15 -18 4 -17 Q-6 -15 -9 -23 C-15 -22 -14 -30 -9 -29Z",pose?shade(p,-39,-16,"#fff0d3",skin,skin):skin,trim,1.15)
  ink(p,fringes[id%3],hair[id%4],trim,.85)
  ink(p,"M-9 -34 Q-6 -39 0 -38 Q-4 -37 -7 -34Z","#ffffff40")
  if(pose){
    ink(p,"M-8 -23Q-4 -25 -2 -23Q-3 -20 -7 -21ZM8 -23Q12 -25 12 -22Q10 -20 8 -21Z","#e79a8288")
    if(id%6===1) ink(p,"M-13 -34Q-11 -45 0 -44Q7 -44 11 -37L14 -35Q5 -33 -2 -36Q-8 -34 -13 -34Z",shirt,trim,1)
    if(id%6===3) ink(p,"M-10 -34Q-15 -40 -13 -42Q-8 -41 -7 -38Q-4 -43 -1 -41Q0 -37 -6 -35Z","#ffafca",trim,.75)
  }
  for(const x of [-3,6]){
    p.save();p.translate(x,-27)
    if (pose) {
      ink(p,"M-3 -5Q0 -7 3 -5Q0 -5 -3 -4Z",trim)
      if (pose.blink) p.scale(1,.16)
      if (pose.dizzy) {
        p.strokeStyle=trim;p.lineWidth=1;p.beginPath()
        for (let i=0;i<=22;i++) p.lineTo(Math.cos(i*.44)*i*.15, Math.sin(i*.44)*i*.15)
        p.stroke();p.restore();continue
      }
    }
    ink(p,"M-2.7 .6 C-3 -5 2 -5 2.9 -1 Q4 4 -.6 3.4 Q-2.4 3 -2.7 .6Z","#fffaf0","#674f52",.6)
    p.translate(gaze*.85,alarm?-.6:0)
    ink(p,"M-1.5 0 Q-2 -3 .2 -3 Q2 -3 2 0 Q1.8 3 -.4 2.5 Q-1.6 2 -1.5 0Z","#313448")
    p.fillStyle="#fff";p.fillRect(.25,-2.2,.95,1.1);p.restore()
  }
  ink(p,alarm?"M0 -21 Q2 -25 4 -21 Q5 -17 2 -18 Q0 -18 0 -21Z":"M0 -21 Q3 -19 6 -22 Q4 -16 0 -21Z","#9f534f")
  if(explorer){
    p.save();p.translate(-hatLift*.45,-hatLift)
    ink(p,"M-10 -37 Q-10 -46 -5 -46 Q-1 -44 3 -46 Q9 -47 10 -38Z","#efcd8c","#785638")
    ink(p,"M-10 -39 Q0 -36 10 -40 L11 -37 Q0 -33 -11 -36Z","#846049")
    ink(p,"M-15 -36 Q-10 -39 -4 -37 Q4 -36 14 -40 Q17 -38 12 -35 Q-4 -30 -14 -33Z","#fadd96","#89613f")
    p.restore()
  }
}
