import styles from "./adventure-tile.module.scss";
import SplitButton from "@components/_basics/split-button/SplitButton";
import { translate } from "@/app/_dictionaries/dictionnary";
import { AdventureListDto } from "@lib/adventure/dtos/adventure-list.dto";
import Image from "next/image";
import Link from "next/link";
import LinkWithIcon from "@components/_basics/link-with-icon/LinkWithIcon";
import Tooltip from "@components/_basics/tooltip/Tooltip";
import { FaIconStyleEnum } from "@lib/enums/fa-icon.style.enum";
import { routes } from "@lib/routes";

type AdventureTileProps = {
  adventure: AdventureListDto;
};

const AdventureTile = ({ adventure }: AdventureTileProps) => {
  const translationsName = "adventuresList";

  return (
    <li className={styles["adventure-tile"]}>
      {adventure?.universe?.icon && (
        <Tooltip content={adventure.universe.name}>
          <Image
            src={`/assets/universes/${adventure.universe.icon}`}
            alt={adventure.universe.name}
            width={100}
            height={100}
            className={styles["adventure-tile__image"]}
          />
        </Tooltip>
      )}
      <div className={styles["adventure-tile__content"]}>
        <div className={styles["adventure-tile__name"]}>
          <LinkWithIcon
            label={""}
            href={routes.editAdventure(adventure.uuid)}
            faIcon={"pen-to-square"}
            title={translate("edit", translationsName)}
            className={styles["adventure-tile__name-action"]}
          />
          <p className={styles["adventure-tile__name-text"]}>
            <Link
              href={routes.adventure(adventure.uuid)}
              className={styles["adventure-tile__name-link"]}
            >
              {adventure.name}
            </Link>
          </p>
        </div>
        <div className={styles["adventure-tile__actions"]}>
          <SplitButton
            options={[
              {
                label: translate("newSession", translationsName),
                onClick: () => {},
              },
              {
                label: "Arti, mystères & compagnie",
                onClick: () => {},
              },
              {
                label: "Le clan des tocards",
                onClick: () => {},
              },
            ]}
            faIcon="play"
            faIconStyle={FaIconStyleEnum.SOLID}
          />
        </div>
      </div>
    </li>
  );
};

export default AdventureTile;
