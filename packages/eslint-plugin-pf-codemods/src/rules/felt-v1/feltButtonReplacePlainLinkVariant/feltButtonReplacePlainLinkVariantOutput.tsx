import { FeltButton, FeltButtonVariant, FeltButtonDisplay } from "@rh-felt/react-core";

export const FeltButtonReplacePlainLinkVariantInput = () => (
  <>
    <FeltButton variant={FeltButtonVariant.ghost} aria-label="Close" />
    <FeltButton display={FeltButtonDisplay.inline}>Learn more</FeltButton>
  </>
);
