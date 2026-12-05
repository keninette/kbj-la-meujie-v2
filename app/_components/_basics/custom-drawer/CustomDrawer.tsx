"use client";

import { useId, useState } from "react";
import Image, { StaticImageData } from "next/image";
import { Drawer } from "@mui/material";
import IconButton from "@/app/_components/_basics/icon-button/IconButton";
import { translate } from "@/app/_dictionaries/dictionnary";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import styles from "./custom-drawer.module.scss";

type DrawerProps = {
  isOpened: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Shown next to the close button, e.g. the universe of what's edited */
  logo?: StaticImageData;
};

/** Title and separator, then the scrollable content */
const CustomDrawer = ({
  isOpened,
  onClose,
  title,
  children,
  logo,
}: DrawerProps) => {
  const titleId = useId();
  // Changed on each opening: the content starts anew, even when the drawer
  // reopens before it's done closing (it's only removed once closed)
  const [openingCount, setOpeningCount] = useState(0);
  const [wasOpened, setWasOpened] = useState(isOpened);
  if (isOpened !== wasOpened) {
    setWasOpened(isOpened);
    if (isOpened) {
      setOpeningCount((count) => count + 1);
    }
  }

  return (
    <Drawer
      open={isOpened}
      onClose={onClose}
      anchor={"right"}
      classes={{
        paper: styles["custom-drawer"],
      }}
      slotProps={{
        backdrop: { className: styles["custom-drawer__backdrop"] },
        paper: { "aria-labelledby": titleId },
      }}
    >
      <div className={styles["custom-drawer__content"]}>
        <header className={styles["custom-drawer__header"]}>
          <div className={styles["custom-drawer__title-bar"]}>
            <h2 id={titleId} className={styles["custom-drawer__title"]}>
              {title}
            </h2>
            {logo && (
              <Image
                src={logo}
                alt=""
                width={72}
                className={styles["custom-drawer__logo"]}
                data-testid="custom-drawer-logo"
              />
            )}
            {/* Only closes: whatever is in the drawer is not saved */}
            <IconButton
              variant={ButtonVariant.TERTIARY}
              tooltip={translate("customDrawer.close", "components")}
              faIcon="xmark"
              faIconStyle={FaIconStyleEnum.SOLID}
              onClick={onClose}
              className={styles["custom-drawer__close"]}
              data-testid="custom-drawer-close"
            />
          </div>
          <hr className={styles["custom-drawer__separator"]} />
        </header>
        <div key={openingCount} className={styles["custom-drawer__body"]}>
          {children}
        </div>
      </div>
    </Drawer>
  );
};

export default CustomDrawer;
