import styles from "./adventure-page.module.scss";
import { getAdventureService } from "@lib/registry";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ uuid: string }>;
}): Promise<Metadata> {
  const { uuid } = await params;
  const adventure = await getAdventureService().getOne(uuid);

  if (!adventure) {
    notFound();
  }

  return { title: adventure.name };
}

const AdventurePage = async ({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) => {
  const { uuid } = await params;
  const adventure = await getAdventureService().getOne(uuid);

  if (!adventure) {
    notFound();
  }

  return (
    <section className={styles["adventure-page__section"]}>
      <h3 className={styles["adventure-page__section-title"]}>
        {adventure.name}
      </h3>
    </section>
  );
};

export default AdventurePage;
