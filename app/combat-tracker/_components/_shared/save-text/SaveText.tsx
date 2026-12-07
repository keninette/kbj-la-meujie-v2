import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";

type SaveTextProps = { save: string };

/** A saving throw after a shield icon: "🛡 CON", "🛡 CON DD 13" */
const SaveText = ({ save }: SaveTextProps) => (
  <>
    <FontAwesomeIcon
      faIcon="shield-halved"
      faIconStyle={FaIconStyleEnum.SOLID}
      aria-hidden
    />{" "}
    {save}
  </>
);

export default SaveText;
