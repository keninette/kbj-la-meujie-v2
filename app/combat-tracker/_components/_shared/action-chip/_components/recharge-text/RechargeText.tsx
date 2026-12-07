import FontAwesomeIcon from "@/app/_components/_basics/font-awesome-icon/FontAwesomeIcon";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import { describeRecharge } from "@/app/combat-tracker/_lib/combat-action.helper";

type RechargeTextProps = { recharge: string };

/** When the action recharges, after a rotate icon: "⟳ CR", "⟳ Tour" */
const RechargeText = ({ recharge }: RechargeTextProps) => (
  <>
    <FontAwesomeIcon
      faIcon="arrows-rotate"
      faIconStyle={FaIconStyleEnum.SOLID}
      aria-hidden
    />{" "}
    {describeRecharge(recharge)}
  </>
);

export default RechargeText;
