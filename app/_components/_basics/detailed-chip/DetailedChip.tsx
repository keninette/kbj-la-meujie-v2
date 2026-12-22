import type { ReactNode } from "react";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import { cx } from "@/app/_lib/class-names";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import IconButton from "../icon-button/IconButton";
import Tooltip from "../tooltip/Tooltip";
import styles from "./detailed-chip.module.scss";

type DetailedChipProps = {
  /** A 32px image; an empty square without it */
  icon?: ReactNode;
  title: string;
  /** Shown after the title, e.g. the costs of an action */
  titleAdornment?: ReactNode;
  /** The muted line under the title */
  subtitle?: ReactNode;
  /** Shown on hover and focus */
  tooltip?: ReactNode;
  /** Buttons shown before the delete button, e.g. to change a quantity */
  actions?: ReactNode;
  /** Its label names the button for screen readers: no tooltip, which would
   * be in the way of the click */
  deleteAction?: { onClick: () => void; label: string };
  /** Greyed out, e.g. an action whose resource has no use left */
  isDisabled?: boolean;
  /** Makes the chip a button; not with actions or a delete button, nor when
   * disabled */
  onClick?: () => void;
  /** SizeEnum.S: the title alone, e.g. in a summary */
  size?: SizeEnum.M | SizeEnum.S;
  "data-testid"?: string;
};

/**
 * A chip with an icon, a title and a subtitle, e.g. an action or a condition.
 * Its tooltip, if any, on hover and focus.
 */
const DetailedChip = ({
  icon,
  title,
  titleAdornment,
  subtitle,
  tooltip,
  actions,
  deleteAction,
  isDisabled,
  onClick,
  size = SizeEnum.M,
  "data-testid": dataTestId,
}: DetailedChipProps) => {
  const isSmall = size === SizeEnum.S;
  // A button can't hold other buttons
  const isClickable =
    Boolean(onClick) && !isDisabled && !deleteAction && !actions;
  const Root = isClickable ? "button" : "span";
  const chip = (
    <Root
      className={cx(
        styles["detailed-chip"],
        Boolean(tooltip) && styles["detailed-chip--with-tooltip"],
        isClickable && styles["detailed-chip--clickable"],
        isDisabled && styles["detailed-chip--disabled"],
        isSmall && styles["detailed-chip--s"],
      )}
      {...(isClickable
        ? { type: "button" as const, onClick }
        : { tabIndex: tooltip ? 0 : undefined })}
      data-testid={dataTestId}
    >
      {!isSmall && (
        <span className={styles["detailed-chip__icon"]} aria-hidden={!icon}>
          {icon}
        </span>
      )}
      <span className={styles["detailed-chip__text"]}>
        <span className={styles["detailed-chip__title"]}>
          <span
            className={cx(
              styles["detailed-chip__name"],
              isSmall && styles["detailed-chip__name--s"],
            )}
          >
            {title}
          </span>
          {!isSmall && titleAdornment}
        </span>
        {!isSmall && subtitle && (
          <span className={styles["detailed-chip__subtitle"]}>{subtitle}</span>
        )}
      </span>
      {/* Together, closer than the text, centered */}
      {(actions || deleteAction) && (
        <span className={styles["detailed-chip__actions"]}>
          {actions}
          {deleteAction && (
            <IconButton
              variant={ButtonVariant.TERTIARY}
              tooltip={deleteAction.tooltip}
              faIcon="xmark"
              faIconStyle={FaIconStyleEnum.SOLID}
              size={SizeEnum.XS}
              showTooltip={false}
              onClick={deleteAction.onClick}
              className={styles["detailed-chip__delete"]}
            />
          )}
        </span>
      )}
    </Root>
  );

  return <Tooltip content={tooltip}>{chip}</Tooltip>;
};

export default DetailedChip;
