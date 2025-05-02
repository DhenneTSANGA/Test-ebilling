import { EbillingJS } from "ebilling-js";

const ebilling = new EbillingJS(
  "lab",
  process.env.EBILLING_USERNAME!,
  process.env.EBILLING_SHARED_KEY!,
  process.env.EBILLING_DOMAIN!
);

export default ebilling;
