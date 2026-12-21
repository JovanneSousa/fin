import { useContext } from "react";
import { PrivacyContext } from "./PrivacyContext";

export const usePrivacy = () => useContext(PrivacyContext);
