import { Fragment } from "react";
import { CombatAction } from "@/app/_lib/types/combat-action.type";
import DetailedChip from "@/app/_components/_basics/detailed-chip/DetailedChip";
import CharacterPortrait from "@/app/combat-tracker/_components/_subcomponents/character-portrait/CharacterPortrait";
import { translate } from "@/app/_dictionaries/dictionnary";
import { isDisplayableImageUrl } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.images";
import {
  ActionGroup,
  describeActionDetails,
  parseActionCost,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import DamageText from "./_components/damage-text/DamageText";
import { splitResourceVariant } from "@/app/combat-tracker/_lib/action-resource.helper";
import {
  getWikiText,
  isWikiItemTranslated,
} from "@/app/combat-tracker/_lib/wiki-text.helper";
import TranslatedTooltip from "@/app/combat-tracker/_components/_subcomponents/translated-tooltip/TranslatedTooltip";
import ActionCostIcon from "@/app/combat-tracker/_components/_subcomponents/action-cost-icon/ActionCostIcon";

type ActionChipProps = {
  action: CombatAction;
  /** In a group of actions: its cost is not repeated, the group title shows it */
  group?: ActionGroup;
  /** Shows a remove button in the chip, e.g. in the edit form */
  onRemove?: () => void;
  /** Greyed out, e.g. when its resource has no use left */
  isDisabled?: boolean;
  /** Makes the chip a button, e.g. to play the action */
  onClick?: () => void;
};

/**
 * An action: icon, name (in french when translated), costs and details. Its
 * description and wiki link in a tooltip, under its original name and item.
 */
const ActionChip = ({
  action,
  group,
  onRemove,
  isDisabled,
  onClick,
}: ActionChipProps) => {
  const costs = action.costs
    .map(parseActionCost)
    .filter((cost) => cost.kind !== group);
  const french = getWikiText(action, "fr");
  // Not translated and named after its class resource: "Forme sauvage" for
  // "Wild Shape: Bear", whose name moves to the tooltip, and its variant
  // ("Bear") to the subtitle, to tell the forms apart
  const resourceVariant = isWikiItemTranslated(action)
    ? undefined
    : splitResourceVariant(action);
  const title = resourceVariant?.resourceName ?? french.name;
  const variant = resourceVariant?.variant;
  // "Bear · 2d6+FOR [icon] Tranchant · 1d4 [icon] Feu · CON · concentration"
  const details = [
    variant,
    ...(action.damages ?? []).map((damage, index) => (
      <DamageText key={`damage-${index}`} damage={damage} />
    )),
    describeActionDetails(action),
  ].filter(Boolean);
  const tooltipTitle = [action.name, action.item].filter(Boolean).join(" · ");

  return (
    <DetailedChip
      icon={
        isDisplayableImageUrl(action.iconUrl) ? (
          <CharacterPortrait
            src={action.iconUrl}
            alt=""
            width={32}
            height={32}
          />
        ) : undefined
      }
      title={title}
      titleAdornment={costs.map((cost, index) => (
        <ActionCostIcon key={`${cost.kind}-${index}`} cost={cost} />
      ))}
      subtitle={
        details.length > 0 &&
        details.map((detail, index) => (
          <Fragment key={index}>
            {index > 0 && " · "}
            {detail}
          </Fragment>
        ))
      }
      tooltip={
        (title !== action.name ||
          action.item ||
          french.description ||
          action.wikiLink) && (
          <TranslatedTooltip
            title={tooltipTitle}
            descriptions={{
              fr: french.description,
              en: getWikiText(action, "en").description,
            }}
            wikiLink={action.wikiLink}
          />
        )
      }
      deleteAction={
        onRemove && {
          onClick: onRemove,
          tooltip: translate("form.remove", "combatTracker"),
        }
      }
      isDisabled={isDisabled}
      onClick={onClick}
      data-testid="action-chip"
    />
  );
};

export default ActionChip;
