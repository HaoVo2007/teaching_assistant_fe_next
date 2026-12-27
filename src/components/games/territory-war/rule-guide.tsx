import { landDifficulty, values } from "./board"
import { MoveArt } from "./canvas"
import { territoryCopy, type Locale } from "./copy"
import { skillEnabled, skills, type Rules, type Skill } from "./engine"
import styles from "./territory.module.css"

const guide = {
  vi: {
    terrain: "Địa hình và điểm từng ô",
    terrainNote: "Ô 1–2 điểm có câu Dễ, ô 3 điểm có câu Vừa, ô 5 điểm có câu Khó. Chọn ô ít điểm để mở đường an toàn hoặc thử ô nhiều điểm để vươn lên. Bản đồ tự chọn kích thước theo số câu và số đội. Mỗi căn cứ có hai lối mở đầu. Khi bộ đề đủ câu Dễ, mỗi đội có một lối dễ để mở rộng. Vàng và kim cương được chia theo số bước đi từ các căn cứ. Ô hiếm nằm ở vùng tranh chấp chung. Núi, sông hồ và đất hoang không cho chiếm ô. Khi ô hết câu hỏi đúng mức, đội chọn một ô khác đang sáng hoặc chuyển lượt nếu hết lựa chọn. Căn cứ được bảo vệ suốt trận.",
    variants: "Tấn công và phòng thủ",
    attack: "Chọn ô đối thủ chung cạnh với đất của đội. Mỗi lần tấn công thường giảm 1 cấp phòng thủ. Nếu ô còn cấp phòng thủ, đối thủ vẫn giữ ô. Khi cấp phòng thủ về 0 hoặc thấp hơn, ô đổi chủ và bắt đầu lại ở cấp 1.",
    attackExample: "Ví dụ ô phòng thủ cấp 2 cần hai lần tấn công thường nếu đối thủ chưa gia cố hoặc đặt lá chắn.",
    build: "Chọn một ô đất đội đang giữ để tăng 1 cấp phòng thủ, tối đa cấp 3. Xây phòng thủ dùng một hành động của lượt và giữ nguyên điểm của ô.",
    skills: "Cách nhận và dùng 6 kỹ năng đặc biệt",
    earn: "Khi bật Kỹ năng đặc biệt, mỗi mốc 3, 6, 9… câu đúng liên tiếp có thể nhận một kỹ năng ngẫu nhiên. Đội giữ tối đa 2 kỹ năng, nên nếu túi đã đầy ở mốc đó thì chưa nhận thêm.",
    use: "Chọn kỹ năng đã có và một ô hợp lệ trước khi trả lời. Trả lời đúng mới dùng kỹ năng. Kỹ năng vừa nhận dùng được từ lượt sau. Trả lời sai hoặc hết giờ làm mất chuỗi đúng, kỹ năng đã tích vẫn còn.",
    on: "Đang bật",
    off: "Đang tắt",
    skillOn: "Có thể nhận",
    skillOff: "Kỹ năng đang tắt",
    attackRequired: "Cần bật tấn công",
    buildRequired: "Cần bật phòng thủ",
    skill: {
      rush: "Chiếm 2 ô trống trong cùng một lượt. Ô đầu phải cạnh đất của đội và có sẵn ô trống kế bên. Sau khi cắm cờ ở ô đầu, chọn ô thứ hai cạnh ô vừa chiếm, cùng độ khó hoặc dễ hơn. Chỉ trả lời câu của ô đầu và dùng 1 kỹ năng.",
      power: "Giảm 2 cấp phòng thủ của ô đối thủ liền kề. Ô cấp 1 hoặc 2 đổi chủ ngay. Ô cấp 3 còn cấp 1. Nếu có lá chắn, đòn bị chặn hoàn toàn và kỹ năng vẫn được tính là đã dùng.",
      shield: "Đặt lên một ô đất của đội chưa có lá chắn. Chặn trọn lần tấn công thường hoặc tấn công mạnh kế tiếp rồi biến mất. Lá chắn giữ nguyên cấp phòng thủ của ô khi chặn đòn.",
      bridge: "Xây cầu qua đúng một ô sông, hồ cạnh đất đang giữ để cắm cờ vào ô đất trống bên kia. Ô nước vẫn được 0 điểm. Kỹ năng này không vượt được núi.",
      fort: "Nâng ngay một ô đất của đội từ cấp 1 hoặc 2 lên cấp 3 trong một lượt.",
      scout: "Chiếm một ô đất trống cạnh đất của đội hoặc cách hai bước qua một ô đất trống khác. Nếu đi hai bước, chỉ cắm cờ ở ô đích. Ô trung gian vẫn để trống.",
    },
  },
  en: {
    terrain: "Terrain and tile values",
    terrainNote: "Tiles worth 1–2 points ask an Easy question, 3 points ask Medium, and 5 points ask Hard. Take a lower-risk route to expand or challenge a higher-value tile. The board size adapts to the question and team counts. Each base has two ways out. When the set has enough Easy questions, every team gets an Easy opening route. Gold and diamonds are balanced by walking distance from the bases, with scarce prizes in contested areas. Mountains, water and wilderness cannot be claimed. When a tile has no unused questions at its level, choose another highlighted tile or pass if none remain. Your base is protected throughout the match.",
    variants: "Challenges and defense",
    attack: "Target a rival tile sharing an edge with your territory. A normal challenge reduces defense by 1. The rival keeps the tile while its defense is above zero. At zero or below, ownership changes and defense resets to level 1.",
    attackExample: "A level 2 tile takes two normal challenges if the rival never reinforces or shields it.",
    build: "Raise defense on one owned land tile by 1, up to level 3. Reinforcing uses the turn’s action and leaves the tile’s point value unchanged.",
    skills: "How to earn and use all 6 special skills",
    earn: "With special skills enabled, every 3rd, 6th, 9th, and later multiple-of-three correct answer in a streak can award a random skill. A team holds at most two skills, so a full inventory skips that reward.",
    use: "Choose a stored skill and a valid tile before answering. A skill is used only after a correct answer. Newly earned skills can be used from your next turn. A wrong answer or timeout resets the streak and leaves stored skills available.",
    on: "Enabled",
    off: "Disabled",
    skillOn: "Can be earned",
    skillOff: "Special skills disabled",
    attackRequired: "Requires challenges",
    buildRequired: "Requires defense",
    skill: {
      rush: "Claim two neutral tiles in one turn. The first must border your land and have a neutral neighbor. Then select an adjacent tile at the same or a lower difficulty. Answer only the first tile’s question. Both claims use one skill.",
      power: "Reduce an adjacent rival tile’s defense by 2. A level 1 or 2 tile changes hands immediately, and a level 3 tile drops to level 1. A shield absorbs the whole hit and the skill is still consumed.",
      shield: "Place it on one owned land tile without an existing shield. It absorbs the next normal or strong challenge and then disappears. The blocked hit leaves defense unchanged.",
      bridge: "Build a bridge across one water tile next to your territory and claim neutral land on the other side. Water remains worth zero points. Mountains cannot be crossed with this skill.",
      fort: "Raise one owned land tile from defense level 1 or 2 straight to level 3 in one turn.",
      scout: "Claim a neutral tile bordering your land or up to two steps away through another neutral land tile. When moving two steps, only the destination is claimed.",
    },
  },
} satisfies Record<Locale, { skill: Record<Skill, string> } & Record<string, string | Record<Skill, string>>>

export function RuleGuide({ locale, rules, compact = false }: { locale: Locale; rules: Rules; compact?: boolean }) {
  const t = territoryCopy[locale]
  const g = guide[locale]

  return <div className={styles.guide}>
    {!compact && <>
      <ul className={styles.rules}>
        {t.howTo.map(([heading, description]) => <li key={heading}><strong>{heading}</strong><p>{description}</p></li>)}
      </ul>
      <details>
        <summary>{g.terrain}</summary>
        <p>{g.terrainNote}</p>
        <dl className={styles.terrainPoints}>
          {(Object.keys(values) as (keyof typeof values)[]).map(land => {
            const level = landDifficulty[land]
            return <div key={land}><dt>{t.lands[land]}</dt><dd>{values[land]} {t.points}{level && ` · ${t.levels[level]}`}</dd></div>
          })}
        </dl>
      </details>
    </>}
    <details>
      <summary>{g.variants}</summary>
      <ul className={styles.rules}>
        <li><strong>{t.moves.attack[0]}</strong> <span className={styles.ruleStatus} data-enabled={rules.attack}>{rules.attack ? g.on : g.off}</span>
          <p>{g.attack}</p><p>{g.attackExample}</p></li>
        <li><strong>{t.moves.build[0]}</strong> <span className={styles.ruleStatus} data-enabled={rules.build}>{rules.build ? g.on : g.off}</span>
          <p>{g.build}</p></li>
      </ul>
    </details>
    <details>
      <summary><span>{g.skills}</span> <span className={styles.ruleStatus} data-enabled={rules.skills}>{rules.skills ? g.on : g.off}</span></summary>
      <p>{g.earn}</p><p>{g.use}</p>
      <ul className={styles.rules}>
        {skills.map(skill => {
          const enabled = skillEnabled(rules, skill)
          const status = enabled ? g.skillOn : !rules.skills ? g.skillOff : skill === "fort" ? g.buildRequired : g.attackRequired
          return <li key={skill}>
            <div className={styles.skillHeading}><MoveArt move={skill}/><strong>{t.moves[skill][0]}</strong></div>
            <span className={styles.ruleStatus} data-enabled={enabled}>{status}</span>
            <p>{g.skill[skill]}</p>
          </li>
        })}
      </ul>
    </details>
  </div>
}
