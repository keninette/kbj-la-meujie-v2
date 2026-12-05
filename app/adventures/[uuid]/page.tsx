import styles from "./adventure-page.module.scss";
import ActCard from "@/app/adventures/_components/act-card/ActCard";
import { translate } from "@/app/_dictionaries/dictionnary";
import ContainerBox from "@components/_basics/container-box/ContainerBox";
import {
  generateAdventureMetadata,
  loadAdventure,
} from "@/app/adventures/_lib/load-adventure";

export const generateMetadata = generateAdventureMetadata;

const AdventurePage = async ({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) => {
  const translationsNamespace = "adventure";
  const adventure = await loadAdventure(params);

  return (
    <ContainerBox as="section" className={styles["adventure-page__section"]}>
      <div className={styles["adventure-page__header"]}>
        <span className={styles["adventure-page__caption"]}>
          {translate("kind", translationsNamespace)}
        </span>
        <h3 className={styles["adventure-page__title"]}>{adventure.name}</h3>
      </div>
      {adventure.acts.length > 0 && (
        <div
          className={styles["adventure-page__acts"]}
          data-testid="adventure-acts"
        >
          <span className={styles["adventure-page__caption"]}>
            {translate("acts", translationsNamespace)}
          </span>
          <ul className={styles["adventure-page__acts-list"]}>
            {adventure.acts.map((act, index) => (
              <ActCard key={act.id} act={act} number={index + 1} />
            ))}
          </ul>
        </div>
      )}
    </ContainerBox>
  );
};

export default AdventurePage;
