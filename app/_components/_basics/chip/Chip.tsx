import { cx } from "@/app/_lib/class-names";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import IconButton from "../icon-button/IconButton";
import Tooltip from "../tooltip/Tooltip";
import styles from "./chip.module.scss";

type ChipProps = {
  label: string;
  /** Shown before the label, e.g. a FontAwesomeIcon */
  icon?: React.ReactNode;
  tooltip?: string;
  /** Its label names the button for screen readers: no tooltip, which would
   * be in the way of the click */
  deleteAction?: { onClick: () => void; label: string };
  /** Greyed out, e.g. a resource with no use left */
  isDisabled?: boolean;
  className?: string;
  "data-testid"?: string;
};

/** A small rounded label, e.g. the attitude of an NPC */
const Chip = ({
  label,
  icon,
  tooltip,
  deleteAction,
  isDisabled,
  className,
  "data-testid": dataTestId,
}: ChipProps) => (
  <Tooltip content={tooltip}>
    <span
      className={cx(
        styles["chip"],
        isDisabled && styles["chip--disabled"],
        className,
      )}
      data-testid={dataTestId}
    >
      {icon && <span>{icon}</span>}
      {label}
      {deleteAction && (
        <IconButton
          variant={ButtonVariant.TERTIARY}
          tooltip={deleteAction.label}
          faIcon="xmark"
          faIconStyle={FaIconStyleEnum.SOLID}
          size={SizeEnum.XS}
          showTooltip={false}
          onClick={deleteAction.onClick}
          className={styles["chip__delete"]}
        />
      )}
    </span>
  </Tooltip>
);

export default Chip;
