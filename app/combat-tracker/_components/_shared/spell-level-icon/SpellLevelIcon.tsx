import styles from "./spell-level-icon.module.scss";

type SpellLevelIconProps = { level: string };

/**
 * Like in the game: a light blue square with a spell level, "0" for a cantrip.
 * Decorative: its name is given by the element around it.
 */
const SpellLevelIcon = ({ level }: SpellLevelIconProps) => (
  <span className={styles["spell-level-icon"]} aria-hidden>
    {level}
  </span>
);

export default SpellLevelIcon;
