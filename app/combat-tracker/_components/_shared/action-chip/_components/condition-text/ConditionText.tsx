import CharacterPortrait from "@/app/combat-tracker/_components/_shared/character-portrait/CharacterPortrait";
import {
  findBg3ConditionByPage,
  removeConditionSuffix,
} from "@/app/combat-tracker/_lib/combat-condition.helper";
import { getConditionText } from "@/app/combat-tracker/_lib/condition-text.helper";
import styles from "./condition-text.module.scss";

type ConditionTextProps = { page: string };

/**
 * A condition the action applies: one of ours with its icon and french name,
 * another one with its wiki name ("Rage Impeded")
 */
const ConditionText = ({ page }: ConditionTextProps) => {
  const condition = findBg3ConditionByPage(page);
  if (!condition) {
    return removeConditionSuffix(page);
  }
  return (
    <span className={styles["condition-text"]}>
      <CharacterPortrait
        src={condition.iconUrl}
        alt=""
        width={16}
        height={16}
        className={styles["condition-text__icon"]}
      />
      {getConditionText(condition).name}
    </span>
  );
};

export default ConditionText;
