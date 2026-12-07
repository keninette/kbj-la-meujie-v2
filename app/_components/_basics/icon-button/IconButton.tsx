import { cx } from "@/app/_lib/class-names";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import FontAwesomeIcon from "../font-awesome-icon/FontAwesomeIcon";
import Tooltip from "../tooltip/Tooltip";
import styles from "./icon-button.module.scss";

type IconButtonProps = {
  faIcon: string;
  faIconStyle?: FaIconStyleEnum;
  variant?: ButtonVariant;
  /** SizeEnum.S: as high as the text around it, e.g. in a line of text;
   * SizeEnum.XS: with a smaller icon too, e.g. in a chip */
  size?: SizeEnum;
  onClick?: () => void;
  isDisabled?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
  /** Names the button for screen readers, and is shown in its tooltip */
  tooltip: string;
  showTooltip?: boolean;
  /** For a button that shows or hides something */
  "aria-expanded"?: boolean;
  "data-testid"?: string;
};

const IconButton = ({
  faIcon,
  faIconStyle = FaIconStyleEnum.REGULAR,
  variant = ButtonVariant.FAB,
  size = SizeEnum.M,
  onClick,
  isDisabled,
  type = "button",
  className,
  tooltip,
  showTooltip = true,
  "aria-expanded": ariaExpanded,
  "data-testid": dataTestId,
}: IconButtonProps) => (
  <Tooltip content={showTooltip && tooltip}>
    <button
      className={cx(
        styles["icon-button"],
        styles[`icon-button--${variant}`],
        size !== SizeEnum.M && styles[`icon-button--${size}`],
        className,
      )}
      onClick={onClick}
      disabled={isDisabled}
      type={type}
      aria-label={tooltip}
      aria-expanded={ariaExpanded}
      data-testid={dataTestId}
    >
      <FontAwesomeIcon faIcon={faIcon} faIconStyle={faIconStyle} />
    </button>
  </Tooltip>
);

export default IconButton;
