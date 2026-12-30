import React from "react";
import { AccountTypeClassification } from "~/models/account";
import AccountBalanceTrendTab from "../AccountBalanceTrendTab/AccountBalanceTrendTab";

const LiabilitiesTab = (): React.ReactNode => (
  <AccountBalanceTrendTab
    classification={AccountTypeClassification.Liability}
    invertYAxis
  />
);

export default LiabilitiesTab;
