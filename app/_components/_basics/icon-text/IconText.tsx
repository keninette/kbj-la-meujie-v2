import type { ReactNode } from "react";
import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";

type IconTextProps = { faIcon: string; children: ReactNode };

/** A text after a solid icon, which is decorative: "🛡 CON", "⟳ CR" */
const IconText = ({ faIcon, children }: IconTextProps) => (
  <>
    <FontAwesomeIcon
      faIcon={faIcon}
      faIconStyle={FaIconStyleEnum.SOLID}
      aria-hidden
    />{" "}
    {children}
  </>
);

export default IconText;
