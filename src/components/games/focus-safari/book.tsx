"use client"
import {animals} from "./species"
import {SafariStage} from "./stage"
import {defaults} from "./scene"
import type {Species} from "./rig"
import {safariCopy} from "./copy"
import styles from "./safari.module.css"
export function DiscoveryBook({ids,locale}:{ids:readonly Species[];locale:"vi"|"en"}){
  const t=safariCopy[locale],known=new Set(ids)
  return <section className={styles.book} aria-label={t.book}>
    <h2>{t.book}</h2>
    <div className={styles.bookGrid}>{animals.map(a=><article className={styles.animalCard} data-rarity={a.rarity} key={a.id}>
      <div className={styles.portrait}>{known.has(a.id)?<SafariStage options={{...defaults,view:a.id,action:"idle",quality:"low",zoom:.78}} animate={false} label={a[locale]}/>:<div className={styles.unknown} aria-label={t.unknown}>?</div>}</div>
      <div className={styles.animalMeta}><b>{known.has(a.id)?a[locale]:t.unknown}</b><span>{t[a.rarity]}</span></div>
      {known.has(a.id)&&<p>{locale==="vi"?a.factVi:a.factEn}</p>}
    </article>)}</div>
    <p className={styles.hint}>{t.note}</p>
  </section>
}
