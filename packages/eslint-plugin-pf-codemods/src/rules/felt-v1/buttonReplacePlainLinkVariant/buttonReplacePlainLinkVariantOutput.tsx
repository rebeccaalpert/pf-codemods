import { Button, ButtonVariant, ButtonDisplay } from "@rh-felt/react-core";

export const ButtonReplacePlainLinkVariantInput = () => (
  <>
    <Button variant={ButtonVariant.ghost} aria-label="Close" />
    <Button display={ButtonDisplay.inline}>Learn more</Button>
  </>
);
