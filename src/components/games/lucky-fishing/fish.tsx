import { useId } from "react"
import styles from "./fishing.module.css"

export const fishSpecies = [
  { body: "#ffce48", dark: "#ed8b19", light: "#fff2a6", fin: "#f6a623", shape: "M35 45C48 12 104 12 120 42C138 75 103 100 72 91C51 87 41 73 35 65Z", tail: "M40 48Q22 22 10 28Q3 38 14 57Q0 73 12 82Q29 83 43 64Z" },
  { body: "#35cfff", dark: "#1475ce", light: "#a9f4ff", fin: "#1992ea", shape: "M35 49C51 29 83 13 106 26C125 36 134 46 130 60C125 85 90 94 58 80Q38 73 35 62Z", tail: "M42 50Q25 44 8 29Q6 48 17 56Q7 65 8 83Q30 76 42 64Z" },
  { body: "#ff88b8", dark: "#d83c82", light: "#ffcee2", fin: "#f35d9d", shape: "M34 56C37 31 55 21 78 20C109 18 131 35 130 59C129 83 106 95 81 92C56 90 38 78 34 66Z", tail: "M42 55Q16 23 8 40Q5 51 16 58Q4 66 12 79Q24 88 42 66Z" },
  { body: "#ff9956", dark: "#db5427", light: "#ffdfaa", fin: "#f4732c", shape: "M35 51C49 25 69 19 88 22C112 24 132 41 130 60C127 80 110 91 85 90C59 88 47 78 35 65Z", tail: "M41 50Q22 29 10 35Q3 40 11 55Q2 70 12 78Q25 85 42 64Z" },
  { body: "#9ce464", dark: "#4f9a55", light: "#e9ff9b", fin: "#ffae43", shape: "M34 54C47 23 87 9 113 27Q139 46 129 66C119 88 84 99 59 83Q41 73 34 63Z", tail: "M41 53Q25 47 9 27Q2 50 14 57Q2 71 10 88Q34 77 42 65Z" },
  { body: "#ba97ff", dark: "#6751bc", light: "#f3dcff", fin: "#9f6fe1", shape: "M35 55C44 47 46 21 63 21Q73 22 78 17Q100 12 119 34C137 52 133 66 119 78Q98 96 67 90Q47 86 35 65Z", tail: "M42 53Q23 33 13 37Q1 41 14 57Q0 67 11 79Q26 81 42 64Z" },
] as const

const viewBox = "0 0 144 110"

function FishArtwork({ species, id }: { species: number; id: string }) {
  const { body, dark, light, fin, shape, tail } = fishSpecies[species]
  const paint = (part: string) => `url(#${id}-${part})`
  return <>
    <defs>
      <radialGradient id={`${id}-skin`} cx="36%" cy="22%" r="86%" fx="32%" fy="18%">
        <stop stopColor={light}/><stop offset=".33" stopColor={body}/><stop offset=".77" stopColor={dark}/><stop offset="1" stopColor="#423758"/>
      </radialGradient>
      <linearGradient id={`${id}-silk`} x1="0" y1="0" x2=".55" y2="1">
        <stop stopColor={light}/><stop offset=".38" stopColor={fin}/><stop offset=".8" stopColor={dark}/><stop offset="1" stopColor={body}/>
      </linearGradient>
      <radialGradient id={`${id}-pearl`} cx=".35" cy=".25" r=".88"><stop stopColor="white"/><stop offset=".66" stopColor="#fff9e7"/><stop offset="1" stopColor="#a5b9ce"/></radialGradient>
      <clipPath id={`${id}-outline`}><path d={shape}/></clipPath>
    </defs>
    <g strokeLinejoin="round" strokeLinecap="round">
      <g className={styles.tail}>
        <path d={tail} fill={paint("silk")} stroke={dark} strokeWidth="2.2"/>
        <path d="M36 55Q23 50 13 38M35 59Q22 59 16 56M37 62Q26 70 15 76" fill="none" stroke={light} strokeWidth="1.7" opacity=".72"/>
      </g>
      <path d="M50 39C53 25 49 17 57 12Q61 10 66 15C75 3 84 9 86 16Q97 11 103 28L85 36ZM55 78Q59 102 76 99Q85 98 94 83" fill={paint("silk")} stroke={dark} strokeWidth="2.2"/>
      <path d={shape} fill={paint("skin")} stroke={dark} strokeWidth="2.4"/>
      <g clipPath={paint("outline")}>
        {species===3 && <path d="M48 13Q65 49 51 92M78 12Q98 49 77 99" fill="none" stroke="#fff0da" strokeWidth="10"/>}
        {species===4 && <g fill="none" strokeWidth="9"><path d="M48 18Q59 52 48 88" stroke="#fb8ba5"/><path d="M59 15Q71 52 60 94" stroke="#ffd469"/><path d="M71 13Q84 51 74 95" stroke="#85ded7"/></g>}
        <path d="M34 59C53 76 74 87 96 82Q119 77 132 60Q122 102 72 100Q39 96 34 59Z" fill={light} opacity=".49"/>
        <path d="M49 42C58 27 77 20 91 23C78 24 70 30 64 36Q55 44 49 42Z" fill="white" opacity=".55"/>
        <path d="M48 51q4 5 8-1m4-7q4 5 8-1m2 9q4 5 8-1" fill="none" stroke={light} opacity=".65" strokeWidth="1.8"/>
      </g>
      <g className={styles.fin}>
        <path d="M79 57C69 57 53 61 53 70C55 79 69 83 78 72Q83 66 79 57Z" fill={paint("silk")} stroke={dark} strokeWidth="2"/>
        <path d="M75 62Q65 63 59 69M75 66Q70 70 65 73" fill="none" stroke={light} strokeWidth="1.5"/>
      </g>
      <path d="M91 48C92 28 113 25 121 39C128 54 117 66 102 64Q89 62 91 48Z" fill={dark} opacity=".55"/>
      <ellipse cx="106" cy="47" rx="14" ry="16" fill={paint("pearl")}/>
      <ellipse cx="109" cy="47" rx="9.5" ry="12" fill="#467888"/><ellipse cx="110" cy="45.5" rx="7.7" ry="9.3" fill="#20283d"/>
      <ellipse cx="112" cy="41" rx="3.6" ry="4" fill="#fff"/><circle cx="105" cy="50" r="1.7" fill="#d7fffa"/>
      <path d="M111 66q6-5 12-2-4 7-12 5Z" fill="#ff9a94" opacity=".72"/>
      <path d="M115 59q6 5 12-1-3 9-10 6Z" fill="#643746"/>
      {species===5 && <path d="m126 14 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff2ab"/>}
    </g>
  </>
}

export function FishSymbols({ prefix }: { prefix: string }) {
  return <defs>{fishSpecies.map((_, species) => <symbol key={species} id={`${prefix}-fish-${species}`} viewBox={viewBox}>
    <FishArtwork species={species} id={`${prefix}-paint-${species}`}/>
  </symbol>)}</defs>
}

export function Fish({ species }: { species: number }) {
  const id = useId()
  return <svg viewBox={viewBox} aria-hidden="true" focusable="false"><FishArtwork species={species} id={id}/></svg>
}
