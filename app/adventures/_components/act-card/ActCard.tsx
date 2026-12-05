import styles from "./act-card.module.scss";
import { translate } from "@/app/_dictionaries/dictionnary";
import { ActDto } from "@lib/act/dtos/act.dto";

type ActCardProps = {
  act: ActDto;
  /** Its place in the adventure, from 1 */
  number: number;
};

const ActCard = ({ act, number }: ActCardProps) => (
  <li className={styles["act-card"]} data-testid="act-card">
    <div className={styles["act-card__header"]}>
      <span className={styles["act-card__number"]}>{number}</span>
      <h4 className={styles["act-card__name"]}>{act.name}</h4>
    </div>
    {act.description && (
      <p
        className={styles["act-card__description"]}
        data-testid="act-card-description"
      >
        {act.description}
      </p>
    )}
    <span className={styles["act-card__chapters"]}>
      {translate("act.chapters", "adventure", {
        count: String(act.chapters.length),
      })}
    </span>
  </li>
);

export default ActCard;
