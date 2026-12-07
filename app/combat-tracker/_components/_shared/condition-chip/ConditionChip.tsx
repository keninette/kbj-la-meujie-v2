import DetailedChip from "@/app/_components/_basics/detailed-chip/DetailedChip";
import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import { translate } from "@/app/_dictionaries/dictionnary";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import { CombatCondition } from "@/app/_lib/types/combat-condition.type";
import { findBg3Condition } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-conditions";
import {
  describeConditionDuration,
  describeConditionSave,
  getConditionName,
} from "@/app/combat-tracker/_lib/combat-condition.helper";
import CharacterPortrait from "@/app/combat-tracker/_components/_shared/character-portrait/CharacterPortrait";
import TranslatedTooltip from "@/app/combat-tracker/_components/_shared/translated-tooltip/TranslatedTooltip";
import { getConditionText } from "@/app/combat-tracker/_lib/condition-text.helper";

type ConditionChipProps = {
  condition: CombatCondition;
  /** Shows a remove button in the chip, e.g. in the edit form */
  onRemove?: () => void;
  /** "small": its name alone, its duration and save move to the tooltip */
  size?: "regular" | "small";
  "data-testid"?: string;
};

/**
 * A condition: its icon, its name, and under it its duration and saving
 * throw, e.g. "3 tours (depuis le tour 2) · 🛡 CON DD 13". A Baldur's Gate 3
 * condition also has its icon, names, description and wiki link in a tooltip.
 */
const ConditionChip = ({
  condition,
  onRemove,
  size,
  "data-testid": dataTestId,
}: ConditionChipProps) => {
  const bg3Condition = findBg3Condition(condition.bg3ConditionId);
  const name = getConditionName(condition);
  const duration = describeConditionDuration(condition);
  const save = describeConditionSave(condition);
  const details = (duration || save) && (
    <>
      {duration}
      {duration && save && " · "}
      {save && (
        <>
          <FontAwesomeIcon
            faIcon="shield-halved"
            faIconStyle={FaIconStyleEnum.SOLID}
            aria-hidden
          />{" "}
          {save}
        </>
      )}
    </>
  );
  const tooltipDetails = size === "small" ? details : undefined;

  return (
    <DetailedChip
      icon={
        bg3Condition && (
          <CharacterPortrait
            src={bg3Condition.iconUrl}
            alt=""
            width={32}
            height={32}
          />
        )
      }
      title={name}
      subtitle={details}
      tooltip={
        bg3Condition ? (
          <TranslatedTooltip
            name={name}
            originalName={getConditionText(bg3Condition, "en").name}
            iconUrl={bg3Condition.iconUrl}
            details={tooltipDetails}
            descriptions={{
              fr: getConditionText(bg3Condition, "fr").description,
              en: getConditionText(bg3Condition, "en").description,
            }}
            wikiLink={bg3Condition.wikiLink}
          />
        ) : (
          tooltipDetails && (
            <TranslatedTooltip name={name} details={tooltipDetails} />
          )
        )
      }
      deleteAction={
        onRemove && {
          onClick: onRemove,
          tooltip: translate("form.remove", "combatTracker"),
        }
      }
      size={size}
      data-testid={dataTestId}
    />
  );
};

export default ConditionChip;
