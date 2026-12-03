import type { ReactNode } from "react";
import CustomDialog from "@/app/_components/_basics/custom-dialog/CustomDialog";
import ButtonWithIcon from "@/app/_components/_basics/button-with-icon/ButtonWithIcon";
import { translate } from "@/app/_dictionaries/dictionnary";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";

type ExistingFeatureDialogProps = {
  /** "passive": names its texts ("feature.passive.existing.*") */
  kindId: string;
  /** The feature's chip */
  chip: ReactNode;
  /** The character already has it: there's nothing to add */
  isOnCharacter: boolean;
  onAdd: () => void;
  onClose: () => void;
};

/**
 * Shown when a feature imported from the wiki is already in the list, or
 * when the character already has the one being added
 */
const ExistingFeatureDialog = ({
  kindId,
  chip,
  isOnCharacter,
  onAdd,
  onClose,
}: ExistingFeatureDialogProps) => (
  <CustomDialog
    isOpened
    onClose={onClose}
    title={translate(`feature.${kindId}.existing.title`, "combatTracker")}
    actions={
      !isOnCharacter && (
        <ButtonWithIcon
          label={translate("feature.existing.add", "combatTracker")}
          onClick={onAdd}
          faIcon="plus"
          faIconStyle={FaIconStyleEnum.SOLID}
          iconPosition="left"
          data-testid="existing-feature-add"
        />
      )
    }
  >
    <p>
      {translate(
        `feature.${kindId}.existing.${isOnCharacter ? "onCharacter" : "inList"}`,
        "combatTracker",
      )}
    </p>
    {chip}
  </CustomDialog>
);

export default ExistingFeatureDialog;
