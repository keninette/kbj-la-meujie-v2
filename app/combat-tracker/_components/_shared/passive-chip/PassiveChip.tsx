import { CombatPassive } from "@/app/_lib/types/combat-passive.type";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import DetailedChip from "@/app/_components/_basics/detailed-chip/DetailedChip";
import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import CharacterPortrait from "@/app/combat-tracker/_components/_shared/character-portrait/CharacterPortrait";
import TranslatedTooltip from "@/app/combat-tracker/_components/_shared/translated-tooltip/TranslatedTooltip";
import { translate } from "@/app/_dictionaries/dictionnary";
import { isDisplayableImageUrl } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.images";
import { getPassiveText } from "@/app/combat-tracker/_lib/passive-text.helper";
import styles from "./passive-chip.module.scss";

type PassiveChipProps = {
  passive: CombatPassive;
  /** Shows a remove button in the chip, e.g. in the edit form */
  onRemove?: () => void;
  /** SizeEnum.S: its name alone */
  size?: SizeEnum.M | SizeEnum.S;
};

/**
 * A passive: icon and name (in french when translated). Its icon, names,
 * description and wiki link in a tooltip.
 */
const PassiveChip = ({ passive, onRemove, size }: PassiveChipProps) => {
  const { iconUrl, wikiLink } = passive;
  const french = getPassiveText(passive, "fr");
  // Not when it would only repeat the name, e.g. a passive typed by hand
  const hasTooltip = Boolean(
    isDisplayableImageUrl(iconUrl) ||
    passive.name !== french.name ||
    french.description ||
    wikiLink,
  );

  return (
    <DetailedChip
      icon={
        isDisplayableImageUrl(iconUrl) ? (
          <CharacterPortrait src={iconUrl} alt="" width={32} height={32} />
        ) : (
          // A passive typed by hand, or without an icon on the wiki
          <FontAwesomeIcon
            faIcon="book-open"
            faIconStyle="solid"
            className={styles["passive-chip__default-icon"]}
            aria-hidden
          />
        )
      }
      title={french.name}
      tooltip={
        hasTooltip && (
          <TranslatedTooltip
            name={french.name}
            originalName={passive.name}
            iconUrl={iconUrl}
            descriptions={{
              fr: french.description,
              en: getPassiveText(passive, "en").description,
            }}
            wikiLink={wikiLink}
          />
        )
      }
      deleteAction={
        onRemove && {
          onClick: onRemove,
          tooltip: translate("form.remove", "combatTracker"),
        }
      }
      size={size}
      data-testid="passive-chip"
    />
  );
};

export default PassiveChip;
