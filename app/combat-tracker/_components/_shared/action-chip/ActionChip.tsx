import { Fragment, type ReactNode } from "react";
import { CombatAction } from "@/app/_lib/types/combat-action.type";
import DetailedChip from "@/app/_components/_basics/detailed-chip/DetailedChip";
import IconText from "@/app/_components/_basics/icon-text/IconText";
import CharacterPortrait from "@/app/combat-tracker/_components/_shared/character-portrait/CharacterPortrait";
import { translate } from "@/app/_dictionaries/dictionnary";
import { isDisplayableImageUrl } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.images";
import {
  ActionGroup,
  describeArea,
  describeDuration,
  describePush,
  describeRange,
  describeRecharge,
  parseActionCost,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import DamageText from "./_components/damage-text/DamageText";
import ConditionText from "./_components/condition-text/ConditionText";
import { splitResourceVariant } from "@/app/combat-tracker/_lib/action-resource.helper";
import {
  getWikiText,
  isWikiItemTranslated,
} from "@/app/combat-tracker/_lib/wiki-text.helper";
import TranslatedTooltip from "@/app/combat-tracker/_components/_shared/translated-tooltip/TranslatedTooltip";
import ActionCostIcon from "@/app/combat-tracker/_components/_shared/action-cost-icon/ActionCostIcon";
import SpellLevelIcon from "@/app/combat-tracker/_components/_shared/spell-level-icon/SpellLevelIcon";
import Tooltip from "@/app/_components/_basics/tooltip/Tooltip";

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
  /** "small": its name alone, its details only in the tooltip */
  size?: "regular" | "small";
};

/** "a · b · c" */
const joinWithDots = (items: ReactNode[]) =>
  items.map((item, index) => (
    <Fragment key={index}>
      {index > 0 && " · "}
      {item}
    </Fragment>
  ));

/**
 * An action: icon, name (in french when translated), costs and details. Its
 * icon, names (the original one with its item), every detail, description
 * and wiki link in a tooltip.
 */
const ActionChip = ({
  action,
  group,
  onRemove,
  isDisabled,
  onClick,
  size,
}: ActionChipProps) => {
  const costs = action.costs
    .map(parseActionCost)
    .filter((cost) => cost.kind !== group);
  const french = getWikiText(action, "fr");
  const english = getWikiText(action, "en");
  // Not translated and named after its class resource: "Forme sauvage" for
  // "Wild Shape: Bear", whose name moves to the tooltip, and its variant
  // ("Bear") to the subtitle, to tell the forms apart
  const resourceVariant = isWikiItemTranslated(action)
    ? undefined
    : splitResourceVariant(action);
  const title = resourceVariant?.resourceName ?? french.name;
  const variant = resourceVariant?.variant;
  // "Bear · 2d6+FOR [icon] Tranchant · 1d4 [icon] Feu · 🛡 CON · concentration
  // · ⟳ CR"
  const details = [
    variant,
    ...(action.damages ?? []).map((damage, index) => (
      <DamageText key={`damage-${index}`} damage={damage} />
    )),
    action.save && (
      <IconText key="save" faIcon="shield-halved">
        {action.save}
      </IconText>
    ),
    action.isConcentration &&
      translate("actions.concentration", "combatTracker"),
    action.recharge && (
      <IconText key="recharge" faIcon="arrows-rotate">
        {describeRecharge(action.recharge)}
      </IconText>
    ),
  ].filter(Boolean);
  const subtitle = details.length > 0 && joinWithDots(details);
  // Only in the tooltip: "↔ 18 m · ◎ Rayon 4 m · ⌛ 10 tours · ✋ Repousse de
  // 2 m · [icon] À terre"
  const effects = [
    action.range && (
      <IconText key="range" faIcon="arrows-left-right">
        {describeRange(action.range)}
      </IconText>
    ),
    action.area && (
      <IconText key="area" faIcon="circle-dot">
        {describeArea(action.area, action.areaMeters)}
      </IconText>
    ),
    action.duration && (
      <IconText key="duration" faIcon="hourglass-half">
        {describeDuration(action.duration)}
      </IconText>
    ),
    action.push && (
      <IconText key="push" faIcon="hand">
        {describePush(action.push)}
      </IconText>
    ),
    ...(action.conditions ?? []).map((page) => (
      <ConditionText key={page} page={page} />
    )),
  ].filter(Boolean);
  const isCantrip = action.spellLevel === 0;
  const cantripLabel = translate("actions.cantrip", "combatTracker");
  // Its costs, then a "0" square for a cantrip, which costs no spell slot
  // (another spell's slot is in its costs). In the chip's tooltip, without
  // their own tooltip.
  const renderIcons = (showTooltip: boolean) => (
    <>
      {costs.map((cost, index) => (
        <ActionCostIcon
          key={`${cost.kind}-${index}`}
          cost={cost}
          showTooltip={showTooltip}
        />
      ))}
      {isCantrip && (
        <Tooltip content={showTooltip && cantripLabel}>
          <span role="img" aria-label={cantripLabel}>
            <SpellLevelIcon level="0" />
          </span>
        </Tooltip>
      )}
    </>
  );
  const hasIcons = costs.length > 0 || isCantrip;
  const originalName = [action.name, action.item].filter(Boolean).join(" · ");
  // Everything at once, whatever the chip's size: "[icons] · [subtitle]",
  // then the effects on their own line
  const firstLine = (hasIcons || subtitle) && (
    <>
      {renderIcons(false)}
      {hasIcons && subtitle && " · "}
      {subtitle}
    </>
  );
  const tooltipDetails = (firstLine || effects.length > 0) && (
    <>
      {firstLine}
      {firstLine && effects.length > 0 && <br />}
      {joinWithDots(effects)}
    </>
  );
  // Not when it would only repeat the name, e.g. an action typed by hand
  const hasTooltip = Boolean(
    isDisplayableImageUrl(action.iconUrl) ||
    originalName !== title ||
    tooltipDetails ||
    french.description ||
    french.higherLevels ||
    action.wikiLink,
  );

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
      titleAdornment={renderIcons(true)}
      subtitle={subtitle}
      tooltip={
        hasTooltip && (
          <TranslatedTooltip
            name={title}
            originalName={originalName}
            iconUrl={action.iconUrl}
            details={tooltipDetails || undefined}
            descriptions={{
              fr: french.description,
              en: english.description,
            }}
            higherLevels={{
              fr: french.higherLevels,
              en: english.higherLevels,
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
      size={size}
      data-testid="action-chip"
    />
  );
};

export default ActionChip;
