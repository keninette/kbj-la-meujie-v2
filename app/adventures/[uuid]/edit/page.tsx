import styles from "./edit-adventure-page.module.scss";
import EditBasicData from "@/app/adventures/[uuid]/edit/components/EditBasicData";
import { translate } from "@/app/_dictionaries/dictionnary";
import { getUniverseService } from "@lib/registry";
import {
  generateAdventureMetadata,
  loadAdventure,
} from "@/app/adventures/_lib/load-adventure";

export const generateMetadata = generateAdventureMetadata;

const EditAdventurePage = async ({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) => {
  const translationsNamespace = "editAdventure";

  const [adventure, universes] = await Promise.all([
    loadAdventure(params),
    getUniverseService().getAll(),
  ]);

  return (
    <section className={styles["edit-adventure-page__section"]}>
      <h3 className={styles["edit-adventure-page__section-content-title"]}>
        {translate("basicData.title", translationsNamespace)}
      </h3>
      <div className={styles["edit-adventure-page__section-content"]}>
        <EditBasicData adventure={adventure} universes={universes} />
      </div>
    </section>
  );
};

export default EditAdventurePage;
