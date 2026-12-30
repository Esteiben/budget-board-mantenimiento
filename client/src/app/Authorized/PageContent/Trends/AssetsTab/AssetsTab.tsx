import React from "react";
import { AccountTypeClassification } from "~/models/account";
import AccountBalanceTrendTab from "../AccountBalanceTrendTab/AccountBalanceTrendTab";

const AssetsTab = (): React.ReactNode => (
  <AccountBalanceTrendTab classification={AccountTypeClassification.Asset} />
);

export default AssetsTab;
