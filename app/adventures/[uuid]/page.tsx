import styles from "./adventure-page.module.scss";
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
  const adventure = await loadAdventure(params);

  return (
    <section className={styles["adventure-page__section"]}>
      <h3 className={styles["adventure-page__section-title"]}>
        {adventure.name}
      </h3>
    </section>
  );
};

export default AdventurePage;
