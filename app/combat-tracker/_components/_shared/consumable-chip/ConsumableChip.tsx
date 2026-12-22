import { CombatConsumable } from "@/app/_lib/types/combat-consumable.type";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import DetailedChip from "@/app/_components/_basics/detailed-chip/DetailedChip";
import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import IconButton from "@/app/_components/_basics/icon-button/IconButton";
import IconText from "@/app/_components/_basics/icon-text/IconText";
import { translate } from "@/app/_dictionaries/dictionnary";
import styles from "./consumable-chip.module.scss";

const TYPE_ICONS: Record<ConsumableTypeEnum, string> = {
  [ConsumableTypeEnum.POTION]: "flask",
  [ConsumableTypeEnum.SCROLL]: "scroll",
  [ConsumableTypeEnum.OBJECT]: "box",
};

type ConsumableChipProps = {
  consumable: CombatConsumable;
  /** Shows the − and + buttons */
  onQuantityChange?: (quantity: number) => void;
  /** Shows a remove button in the chip, e.g. in the edit form */
  onRemove?: () => void;
};

/**
 * A consumable: the icon of its type, its quantity and label, and when it
 * recharges. Greyed out at 0, but kept.
 */
const ConsumableChip = ({
  consumable: { label, quantity, type, recharge },
  onQuantityChange,
  onRemove,
}: ConsumableChipProps) => {
  const getText = (key: string) => translate(key, "combatTracker");

  return (
    <DetailedChip
      icon={
        <FontAwesomeIcon
          faIcon={TYPE_ICONS[type]}
          faIconStyle={FaIconStyleEnum.SOLID}
          className={styles["consumable-chip__icon"]}
          aria-hidden
        />
      }
      title={translate("consumable.title", "combatTracker", {
        quantity: String(quantity),
        label,
      })}
      subtitle={
        recharge && (
          <IconText faIcon="arrows-rotate">
            {getText(`actions.recharge.${recharge}`)}
          </IconText>
        )
      }
      actions={
        onQuantityChange && (
          // + above −
          <span className={styles["consumable-chip__quantity-buttons"]}>
            <IconButton
              variant={ButtonVariant.TERTIARY}
              tooltip={getText("consumable.increase")}
              faIcon="plus"
              faIconStyle={FaIconStyleEnum.SOLID}
              size={SizeEnum.XS}
              showTooltip={false}
              onClick={() => onQuantityChange(quantity + 1)}
              data-testid="consumable-increase"
            />
            <IconButton
              variant={ButtonVariant.TERTIARY}
              tooltip={getText("consumable.decrease")}
              faIcon="minus"
              faIconStyle={FaIconStyleEnum.SOLID}
              size={SizeEnum.XS}
              showTooltip={false}
              onClick={() => onQuantityChange(quantity - 1)}
              isDisabled={quantity === 0}
              data-testid="consumable-decrease"
            />
          </span>
        )
      }
      deleteAction={
        onRemove && {
          onClick: onRemove,
          label: getText("form.remove"),
        }
      }
      isDisabled={quantity === 0}
      data-testid="consumable-chip"
    />
  );
};

export default ConsumableChip;
